import {
  type ChapterProgress,
  type DesignAttempt,
  MAX_READ_SECTIONS,
  type MarginNote,
  type NewAnswer,
  type NewAttempt,
  type NewDesignAttempt,
  type NewMarginNote,
  type PracticeRun,
  type PrepProgress,
  type ProblemNotes,
  type ProblemProgress,
  type QuestionProgress,
  type Run,
} from '@lt/shared';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import type { Database } from '../../platform/db/client';
import { DB } from '../../platform/db/db.module';
import {
  answers,
  attempts,
  chapterReading,
  designAttempts,
  marginNotes,
  practiceRuns,
  problemNotes,
} from './prep.schema';
import { summariseProblems } from './problem-progress';

@Injectable()
export class PrepService {
  constructor(@Inject(DB) private readonly db: Database) {}

  // ── Progress overview ──

  async progress(userId: string): Promise<PrepProgress> {
    const [problems, chapters, questions, designs, runs, notes] = await Promise.all([
      this.problems(userId),
      this.db.select().from(chapterReading).where(eq(chapterReading.userId, userId)),
      this.questions(userId),
      this.db
        .select()
        .from(designAttempts)
        .where(eq(designAttempts.userId, userId))
        .orderBy(desc(designAttempts.at)),
      this.db
        .select()
        .from(practiceRuns)
        .where(eq(practiceRuns.userId, userId))
        .orderBy(desc(practiceRuns.updatedAt)),
      this.db
        .select()
        .from(marginNotes)
        .where(eq(marginNotes.userId, userId))
        .orderBy(asc(marginNotes.at)),
    ]);
    return {
      problems,
      chapters: chapters.map(toChapterProgress),
      questions,
      designs: designs.map(toDesignAttempt),
      runs: runs.map(toRun),
      marginNotes: notes.map(toMarginNote),
    };
  }

  // ── Problems, attempts & notes ──

  async addAttempt(userId: string, slug: string, attempt: NewAttempt): Promise<ProblemProgress> {
    await this.db.insert(attempts).values({ userId, slug, ...attempt });
    return this.problem(userId, slug);
  }

  async removeAttempt(userId: string, slug: string, id: string): Promise<ProblemProgress> {
    await this.db
      .delete(attempts)
      .where(and(eq(attempts.userId, userId), eq(attempts.slug, slug), eq(attempts.id, id)));
    return this.problem(userId, slug);
  }

  async saveNotes(userId: string, slug: string, change: ProblemNotes): Promise<ProblemProgress> {
    const insert = this.db.insert(problemNotes).values({ userId, slug, ...change });
    await (Object.keys(change).length > 0
      ? insert.onConflictDoUpdate({ target: [problemNotes.userId, problemNotes.slug], set: change })
      : insert.onConflictDoNothing());
    return this.problem(userId, slug);
  }

  // ── System design attempts ──

  async addDesignAttempt(
    userId: string,
    slug: string,
    attempt: NewDesignAttempt,
  ): Promise<DesignAttempt> {
    const [row] = await this.db
      .insert(designAttempts)
      .values({ userId, slug, ...attempt })
      .returning();
    if (!row) throw new Error('Saving the design attempt returned nothing');
    return toDesignAttempt(row);
  }

  async removeDesignAttempt(userId: string, id: string): Promise<void> {
    await this.db
      .delete(designAttempts)
      .where(and(eq(designAttempts.userId, userId), eq(designAttempts.id, id)));
  }

  // ── Practice runs ──

  async saveRun(userId: string, list: string, run: Run): Promise<PracticeRun> {
    const [row] = await this.db
      .insert(practiceRuns)
      .values({ userId, list, ...run })
      .onConflictDoUpdate({
        target: [practiceRuns.userId, practiceRuns.list],
        set: { ...run, updatedAt: sql`now()` },
      })
      .returning();
    if (!row) throw new Error('Saving the run returned nothing');
    return toRun(row);
  }

  // ── Review answers ──

  async addAnswer(userId: string, answer: NewAnswer): Promise<QuestionProgress> {
    await this.db.insert(answers).values({ userId, ...answer });
    const [question] = await this.questions(userId, answer.question);
    if (!question) throw new Error('Saving the answer returned nothing');
    return question;
  }

  // ── Margin notes ──

  async addMarginNote(userId: string, note: NewMarginNote): Promise<MarginNote> {
    const [row] = await this.db
      .insert(marginNotes)
      .values({ userId, ...note })
      .returning();
    if (!row) throw new Error('Saving the note returned nothing');
    return toMarginNote(row);
  }

