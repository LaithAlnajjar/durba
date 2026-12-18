import type { HealthLog, HealthSettings, Meal } from '@lt/shared';
import { dateOfDay, dayOfDate } from './days';

export const USUAL_MEALS: Meal[] = ['breakfast', 'lunch', 'dinner', 'snacks'];
export const FASTING_MEALS: Meal[] = ['suhoor', 'iftar', 'evening'];

/** How many days the target is held after the fast starts and after it ends (R5). */
const HOLD_DAYS = 10;

/** True when fasting mode covers `date`, and the day wasn't marked as not fasting (R1). */
export function isFasting(log: HealthLog, date: string): boolean {
  const { fasting } = log.settings;
  if (!fasting || date < fasting.start || date > fasting.end) return false;
  return !log.days.find((d) => d.date === date)?.notFasting;
}

/** The meals of a day: suhoor, iftar and evening while fasting (R2). */
export const mealsOn = (log: HealthLog, date: string): Meal[] =>
  isFasting(log, date) ? FASTING_MEALS : USUAL_MEALS;

/**
 * The day and meal that food logged now belongs to. While fasting, food after midnight counts towards
 * the evening before, until you log suhoor, which starts the new day (R2). Before noon is the only
 * time that can happen, since nothing is eaten while you fast.
 */
export function whenEaten(log: HealthLog, now: Date): { date: string; meal: Meal | undefined } {
  const today = localDate(now);
  const yesterday = dateOfDay(dayOfDate(today) - 1);
  const suhoorLogged = log.foodEntries.some((e) => e.date === today && e.meal === 'suhoor');
  if (isFasting(log, yesterday) && now.getHours() < 12 && !suhoorLogged) {
    return { date: yesterday, meal: 'evening' };
  }
  return { date: today, meal: undefined };
}

/**
 * True while fasting holds the calorie target: the first ten days of the fast and the first ten days
 * after it, because the body holds a different amount of water and the scale misleads (R5).
 */
export function heldByFasting(settings: HealthSettings, date: string): boolean {
  const { fasting } = settings;
  if (!fasting) return false;
  const day = dayOfDate(date);
  const start = dayOfDate(fasting.start);
  const end = dayOfDate(fasting.end);
  return (day >= start && day < start + HOLD_DAYS) || (day > end && day <= end + HOLD_DAYS);
}

/** Your own day on this phone, like `2027-01-01`. */
export function localDate(now: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
