import type {
  ChapterProgress,
  NewAttempt,
  PrepProgress,
  ProblemNotes,
  ProblemProgress,
} from '@lt/shared';
import { Inject, Injectable } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import type { Database } from '../../platform/db/client';
import { DB } from '../../platform/db/db.module';
import { attempts, chapterReading, problemNotes } from './prep.schema';
import { summariseProblems } from './problem-progress';

@Injectable()
export class PrepService {
  constructor(@Inject(DB) private readonly db: Database) {}

  async progress(userId: string): Promise<PrepProgress> {
    const [problems, chapters] = await Promise.all([
      this.problems(userId),
      this.db.select().from(chapterReading).where(eq(chapterReading.userId, userId)),
    ]);
    return { problems, chapters: chapters.map(toChapterProgress) };
  }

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

  /** Adds sections to the ones already read, and remembers the visit. */
  async readSections(
    userId: string,
    topic: string,
    chapter: string,
    sections: string[],
  ): Promise<ChapterProgress> {
    const [row] = await this.db
      .insert(chapterReading)
      .values({ userId, topic, chapter, sections })
      .onConflictDoUpdate({
        target: [chapterReading.userId, chapterReading.topic, chapterReading.chapter],
        set: {
          sections: sql`array(select distinct unnest(${chapterReading.sections} || excluded.sections))`,
          lastReadAt: sql`now()`,
        },
      })
      .returning();
    if (!row) throw new Error('Saving the chapter returned nothing');
    return toChapterProgress(row);
  }

  private async problem(userId: string, slug: string): Promise<ProblemProgress> {
    const [found] = await this.problems(userId, slug);
    return (
      found ?? { slug, status: null, confidence: null, starred: false, notes: '', attempts: [] }
    );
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

function toChapterProgress(row: typeof chapterReading.$inferSelect): ChapterProgress {
  const { topic, chapter, sections, lastReadAt } = row;
  return { topic, chapter, sections, lastReadAt: lastReadAt.toISOString() };
}
