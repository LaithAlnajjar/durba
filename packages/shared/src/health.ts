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
export const weighInParamsSchema = z.object({ date: z.iso.date() });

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

/** Everything logged. */
export interface HealthLog {
  /** By name. */
  exercises: Exercise[];
  plan: Plan;
  /** Newest first. */
  workouts: Workout[];
  /** Oldest first. */
  weighIns: WeighIn[];
}
