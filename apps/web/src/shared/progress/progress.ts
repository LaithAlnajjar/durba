'use client';

import type {
  ChapterProgress,
  DesignAttempt,
  MarginNote,
  NewAnswer,
  NewAttempt,
  NewDesignAttempt,
  NewMarginNote,
  PracticeRun,
  PrepProgress,
  ProblemNotes,
  ProblemProgress,
  QuestionProgress,
  Run,
} from '@lt/shared';
import { useEffect, useSyncExternalStore } from 'react';
import { isVisitor, markVisitor } from '../visitor';
import { addPending, clearPending, type PendingRead, pendingReads } from './pending-reads';

interface Progress {
  /**
   * `visitor` means nobody is signed in, and `offline` that the API can't be reached. Pages still work,
   * without saved progress.
   */
  state: 'loading' | 'ready' | 'visitor' | 'offline';
  problems: ReadonlyMap<string, ProblemProgress>;
  /** By `topic/chapter`. */
  chapters: ReadonlyMap<string, ChapterProgress>;
  /** By `topic/chapter/question`. */
  questions: ReadonlyMap<string, QuestionProgress>;
  /** Tries at system design problems, newest first. */
  designs: readonly DesignAttempt[];
  /** Lists you solve in random order, the one you worked on last first. */
  runs: readonly PracticeRun[];
  /** Highlights and notes in the guides, oldest first. */
  marginNotes: readonly MarginNote[];
}

const EMPTY: Progress = {
  state: 'loading',
  problems: new Map(),
  chapters: new Map(),
  questions: new Map(),
  designs: [],
  runs: [],
  marginNotes: [],
};

let progress = EMPTY;
let loading: Promise<void> | undefined;
let listeningOnline = false;
const listeners = new Set<() => void>();

const chapterKey = (c: { topic: string; chapter: string }) => `${c.topic}/${c.chapter}`;

/** Everything saved for this account. Loaded once, then kept up to date by the functions below. */
export function useProgress(): Progress {
  useEffect(() => {
    if (!loading) loading = load();
    if (!listeningOnline) {
      listeningOnline = true;
      window.addEventListener('online', () => {
        if (!loading && progress.state === 'offline') loading = load();
      });
    }
  }, []);
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => progress,
    () => EMPTY,
  );
}

async function load(): Promise<void> {
  if (isVisitor()) return update({ state: 'visitor' });
  const waiting = pendingReads();
  for (const read of waiting) mergeChapter(read, new Date().toISOString());
  try {
    const saved = await request<PrepProgress>('GET', '/prep/progress');
    update({
      state: 'ready',
      problems: new Map(saved.problems.map((p) => [p.slug, p])),
      chapters: new Map(saved.chapters.map((c) => [chapterKey(c), c])),
      questions: new Map(saved.questions.map((q) => [q.question, q])),
      designs: saved.designs,
      runs: saved.runs,
      marginNotes: saved.marginNotes,
    });
    await Promise.all(waiting.map(saveReading));
  } catch (error) {
    if (error instanceof SignedOut) {
      markVisitor();
      return update({ ...EMPTY, state: 'visitor' });
    }
    update({ state: 'offline' });
    loading = undefined;
  }
}

/**
 * Marks sections as read. With none, it only records that the chapter was opened. Nothing is kept for
 * visitors, not even in the browser.
 */
export async function readSections(read: PendingRead): Promise<void> {
  if (isVisitor()) return;
  mergeChapter(read, new Date().toISOString());
  await saveReading(addPending(read));
}

async function saveReading(read: PendingRead): Promise<void> {
  try {
    const { topic, chapter, sections } = read;
    const saved = await request<ChapterProgress>(
      'POST',
      `/prep/chapters/${topic}/${chapter}/read`,
      { sections },
    );
    clearPending(read);
    mergeChapter(saved, saved.lastReadAt);
  } catch {
    // Still in the browser, and sent again the next time progress loads.
  }
}

function mergeChapter({ topic, chapter, sections }: PendingRead, lastReadAt: string): void {
  const key = chapterKey({ topic, chapter });
  const known = progress.chapters.get(key);
  const merged = {
    topic,
    chapter,
    sections: [...new Set([...(known?.sections ?? []), ...sections])],
    lastReadAt,
    completedAt: known?.completedAt ?? null,
  };
  update({ chapters: new Map(progress.chapters).set(key, merged) });
}

// The functions below throw when saving fails, so the form that called them can say so.

export async function addAttempt(slug: string, attempt: NewAttempt): Promise<void> {
  setProblem(await request('POST', `/prep/problems/${slug}/attempts`, attempt));
}

export async function removeAttempt(slug: string, id: string): Promise<void> {
  setProblem(await request('DELETE', `/prep/problems/${slug}/attempts/${id}`));
}

export async function saveNotes(slug: string, change: ProblemNotes): Promise<void> {
  setProblem(await request('PATCH', `/prep/problems/${slug}`, change));
}

export async function completeChapter(
  topic: string,
  chapter: string,
  completed: boolean,
): Promise<void> {
  const path = `/prep/chapters/${topic}/${chapter}/completed`;
  const saved = await request<ChapterProgress>('PUT', path, { completed });
  update({ chapters: new Map(progress.chapters).set(chapterKey(saved), saved) });
}

export async function addAnswer(answer: NewAnswer): Promise<void> {
  const saved = await request<QuestionProgress>('POST', '/prep/answers', answer);
  update({ questions: new Map(progress.questions).set(saved.question, saved) });
}

export async function addDesignAttempt(slug: string, attempt: NewDesignAttempt): Promise<void> {
  const saved = await request<DesignAttempt>('POST', `/prep/designs/${slug}/attempts`, attempt);
  update({ designs: [saved, ...progress.designs] });
}

export async function removeDesignAttempt(id: string): Promise<void> {
  await request('DELETE', `/prep/design-attempts/${id}`);
  update({ designs: progress.designs.filter((d) => d.id !== id) });
}

export async function saveRun(list: string, run: Run): Promise<void> {
  const saved = await request<PracticeRun>('PUT', `/prep/runs/${encodeURIComponent(list)}`, run);
  update({ runs: [saved, ...progress.runs.filter((r) => r.list !== list)] });
}

export async function addMarginNote(note: NewMarginNote): Promise<void> {
  const saved = await request<MarginNote>('POST', '/prep/margin-notes', note);
  update({ marginNotes: [...progress.marginNotes, saved] });
}

export async function changeMarginNote(id: string, note: string): Promise<void> {
  const saved = await request<MarginNote>('PATCH', `/prep/margin-notes/${id}`, { note });
  update({ marginNotes: progress.marginNotes.map((n) => (n.id === id ? saved : n)) });
}

export async function removeMarginNote(id: string): Promise<void> {
  await request('DELETE', `/prep/margin-notes/${id}`);
  update({ marginNotes: progress.marginNotes.filter((n) => n.id !== id) });
}

function setProblem(problem: ProblemProgress): void {
  update({ problems: new Map(progress.problems).set(problem.slug, problem) });
}

function update(change: Partial<Progress>): void {
  progress = { ...progress, ...change };
  for (const listener of listeners) listener();
}

/** The session ended, for example by signing out everywhere. */
class SignedOut extends Error {}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 401) throw new SignedOut();
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status}`);
  return (response.status === 204 ? undefined : await response.json()) as T;
}
