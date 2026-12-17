import type { WeightUnit, WorkoutSet } from '@lt/shared';

/** `8-8`, with `~` for a set you didn't count, and only one when you counted none. */
export const repsText = (sets: Pick<WorkoutSet, 'reps'>[]): string =>
  sets.length > 0 && sets.every(({ reps }) => reps === null)
    ? '~'
    : sets.map(({ reps }) => reps ?? '~').join('-');

export const weightText = (weight: number | null, unit: WeightUnit): string =>
  weight === null ? '' : `${weight} ${unit}`;
