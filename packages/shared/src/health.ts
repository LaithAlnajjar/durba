import { z } from 'zod';

export const muscles = [
  'chest',
  'back',
  'traps',
  'shoulders',
  'biceps',
  'triceps',
  'abs',
  'lower-back',
  'glutes',
  'quads',
  'hamstrings',
  'calves',
] as const;
export type Muscle = (typeof muscles)[number];

export const equipment = ['barbell', 'dumbbell', 'machine', 'cable', 'bodyweight'] as const;
export type Equipment = (typeof equipment)[number];

export const weightUnits = ['kg', 'lb'] as const;
export type WeightUnit = (typeof weightUnits)[number];

const id = z.uuid();
const name = z.string().trim().min(1).max(80);

// The phone makes the ids, so sending something twice saves it once.
export const healthIdSchema = z.object({ id });
export const dateParamsSchema = z.object({ date: z.iso.date() });

export const exerciseInputSchema = z
  .object({
    name,
    /** What else you call it, so typed lines find it. */
    otherNames: z.array(name).max(20),
    /** The main ones only. A set counts for each of them. */
    muscles: z.array(z.enum(muscles)).max(muscles.length),
    equipment: z.enum(equipment),
    unit: z.enum(weightUnits),
    /** The smallest change in weight the equipment allows, in `unit`. */
    step: z.number().positive().max(50),
    repMin: z.number().int().min(1).max(100),
    repMax: z.number().int().min(1).max(100),
    /** Hidden ones can't be picked. They are never deleted, because old workouts need their names. */
    hidden: z.boolean(),
  })
  .refine(({ repMin, repMax }) => repMin <= repMax);
export type ExerciseInput = z.infer<typeof exerciseInputSchema>;

const workoutSetSchema = z.object({
  /** In the unit of its exercise that day, both hands together. Null when there is none. */
  weight: z.number().min(0).max(2000).nullable(),
  /** Half reps are fine. Null when you did the set but didn't count. */
  reps: z.number().min(0).max(1000).multipleOf(0.5).nullable(),
});
export type WorkoutSet = z.infer<typeof workoutSetSchema>;

const workoutExerciseSchema = z.object({
  exerciseId: id,
  /** Kept with the workout, so changing the exercise later doesn't change what you lifted. */
  unit: z.enum(weightUnits),
  sets: z.array(workoutSetSchema).min(1).max(50),
  note: z.string().max(1000),
});
export type WorkoutExercise = z.infer<typeof workoutExerciseSchema>;

/** A finished workout. One in progress stays on the phone. */
export const workoutInputSchema = z
  .object({
    /** Which workout of the plan it was, or null. The plan may have dropped it since. */
    planWorkoutId: id.nullable(),
    name,
    startedAt: z.iso.datetime(),
    finishedAt: z.iso.datetime(),
    exercises: z.array(workoutExerciseSchema).min(1).max(50),
  })
  .refine(({ startedAt, finishedAt }) => new Date(startedAt) <= new Date(finishedAt));
export type WorkoutInput = z.infer<typeof workoutInputSchema>;

/** Your workouts, done in turns. Saved whole. */
export const planSchema = z.object({
  /** How many you plan to do in a week. Null means each one once. */
  perWeek: z.number().int().min(1).max(14).nullable(),
  workouts: z
    .array(
      z.object({
        id,
        name,
        exercises: z
          .array(z.object({ exerciseId: id, sets: z.number().int().min(1).max(20) }))
          .max(50),
      }),
    )
    .max(20),
});
export type Plan = z.infer<typeof planSchema>;

export const weighInInputSchema = z.object({ kg: z.number().min(20).max(400).multipleOf(0.01) });
export type WeighInInput = z.infer<typeof weighInInputSchema>;

export type Exercise = ExerciseInput & { id: string };
export type Workout = WorkoutInput & { id: string };

export interface WeighIn extends WeighInInput {
  /** Your own day, like `2027-01-01`. */
  date: string;
}

// Food, goals, fasting and check-ins: stages 2 to 4.

/** What a food gives. On a food it is per 100 g; on an entry, what was eaten. */
export const nutrientsSchema = z.object({
  kcal: z.number().min(0).max(20_000),
  protein: z.number().min(0).max(2000),
  carbs: z.number().min(0).max(2000),
  fat: z.number().min(0).max(2000),
  /** Null when the source doesn't say. */
  fibre: z.number().min(0).max(2000).nullable(),
});
export type Nutrients = z.infer<typeof nutrientsSchema>;

export const foodSources = ['own', 'label', 'recipe', 'off', 'usda'] as const;
export type FoodSource = (typeof foodSources)[number];

export const barcodeSchema = z.string().regex(/^\d{6,14}$/);

