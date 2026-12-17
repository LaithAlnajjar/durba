import { equipment, muscles, type Plan, type WorkoutExercise, weightUnits } from '@lt/shared';
import {
  boolean,
  date,
  index,
  jsonb,
  numeric,
  pgSchema,
  primaryKey,
  smallint,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { users } from '../auth/auth.schema';

export const health = pgSchema('health');

const userId = () =>
  uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' });

// The phone makes the ids below, so each one only has to be unique for its account.

export const exercises = health.table(
  'exercises',
  {
    userId: userId(),
    id: uuid('id').notNull(),
    name: text('name').notNull(),
    otherNames: text('other_names').array().notNull(),
    muscles: text('muscles', { enum: muscles }).array().notNull(),
    equipment: text('equipment', { enum: equipment }).notNull(),
    unit: text('unit', { enum: weightUnits }).notNull(),
    step: numeric('step', { mode: 'number' }).notNull(),
    repMin: smallint('rep_min').notNull(),
    repMax: smallint('rep_max').notNull(),
    hidden: boolean('hidden').notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.id] })],
);

/** One for each account. */
export const plans = health.table('plans', {
  userId: userId().primaryKey(),
  perWeek: smallint('per_week'),
  workouts: jsonb('workouts').$type<Plan['workouts']>().notNull(),
});

/** Finished workouts. Records and sets per muscle are worked out from these, never stored. */
export const workouts = health.table(
  'workouts',
  {
    userId: userId(),
    id: uuid('id').notNull(),
    planWorkoutId: uuid('plan_workout_id'),
    name: text('name').notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    finishedAt: timestamp('finished_at', { withTimezone: true }).notNull(),
    /** Every set. A workout is always saved and read whole. */
    exercises: jsonb('exercises').$type<WorkoutExercise[]>().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.id] }),
    index('workouts_user_id_started_at_idx').on(t.userId, t.startedAt),
  ],
);

export const weighIns = health.table(
  'weigh_ins',
  {
    userId: userId(),
    date: date('date', { mode: 'string' }).notNull(),
    kg: numeric('kg', { precision: 5, scale: 2, mode: 'number' }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.date] })],
);
