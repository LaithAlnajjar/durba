import {
  type CheckInInput,
  dayStates,
  equipment,
  type FoodEntryInput,
  type FoodInput,
  foodSources,
  goals,
  type HealthSettings,
  meals,
  muscles,
  type Nutrients,
  type Plan,
  type WorkoutExercise,
  weightUnits,
} from '@lt/shared';
import {
  boolean,
  date,
  index,
  integer,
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

/** Your own foods, and the ones you used from a search. Hidden, never deleted. */
export const foods = health.table(
  'foods',
  {
    userId: userId(),
    id: uuid('id').notNull(),
    name: text('name').notNull(),
    brand: text('brand').notNull(),
    barcode: text('barcode'),
    source: text('source', { enum: foodSources }).notNull(),
    sourceId: text('source_id'),
    per100g: jsonb('per_100g').$type<Nutrients>().notNull(),
    servings: jsonb('servings').$type<FoodInput['servings']>().notNull(),
    recipe: jsonb('recipe').$type<FoodInput['recipe']>(),
    hidden: boolean('hidden').notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.id] })],
);

/** What you ate. Each keeps its own numbers. */
export const foodEntries = health.table(
  'food_entries',
  {
    userId: userId(),
    id: uuid('id').notNull(),
    date: date('date', { mode: 'string' }).notNull(),
    meal: text('meal', { enum: meals }).notNull(),
    name: text('name').notNull(),
    foodId: uuid('food_id'),
    grams: numeric('grams', { mode: 'number' }),
    nutrients: jsonb('nutrients').$type<Nutrients>().notNull(),
    estimate: jsonb('estimate').$type<FoodEntryInput['estimate']>(),
    size: text('size', { enum: ['small', 'normal', 'big'] }),
    loggedAt: timestamp('logged_at', { withTimezone: true }).notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.id] }),
    index('food_entries_user_id_date_idx').on(t.userId, t.date),
  ],
);

/** A day once it was closed, or marked as not fasting. */
export const days = health.table(
  'days',
  {
    userId: userId(),
    date: date('date', { mode: 'string' }).notNull(),
    closed: text('closed', { enum: dayStates }),
    notFasting: boolean('not_fasting').notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.date] })],
);

export const phases = health.table(
  'phases',
  {
    userId: userId(),
    id: uuid('id').notNull(),
    goal: text('goal', { enum: goals }).notNull(),
    start: date('start', { mode: 'string' }).notNull(),
    end: date('end', { mode: 'string' }),
    targetKg: numeric('target_kg', { precision: 5, scale: 2, mode: 'number' }),
    ratePerWeek: numeric('rate_per_week', { mode: 'number' }).notNull(),
    proteinPerKg: numeric('protein_per_kg', { mode: 'number' }).notNull(),
    note: text('note').notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.id] })],
);

/** One for each account, saved whole. */
export const settings = health.table('settings', {
  userId: userId().primaryKey(),
  value: jsonb('value').$type<HealthSettings>().notNull(),
});

export const checkIns = health.table(
  'check_ins',
  {
    userId: userId(),
    date: date('date', { mode: 'string' }).notNull(),
    suggested: integer('suggested'),
    reason: text('reason').notNull(),
    maintenance: integer('maintenance'),
    decision: text('decision', { enum: ['accepted', 'changed', 'skipped'] })
      .$type<CheckInInput['decision']>()
      .notNull(),
    kcal: integer('kcal'),
    unusual: boolean('unusual').notNull(),
    note: text('note').notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.date] })],
);

export const runs = health.table(
  'runs',
  {
    userId: userId(),
    id: uuid('id').notNull(),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull(),
    km: numeric('km', { mode: 'number' }).notNull(),
    seconds: integer('seconds').notNull(),
    feel: smallint('feel').notNull(),
    note: text('note').notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.id] })],
);

export const waists = health.table(
  'waists',
  {
    userId: userId(),
    date: date('date', { mode: 'string' }).notNull(),
    cm: numeric('cm', { precision: 4, scale: 1, mode: 'number' }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.date] })],
);
