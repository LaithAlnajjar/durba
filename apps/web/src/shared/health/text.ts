import type { WeightUnit, WorkoutSet } from '@lt/shared';
import { type Day, dayOf } from '@/shared/progress/schedule';

/** `8-8`, with `~` for a set you didn't count, and only one when you counted none. */
export const repsText = (sets: Pick<WorkoutSet, 'reps'>[]): string =>
  sets.length > 0 && sets.every(({ reps }) => reps === null)
    ? '~'
    : sets.map(({ reps }) => reps ?? '~').join('-');

export const weightText = (weight: number | null, unit: WeightUnit): string =>
  weight === null ? '' : `${weight} ${unit}`;

const WEEKDAY = new Intl.DateTimeFormat('en-GB', { weekday: 'long' });
const DAY_MONTH = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });

/** "Today", "Yesterday", a weekday in the last week, or "4 Dec". */
export function whenText(time: string, today: Day): string {
  const ago = today - dayOf(time);
  if (ago === 0) return 'Today';
  if (ago === 1) return 'Yesterday';
  if (ago > 1 && ago < 7) return WEEKDAY.format(new Date(time));
  return DAY_MONTH.format(new Date(time));
}
