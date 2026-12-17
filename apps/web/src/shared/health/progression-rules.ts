import type { Exercise, Workout, WorkoutExercise, WorkoutSet } from '@lt/shared';
import { convert, tidy } from './units';

/** A set you counted the reps of. */
type CountedSet = WorkoutSet & { reps: number };

export const countedSets = ({ sets }: Pick<WorkoutExercise, 'sets'>): CountedSet[] =>
  sets.filter((set): set is CountedSet => set.reps !== null);

/** Every time you did an exercise and counted, newest first, as long as `workouts` are. */
export const timesDone = (exerciseId: string, workouts: Workout[]): WorkoutExercise[] =>
  workouts.flatMap((w) =>
    w.exercises.filter((e) => e.exerciseId === exerciseId && countedSets(e).length > 0),
  );

/** The sets to start from: what you did last time. The first time, only the reps are known. */
export function startingSets(
  exercise: Exercise,
  workouts: Workout[],
  planned: number,
): WorkoutSet[] {
  const [last] = timesDone(exercise.id, workouts);
  return Array.from({ length: planned }, (_, i) => {
    const set = last?.sets[i] ?? last?.sets.at(-1);
    return {
      weight: last && set ? inUnit(set.weight, last, exercise) : null,
      reps: set?.reps ?? exercise.repMin,
    };
  });
}

export interface Advice {
  /** `heavier` when every set reached the top of the range, `lighter` when nothing moves any more. */
  kind: 'heavier' | 'lighter';
  weight: number;
}

/** How many times in a row without progress is enough to suggest a lighter week. */
const STUCK = 3;

/** A weight to try instead of last time's, or undefined to carry on. Only ever a suggestion. */
export function advice(
  exercise: Exercise,
  workouts: Workout[],
  planned: number,
): Advice | undefined {
  const times = timesDone(exercise.id, workouts);
  const [last] = times;
  if (!last) return undefined;
  const weight = inUnit(hardest(last).weight, last, exercise);
  if (!weight) return undefined;

  if (reachedTop(exercise, last, planned)) {
    return { kind: 'heavier', weight: tidy(weight + exercise.step) };
  }
  if (isStuck(times)) {
    const steps = Math.max(1, Math.round((weight * 0.1) / exercise.step));
    const lighter = tidy(weight - steps * exercise.step);
    if (lighter > 0) return { kind: 'lighter', weight: lighter };
  }
  return undefined;
}

/** Every planned set was done at one weight, was counted, and got to the top of the range. */
function reachedTop({ repMax }: Exercise, last: WorkoutExercise, planned: number): boolean {
  return (
    last.sets.length >= planned &&
    last.sets.every(
      ({ weight, reps }) => reps !== null && reps >= repMax && weight === last.sets[0]?.weight,
    )
  );
}

/** The last few times were at the same weight as the one before them, and none of them beat it. */
function isStuck(times: WorkoutExercise[]): boolean {
  const before = times[STUCK];
  if (!before) return false;
  return times.slice(0, STUCK).every((t) => sameWeight(t, before) && !improved(t, before));
}

/** What got better since last time, or undefined. More weight counts even when the reps drop. */
export function improved(
  now: WorkoutExercise,
  before: WorkoutExercise,
): 'weight' | 'reps' | undefined {
  const [a, b] = [hardest(now), hardest(before)];
  if (b.reps.length === 0 || a.reps.length === 0) return undefined;
  if (!sameWeight(now, before)) {
    return inKg(a.weight, now) > inKg(b.weight, before) ? 'weight' : undefined;
  }
  // An extra set is more work, but it doesn't show that you got stronger.
  return total(a.reps.slice(0, b.reps.length)) > total(b.reps) ? 'reps' : undefined;
}

export interface Improvement {
  now: WorkoutExercise;
  before: WorkoutExercise;
  by: 'weight' | 'reps';
}

/** What went up in a workout. `earlier` are the ones before it, newest first. */
export function improvements(workout: Pick<Workout, 'exercises'>, earlier: Workout[]) {
  return workout.exercises.flatMap((now): Improvement[] => {
    const [before] = timesDone(now.exerciseId, earlier);
    const by = before && improved(now, before);
    return before && by ? [{ now, before, by }] : [];
  });
}

/** The heaviest weight you counted reps at, and those reps. Lighter sets before it are a warm-up. */
function hardest(entry: WorkoutExercise): { weight: number; reps: number[] } {
  const sets = countedSets(entry);
  const weight = Math.max(0, ...sets.map((s) => s.weight ?? 0));
  return { weight, reps: sets.filter((s) => (s.weight ?? 0) === weight).map((s) => s.reps) };
}

const inKg = (weight: number, { unit }: WorkoutExercise) => convert(weight, unit, 'kg');

/** The same, give or take what converting units does to a number. */
const sameWeight = (a: WorkoutExercise, b: WorkoutExercise) =>
  Math.abs(inKg(hardest(a).weight, a) - inKg(hardest(b).weight, b)) < 0.1;

/** A weight from a past workout in the unit the exercise has now, as close as its steps allow. */
function inUnit(weight: number, past: WorkoutExercise, exercise: Exercise): number;
function inUnit(weight: number | null, past: WorkoutExercise, exercise: Exercise): number | null;
function inUnit(weight: number | null, past: WorkoutExercise, { unit, step }: Exercise) {
  if (weight === null || past.unit === unit) return weight;
  return tidy(Math.round(convert(weight, past.unit, unit) / step) * step);
}

const total = (reps: number[]) => reps.reduce((sum, r) => sum + r, 0);
