import { type Exercise, type Muscle, muscles, type Workout } from '@lt/shared';
import { type Day, dayOf } from '@/shared/progress/schedule';
import { countedSets } from './progression-rules';

export type MuscleSets = Record<Muscle, number>;

/** The sets each muscle got in the last 7 days, today included. Only sets you counted. */
export function muscleSets(exercises: Exercise[], workouts: Workout[], today: Day): MuscleSets {
  const known = new Map(exercises.map((e) => [e.id, e]));
  const sets = Object.fromEntries(muscles.map((m) => [m, 0])) as MuscleSets;
  for (const { startedAt, exercises: done } of workouts) {
    const day = dayOf(startedAt);
    if (day > today || day <= today - 7) continue;
    for (const entry of done) {
      for (const muscle of new Set(known.get(entry.exerciseId)?.muscles)) {
        sets[muscle] += countedSets(entry).length;
      }
    }
  }
  return sets;
}

/** Which exercises gave a muscle its sets in the last 7 days, the most first. */
export function muscleExercises(
  muscle: Muscle,
  exercises: Exercise[],
  workouts: Workout[],
  today: Day,
): { exercise: Exercise; sets: number }[] {
  const sets = new Map<Exercise, number>();
  for (const { startedAt, exercises: done } of workouts) {
    const day = dayOf(startedAt);
    if (day > today || day <= today - 7) continue;
    for (const entry of done) {
      const exercise = exercises.find((e) => e.id === entry.exerciseId);
      const counted = countedSets(entry).length;
      if (exercise?.muscles.includes(muscle) && counted > 0) {
        sets.set(exercise, (sets.get(exercise) ?? 0) + counted);
      }
    }
  }
  return [...sets].map(([exercise, n]) => ({ exercise, sets: n })).sort((a, b) => b.sets - a.sets);
}

/** The muscles with the fewest sets, the least first. */
export const leastTrained = (sets: MuscleSets, count: number): Muscle[] =>
  muscles.toSorted((a, b) => sets[a] - sets[b]).slice(0, count);

/** How strongly the body map colours a muscle: not at all, a little (1 to 5 sets) or a lot (6 on). */
export const shade = (sets: number): 'none' | 'some' | 'plenty' =>
  sets === 0 ? 'none' : sets < 6 ? 'some' : 'plenty';
