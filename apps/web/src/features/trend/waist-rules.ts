import type { Waist } from '@lt/shared';
import { dayOfDate } from '@/shared/health/days';

/** About every two weeks is enough for a waist (B4). */
export const WAIST_EVERY = 14;

/**
 * Days since the last waist measurement, once it's been two weeks or more. Undefined before the
 * first one, so nobody is asked who never chose to measure.
 */
export function waistDue(waists: Waist[], today: string): number | undefined {
  const last = waists.at(-1);
  if (!last) return undefined;
  const days = dayOfDate(today) - dayOfDate(last.date);
  return days >= WAIST_EVERY ? days : undefined;
}

/** Centimetres gained (above zero) or lost since the first measurement, to one decimal. */
export function waistChange(waists: Waist[]): number | undefined {
  const first = waists[0];
  const last = waists.at(-1);
  if (!first || !last || first === last) return undefined;
  return Math.round((last.cm - first.cm) * 10) / 10;
}
