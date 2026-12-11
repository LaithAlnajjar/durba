import { describe, expect, it } from 'vitest';
import type { PlacedProblem } from '@/shared/problems/practice-list';
import type { WrittenChapter } from '@/shared/progress/chapters';
import { dayOf } from '@/shared/progress/schedule';
import { nextStep, standingOf } from './roadmap-rules';

const chapter = (topic: string, slug: string): WrittenChapter => ({
  topic,
  slug,
  title: slug,
  href: `/learn/${topic}/${slug}`,
  sections: ['start', 'wrap-up'],
});
const problem = (topic: string, slug: string): PlacedProblem => ({
  topic,
  slug,
  title: slug,
  difficulty: 'Easy',
  onLeetcode: true,
  lists: [],
});
const chapters = [chapter('arrays', 'one'), chapter('arrays', 'two'), chapter('hashing', 'three')];
const problems = [problem('arrays', 'sum'), problem('hashing', 'count'), problem('graphs', 'walk')];

type Read = Record<string, [sections: string[], day: number]>;
type Tries = Record<string, ['solved' | 'helped', day: number]>;
const today = dayOf('2026-12-04T12:00:00');
const all = ['start', 'wrap-up'];

function look(reads: Read = {}, tries: Tries = {}) {
  const read = new Map(
    Object.entries(reads).map(([key, [sections, day]]) => [
      key,
      { sections, lastReadAt: `2026-12-0${day}`, completedAt: null },
    ]),
  );
  const tried = new Map(
    Object.entries(tries).map(([slug, [status, day]]) => [
      slug,
      { status, attempts: [{ id: slug, result: status, at: `2026-12-0${day}` }] },
    ]),
  );
  const standings = ['arrays', 'hashing', 'graphs', 'later'].map((t) =>
    standingOf(t, chapters, problems, read, tried, today),
  );
  return { states: standings.map((s) => s.state), next: nextStep(standings, read, tried)?.title };
}

describe('roadmap', () => {
  it('begins with the first chapter of the first topic', () => {
    expect(look()).toEqual({ states: ['new', 'new', 'new', 'empty'], next: 'one' });
  });

  it('needs both the chapters and the problems before a topic is done', () => {
    const read: Read = { 'arrays/one': [all, 1], 'arrays/two': [all, 2] };
    expect(look(read)).toMatchObject({ states: ['started', 'new', 'new', 'empty'], next: 'sum' });
    expect(look(read, { sum: ['helped', 3] }).next).toBe('sum');
    expect(look(read, { sum: ['solved', 3] })).toMatchObject({
      states: ['done', 'new', 'new', 'empty'],
      next: 'three',
    });
  });

  it('stays in the topic you were last in, even if you skipped ahead', () => {
    expect(look({ 'arrays/one': [['start'], 1], 'hashing/three': [['start'], 2] }).next).toBe(
      'three',
    );
    // Opening a chapter counts as being there, even before a part of it is read.
    expect(look({ 'arrays/one': [['start'], 1], 'hashing/three': [[], 2] }).next).toBe('three');
    expect(look({ 'arrays/one': [['start'], 1] }, { walk: ['helped', 2] }).next).toBe('walk');
  });

  it('puts a review that is due before anything new', () => {
    const tries: Tries = { count: ['helped', 1], sum: ['solved', 3] };
    expect(look({ 'arrays/one': [['start'], 3] }, tries).next).toBe('count');
  });

  it('returns to what was skipped once the current topic is done', () => {
    expect(look({ 'hashing/three': [all, 1] }, { count: ['solved', 2] }).next).toBe('one');
  });
});
