import type { Meal, Nutrients } from '@lt/shared';
import { dayAfter } from './day-rules';

export const MEAL_NAMES: Record<Meal, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snacks: 'Snacks',
  suhoor: 'Suhoor',
  iftar: 'Iftar',
  evening: 'Evening',
};

const DAY = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

/** "Today", "Yesterday", or "Thu 14 Jan". */
export function dayText(date: string, today: string): string {
  if (date === today) return 'Today';
  if (date === dayAfter(today, -1)) return 'Yesterday';
  return DAY.format(new Date(date));
}

/** One decimal under 10 g, whole grams above. */
export const gramsText = (n: number): string =>
  String(n < 10 ? Math.round(n * 10) / 10 : Math.round(n));

/** "Carbs 30 g · fat 10 g · fibre 4 g", with fibre left out when it isn't known. */
export const macrosText = (n: Nutrients): string =>
  [
    `Carbs ${gramsText(n.carbs)} g`,
    `fat ${gramsText(n.fat)} g`,
    ...(n.fibre === null ? [] : [`fibre ${gramsText(n.fibre)} g`]),
  ].join(' · ');
