import type { Exercise, Workout, WorkoutExercise, WorkoutSet } from '@lt/shared';
import { countedSets } from './progression-rules';
import { convert, tidy } from './units';

/** Past this many reps, the guess below gets too generous. */
const MOST_REPS = 12;

/**
 * About the most you could lift once (Epley's formula), or undefined for a set without weight or a
 * count. A set of 20 counts as 12, so it never promises more than it shows.
 */
export function oneRepMax({ weight, reps }: WorkoutSet): number | undefined {
  if (!weight || !reps) return undefined;
  return reps <= 1 ? weight : weight * (1 + Math.min(reps, MOST_REPS) / 30);
}

export interface HistoryPoint {
  startedAt: string;
  done: WorkoutExercise;
  /** The best set of that day, in the unit the exercise has now. */
  best: WorkoutSet;
  oneRepMax: number | undefined;
}

/** Every time you did an exercise and counted, oldest first. `workouts` are newest first. */
export function exerciseHistory(
  { id, unit }: Pick<Exercise, 'id' | 'unit'>,
  workouts: Workout[],
): HistoryPoint[] {
  return workouts
    .flatMap(({ startedAt, exercises }) =>
      exercises.flatMap((done): HistoryPoint[] => {
        if (done.exerciseId !== id) return [];
        const [best] = countedSets(done)
          .map(({ weight, reps }) => ({
            weight: weight === null ? null : tidy(convert(weight, done.unit, unit)),
            reps,
          }))
          .sort(bestFirst);
        return best ? [{ startedAt, done, best, oneRepMax: oneRepMax(best) }] : [];
      }),
    )
    .reverse();
}

/** The best day so far. The earliest one, when a later day only matched it. */
export const record = (history: HistoryPoint[]): HistoryPoint | undefined =>
  history.toSorted((a, b) => bestFirst(a.best, b.best))[0];

/** By what it says about your strength, then by reps, which is all there is without weight. */
const bestFirst = (a: WorkoutSet, b: WorkoutSet) =>
  (oneRepMax(b) ?? 0) - (oneRepMax(a) ?? 0) || (b.reps ?? 0) - (a.reps ?? 0);
