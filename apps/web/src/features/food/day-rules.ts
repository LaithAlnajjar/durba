import type { FoodEntry, FoodEntryInput, HealthLog, Meal } from '@lt/shared';
import { dateOfDay, dayOfDate } from '@/shared/health/days';
import { localDate, mealsOn, whenEaten } from '@/shared/health/fasting-rules';
import { nutrientsOf } from '@/shared/health/food-rules';

/** Where a meal goes on a day that has other meals: a fasting day from a usual one, or back. */
const SAME_MEAL: Record<Meal, Meal[]> = {
  breakfast: ['suhoor'],
  lunch: ['iftar'],
  dinner: ['iftar'],
  snacks: ['evening'],
  suhoor: ['breakfast'],
  iftar: ['dinner'],
  evening: ['snacks'],
};

/**
 * Copies of the food of a meal, or of a whole day when `meal` is null, for another day (F9). On that
 * day each one goes to `toMeal`, or to the same meal, or to its match when that day has other meals.
 * The copies are logged now, in the same order as the ones they came from.
 */
export function copied(
  log: HealthLog,
  from: { date: string; meal: Meal | null },
  to: { date: string; meal: Meal | null },
  now: Date,
): FoodEntryInput[] {
  const meals = mealsOn(log, to.date);
  const placed = (meal: Meal): Meal =>
    to.meal ?? (meals.includes(meal) ? meal : (SAME_MEAL[meal][0] ?? (meals[0] as Meal)));
  return log.foodEntries
    .filter((e) => e.date === from.date && (from.meal === null || e.meal === from.meal))
    .map(({ id: _, ...entry }, i) => ({
      ...entry,
      date: to.date,
      meal: placed(entry.meal),
      loggedAt: new Date(now.getTime() + i).toISOString(),
    }));
}

/** The days you could copy from: the last ones with food, newest first, not counting `date`. */
export function daysWithFood(entries: FoodEntry[], date: string, most = 14): string[] {
  const days = new Set(entries.filter((e) => e.date !== date).map((e) => e.date));
  return [...days].sort().reverse().slice(0, most);
}

/**
 * The day to ask about when the food log opens (F8): yesterday, when it has food and was left
 * open. Not while yesterday is still going, as after midnight in a fasting month before suhoor.
 */
export function dayToAsk(log: HealthLog, now: Date): string | undefined {
  const today = localDate(now);
  if (whenEaten(log, now).date !== today) return undefined;
  const yesterday = dateOfDay(dayOfDate(today) - 1);
  const open = !log.days.find((d) => d.date === yesterday)?.closed;
  return open && log.foodEntries.some((e) => e.date === yesterday) ? yesterday : undefined;
}

/** An entry with a different weight. Its numbers grow or shrink with it. */
export function regrammed(entry: FoodEntry, grams: number): FoodEntryInput {
  const { id: _, ...input } = entry;
  if (entry.grams === null) return input;
  return { ...input, grams, nutrients: nutrientsOf(entry.nutrients, (grams * 100) / entry.grams) };
}

/** The day before or after, as `2027-01-02`. */
export const dayAfter = (date: string, days: number): string => dateOfDay(dayOfDate(date) + days);