/** A food of your own. One found in a search is copied here when you first use it (F3). */
export const foodInputSchema = z.object({
  name,
  brand: z.string().trim().max(80),
  barcode: barcodeSchema.nullable(),
  /** `off` is Open Food Facts, `usda` is FoodData Central. */
  source: z.enum(foodSources),
  /** Its id there, so a search can tell it's already yours. */
  sourceId: z.string().max(80).nullable(),
  per100g: nutrientsSchema,
  /** Ways it is usually measured, like "1 slice" = 30 g. */
  servings: z.array(z.object({ name, grams: z.number().positive().max(5000) })).max(10),
  /** A recipe: what went into the pot, and what the pot weighed cooked (F5). `per100g` is worked out from it. */
  recipe: z
    .object({
      ingredients: z
        .array(z.object({ foodId: id, grams: z.number().positive().max(50_000) }))
        .min(1)
        .max(60),
      cookedGrams: z.number().positive().max(100_000),
    })
    .nullable(),
  /** Hidden ones don't show in Add food. Never deleted, because recipes may use them. */
  hidden: z.boolean(),
});
export type FoodInput = z.infer<typeof foodInputSchema>;
export type Food = FoodInput & { id: string };

/** Breakfast to snacks normally; suhoor, iftar and evening while fasting (R2). */
export const meals = [
  'breakfast',
  'lunch',
  'dinner',
  'snacks',
  'suhoor',
  'iftar',
  'evening',
] as const;
export type Meal = (typeof meals)[number];

export const mealSizes = ['small', 'normal', 'big'] as const;
export type MealSize = (typeof mealSizes)[number];

/** Something eaten. It keeps its own numbers, so changing the food later doesn't change the past. */
export const foodEntryInputSchema = z.object({
  /** Your own day, like `2027-01-01`. While fasting, food after midnight counts towards the evening before. */
  date: z.iso.date(),
  meal: z.enum(meals),
  name,
  /** The food it came from, if any. Not checked: the entry stands on its own. */
  foodId: id.nullable(),
  /** Null for an estimate or a meal saved by size. */
  grams: z.number().positive().max(10_000).nullable(),
  /** The likely numbers. */
  nutrients: nutrientsSchema,
  /** Set when the meal was estimated (F6). */
  estimate: z
    .object({
      low: z.number().min(0).max(20_000),
      high: z.number().min(0).max(20_000),
      /** What was on the plate, with a rough amount for each. */
      parts: z
        .array(z.object({ name, grams: z.number().positive().max(10_000).nullable() }))
        .max(20),
      /** What you said about it. */
      description: z.string().max(2000),
    })
    .refine(({ low, high }) => low <= high)
    .nullable(),
  /** Set when it was saved as small, normal or big, to be described later (F7). */
  size: z.enum(mealSizes).nullable(),
  loggedAt: z.iso.datetime(),
});
export type FoodEntryInput = z.infer<typeof foodEntryInputSchema>;
export type FoodEntry = FoodEntryInput & { id: string };

export const dayStates = ['complete', 'partial', 'empty'] as const;
export type DayState = (typeof dayStates)[number];

/** A day, once something was said about it. A day without a row is open. */
export const dayInputSchema = z.object({
  /** How the day was closed (F8), or null while it's open. Only complete days count towards the target. */
  closed: z.enum(dayStates).nullable(),
  /** A day in a fasting month that was not fasted (R1). */
  notFasting: z.boolean(),
});
export type DayInput = z.infer<typeof dayInputSchema>;
export type FoodDay = DayInput & { date: string };

export const goals = ['lose', 'build', 'both', 'maintain', 'race'] as const;
export type Goal = (typeof goals)[number];

/** A stretch of time with one goal (G1). The current one is the one that started last. */
export const phaseInputSchema = z
  .object({
    goal: z.enum(goals),
    start: z.iso.date(),
    /** When you mean to stop, if you know. */
    end: z.iso.date().nullable(),
    targetKg: z.number().min(20).max(400).nullable(),
    /** Weight change per week, as a percentage of body weight: −0.5 loses half a percent a week. */
    ratePerWeek: z.number().min(-1).max(1),
    proteinPerKg: z.number().min(0.5).max(4),
    note: z.string().max(2000),
  })
  .refine(({ start, end }) => end === null || start <= end);
export type PhaseInput = z.infer<typeof phaseInputSchema>;
export type Phase = PhaseInput & { id: string };

export const sexes = ['male', 'female'] as const;

/** Everything you set once, saved whole. */
export const healthSettingsSchema = z.object({
  /** For the starting formula (Mifflin–St Jeor). Null until you fill it in. */
  body: z
    .object({
      sex: z.enum(sexes),
      birthYear: z.number().int().min(1900).max(2100),
      heightCm: z.number().min(100).max(250),
      /** 1.2 sits all day, 1.375 trains a few times a week, 1.55 trains most days, 1.725 hard every day. */
      activity: z.number().min(1.1).max(2.2),
    })
    .nullable(),
  /** The calorie target. Changed only by you or by accepting a check-in (C3). Null: the starting formula. */
  kcal: z.number().int().min(800).max(8000).nullable(),
  /** Your own protein target in grams. Null: the phase's grams per kg of trend weight. */
  protein: z.number().int().min(20).max(500).nullable(),
  /** 0 is Sunday. */
  checkInDay: z.number().int().min(0).max(6),
  /** Fasting mode (R1), while it's set. */
  fasting: z
    .object({
      start: z.iso.date(),
      end: z.iso.date(),
      /** When you weigh in each day (R4). */
      weighAt: z.enum(['before-suhoor', 'after-suhoor', 'before-iftar']),
    })
    .refine(({ start, end }) => start <= end)
    .nullable(),
  /** For iftar and suhoor times (R7). */
  city: z
    .object({
      name,
      lat: z.number().min(-90).max(90),
      lon: z.number().min(-180).max(180),
      /** Minutes from UTC, for the times shown. */
      utcOffset: z.number().int().min(-720).max(840),
    })
    .nullable(),
  /** Seconds of rest between sets, or null when the timer is off (W12). */
  restSeconds: z.number().int().min(15).max(900).nullable(),
});
export type HealthSettings = z.infer<typeof healthSettingsSchema>;