  async changeMarginNote(userId: string, id: string, note: string): Promise<MarginNote> {
    const [existing] = await this.db
      .select({ quote: marginNotes.quote })
      .from(marginNotes)
      .where(and(eq(marginNotes.userId, userId), eq(marginNotes.id, id)))
      .limit(1);
    if (!existing) throw new NotFoundException();
    if (existing.quote.trim() === '' && note.trim() === '') {
      throw new BadRequestException("Note can't be empty without a quote");
    }
    const [row] = await this.db
      .update(marginNotes)
      .set({ note })
      .where(and(eq(marginNotes.userId, userId), eq(marginNotes.id, id)))
      .returning();
    if (!row) throw new NotFoundException();
    return toMarginNote(row);
  }

  async removeMarginNote(userId: string, id: string): Promise<void> {
    await this.db
      .delete(marginNotes)
      .where(and(eq(marginNotes.userId, userId), eq(marginNotes.id, id)));
  }

  // ── Chapter reading & completion ──

  /** Adds sections to the ones already read, and remembers the visit. */
  async readSections(
    userId: string,
    topic: string,
    chapter: string,
    sections: string[],
  ): Promise<ChapterProgress> {
    const unique = [...new Set(sections)].slice(0, MAX_READ_SECTIONS);
    const [row] = await this.db
      .insert(chapterReading)
      .values({ userId, topic, chapter, sections: unique })
      .onConflictDoUpdate({
        target: [chapterReading.userId, chapterReading.topic, chapterReading.chapter],
        set: {
          sections: sql`array(select s from unnest(${chapterReading.sections} || excluded.sections) with ordinality as t(s, ord) group by s order by min(ord) limit ${sql.raw(String(MAX_READ_SECTIONS))})`,
          lastReadAt: sql`now()`,
        },
      })
      .returning();
    if (!row) throw new Error('Saving the chapter returned nothing');
    return toChapterProgress(row);
  }

  /** Marks a chapter as completed, or takes that back. The parts you read stay as they are. */
  async completeChapter(
    userId: string,
    topic: string,
    chapter: string,
    completed: boolean,
  ): Promise<ChapterProgress> {
    const completedAt = completed ? new Date() : null;
    const [row] = await this.db
      .insert(chapterReading)
      .values({ userId, topic, chapter, completedAt })
      .onConflictDoUpdate({
        target: [chapterReading.userId, chapterReading.topic, chapterReading.chapter],
        set: { completedAt },
      })
      .returning();
    if (!row) throw new Error('Saving the chapter returned nothing');
    return toChapterProgress(row);
  }

  // ── Query helpers ──

  private async problem(userId: string, slug: string): Promise<ProblemProgress> {
    const [found] = await this.problems(userId, slug);
    return (
      found ?? {
        slug,
        status: null,
        confidence: null,
        starred: false,
        notes: '',
        lists: [],
        attempts: [],
      }
    );
  }

  private async questions(userId: string, question?: string): Promise<QuestionProgress[]> {
    const rows = await this.db
      .select()
      .from(answers)
      .where(and(eq(answers.userId, userId), question ? eq(answers.question, question) : undefined))
      .orderBy(desc(answers.at));
    return [...Map.groupBy(rows, (row) => row.question)].map(([question, given]) => ({
      question,
      answers: given.map(({ knew, at }) => ({ knew, at: at.toISOString() })),
    }));
  }

  private async problems(userId: string, slug?: string): Promise<ProblemProgress[]> {
    const [tried, noted] = await Promise.all([
      this.db
        .select()
        .from(attempts)
        .where(and(eq(attempts.userId, userId), slug ? eq(attempts.slug, slug) : undefined)),
      this.db
        .select()
        .from(problemNotes)
        .where(
          and(eq(problemNotes.userId, userId), slug ? eq(problemNotes.slug, slug) : undefined),
        ),
    ]);
    return summariseProblems(
      tried.map(({ id, slug, at, result, confidence, minutes }) => ({
        id,
        slug,
        at: at.toISOString(),
        result,
        confidence: confidence ?? undefined,
        minutes: minutes ?? undefined,
      })),
      noted,
    );
  }
}

// ── Row mappers ──

function toChapterProgress(row: typeof chapterReading.$inferSelect): ChapterProgress {
  const { topic, chapter, sections, lastReadAt, completedAt } = row;
  return {
    topic,
    chapter,
    sections,
    lastReadAt: lastReadAt.toISOString(),
    completedAt: completedAt?.toISOString() ?? null,
  };
}

function toMarginNote({ userId: _, at, ...row }: typeof marginNotes.$inferSelect): MarginNote {
  return { ...row, at: at.toISOString() };
}

function toRun(row: typeof practiceRuns.$inferSelect): PracticeRun {
  const { list, remaining, total, updatedAt } = row;
  return { list, remaining, total, updatedAt: updatedAt.toISOString() };
}

function toDesignAttempt(row: typeof designAttempts.$inferSelect): DesignAttempt {
  const { id, slug, at, minutes, scores, notes } = row;
  return { id, slug, at: at.toISOString(), minutes: minutes ?? undefined, scores, notes };
}
