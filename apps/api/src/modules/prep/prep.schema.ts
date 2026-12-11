import { attemptResults, type NewDesignAttempt } from '@lt/shared';
import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  jsonb,
  pgSchema,
  primaryKey,
  smallint,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { users } from '../auth/auth.schema';

export const prep = pgSchema('prep');

const userId = () =>
  uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' });

/** Problems and chapters are named by their slugs in packages/content, which the API doesn't read. */
export const problemNotes = prep.table(
  'problem_notes',
  {
    userId: userId(),
    slug: text('slug').notNull(),
    starred: boolean('starred').notNull().default(false),
    notes: text('notes').notNull().default(''),
    lists: text('lists').array().notNull().default(sql`'{}'`),
  },
  (t) => [primaryKey({ columns: [t.userId, t.slug] })],
);

/** Every try at a problem. Status and confidence are worked out from these, never stored. */
export const attempts = prep.table(
  'attempts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: userId(),
    slug: text('slug').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    result: text('result', { enum: attemptResults }).notNull(),
    confidence: smallint('confidence'),
    minutes: smallint('minutes'),
  },
  (t) => [index('attempts_user_id_at_idx').on(t.userId, t.at)],
);

/** Every try at a system design problem, with your own scores. */
export const designAttempts = prep.table(
  'design_attempts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: userId(),
    slug: text('slug').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    minutes: smallint('minutes'),
    scores: jsonb('scores').$type<NewDesignAttempt['scores']>().notNull(),
    notes: text('notes').notNull().default(''),
  },
  (t) => [index('design_attempts_user_id_at_idx').on(t.userId, t.at)],
);

/** Every answer to a question from the guides. When to ask again is worked out from these. */
export const answers = prep.table(
  'answers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: userId(),
    question: text('question').notNull(),
    knew: boolean('knew').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('answers_user_id_question_idx').on(t.userId, t.question)],
);

/** A problem list being solved in random order: what is left of it, next one first. */
export const practiceRuns = prep.table(
  'practice_runs',
  {
    userId: userId(),
    list: text('list').notNull(),
    remaining: text('remaining').array().notNull(),
    total: smallint('total').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.list] })],
);

/** Passages marked in the guides, and notes on them. */
export const marginNotes = prep.table(
  'margin_notes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: userId(),
    topic: text('topic').notNull(),
    chapter: text('chapter').notNull(),
    section: text('section').notNull(),
    quote: text('quote').notNull(),
    before: text('before').notNull(),
    note: text('note').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('margin_notes_user_id_at_idx').on(t.userId, t.at)],
);

export const chapterReading = prep.table(
  'chapter_reading',
  {
    userId: userId(),
    topic: text('topic').notNull(),
    chapter: text('chapter').notNull(),
    sections: text('sections').array().notNull().default(sql`'{}'`),
    lastReadAt: timestamp('last_read_at', { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.topic, t.chapter] })],
);