export const DEFAULT_SETTINGS: HealthSettings = {
  body: null,
  kcal: null,
  protein: null,
  checkInDay: 0,
  fasting: null,
  city: null,
  restSeconds: null,
};

/** The weekly check-in (C1), keyed by its day. */
export const checkInInputSchema = z.object({
  /** What the rules suggested, or null when they held the target. */
  suggested: z.number().int().min(0).max(8000).nullable(),
  /** The one sentence that says why (C2). */
  reason: z.string().max(500),
  /** Maintenance as measured that week, for the history. */
  maintenance: z.number().int().min(0).max(10_000).nullable(),
  decision: z.enum(['accepted', 'changed', 'skipped']),
  /** The target after the check-in. */
  kcal: z.number().int().min(800).max(8000).nullable(),
  /** Ill, travelling, started creatine: the week is held and left out. */
  unusual: z.boolean(),
  note: z.string().max(2000),
});
export type CheckInInput = z.infer<typeof checkInInputSchema>;
export type CheckIn = CheckInInput & { date: string };

/** A run, typed in (W13). */
export const healthRunInputSchema = z.object({
  startedAt: z.iso.datetime(),
  km: z.number().positive().max(500),
  seconds: z.number().int().positive().max(200_000),
  /** 1 was easy, 5 was all you had. */
  feel: z.number().int().min(1).max(5),
  note: z.string().max(1000),
});
export type HealthRunInput = z.infer<typeof healthRunInputSchema>;
export type HealthRun = HealthRunInput & { id: string };

export const waistInputSchema = z.object({ cm: z.number().min(30).max(250).multipleOf(0.1) });
export type WaistInput = z.infer<typeof waistInputSchema>;
export type Waist = WaistInput & { date: string };

/** A food found by searching Open Food Facts or USDA. Not yours until you use it. */
export interface FoundFood {
  source: 'off' | 'usda';
  sourceId: string;
  name: string;
  brand: string;
  barcode: string | null;
  per100g: Nutrients;
  servings: { name: string; grams: number }[];
}

/** What a nutrition label says, as read from a photo (F4). You check it before it's saved. */
export interface ReadLabel {
  name: string;
  brand: string;
  per100g: Nutrients;
  servings: { name: string; grams: number }[];
}

export const labelRequestSchema = z.object({
  /** A JPEG, base64, without the `data:` prefix. */
  photo: z.string().min(1).max(8_000_000),
});
export type LabelRequest = z.infer<typeof labelRequestSchema>;

export const estimateRequestSchema = z
  .object({
    photo: z.string().min(1).max(8_000_000).nullable(),
    description: z.string().max(2000),
    /** The answer to the question asked last time, with that question. */
    answer: z.object({ question: z.string().max(500), answer: z.string().max(500) }).nullable(),
  })
  .refine(({ photo, description }) => photo !== null || description.trim() !== '');
export type EstimateRequest = z.infer<typeof estimateRequestSchema>;

/** An estimated meal (F6): a range, the likely macros, and at most one question. */
export interface Estimate {
  name: string;
  parts: { name: string; grams: number | null }[];
  low: number;
  high: number;
  likely: Nutrients;
  /** Asked when the answer would change the number a lot. */
  question: string | null;
}

/** Everything logged. */
export interface HealthLog {
  /** By name. */
  exercises: Exercise[];
  plan: Plan;
  /** Newest first. */
  workouts: Workout[];
  /** Oldest first. */
  weighIns: WeighIn[];
  /** By name. */
  foods: Food[];
  /** Oldest first, by day and then by when they were logged. */
  foodEntries: FoodEntry[];
  /** Oldest first. */
  days: FoodDay[];
  /** Oldest first, by start. */
  phases: Phase[];
  settings: HealthSettings;
  /** Oldest first. */
  checkIns: CheckIn[];
  /** Newest first. */
  runs: HealthRun[];
  /** Oldest first. */
  waists: Waist[];
}

/** A log with nothing in it yet. */
export const EMPTY_LOG: HealthLog = {
  exercises: [],
  plan: { perWeek: null, workouts: [] },
  workouts: [],
  weighIns: [],
  foods: [],
  foodEntries: [],
  days: [],
  phases: [],
  settings: DEFAULT_SETTINGS,
  checkIns: [],
  runs: [],
  waists: [],
};
