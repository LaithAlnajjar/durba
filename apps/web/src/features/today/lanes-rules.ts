import type { HealthLog } from '@lt/shared';
import { dateOfDay, dayOfDate, weekStart } from '@/shared/health/days';
import { targets } from '@/shared/health/energy-rules';
import { isFasting, whenEaten } from '@/shared/health/fasting-rules';
import { dayTotal } from '@/shared/health/food-rules';

/** One lane of the track: calories or protein. */
export interface Lane {
  /** Null when there is no target to run towards yet. */
  target: number | null;
  eaten: number;
  /** What's left, below zero once over. Null without a target. */
  left: number | null;
  /** The bright part of the lane, from 0 to 1. */
  fraction: number;
}

/**
 * What the middle of the track says. `no-target` asks for a goal, `first` is the first day with no food
 * logged ever, `over` is past the calories, `fasting` counts what's left for the night (R3).
 */
export type LanesState = 'no-target' | 'first' | 'over' | 'fasting' | 'normal';

export interface Lanes {
  state: LanesState;
  kcal: Lane;
  protein: Lane;
  kcalFrom: 'yours' | 'formula' | null;
}

/** The lanes for `date`, the day food logged now belongs to. */
export function lanes(log: HealthLog, date: string): Lanes {
  const target = targets(log, date);
  const eaten = dayTotal(log.foodEntries, date);
  const kcal = lane(target.kcal, eaten.kcal);
  const protein = lane(target.protein, eaten.protein);
  return { state: stateOf(log, date, kcal), kcal, protein, kcalFrom: target.kcalFrom };
}

export function lane(target: number | null, eaten: number): Lane {
  if (target === null || target <= 0) return { target: null, eaten, left: null, fraction: 0 };
  const left = Math.round(target - eaten);
  return { target, eaten, left, fraction: Math.min(1, Math.max(0, left / target)) };
}

function stateOf(log: HealthLog, date: string, kcal: Lane): LanesState {
  if (kcal.left === null) return 'no-target';
  if (log.foodEntries.length === 0) return 'first';
  if (kcal.left < 0) return 'over';
  if (isFasting(log, date)) return 'fasting';
  return 'normal';
}

/** How far over the calories, or 0. */
export const overBy = (kcal: Lane): number => Math.max(0, -(kcal.left ?? 0));

/**
 * The average calories a day this week, up to and including `date`. Only complete days count, like the
 * target (§4). Until a day of the week is closed as complete, every day with food logged counts.
 */
export function weekAverage(log: HealthLog, date: string): { kcal: number; days: number } | null {
  const end = dayOfDate(date);
  const week = Array.from({ length: end - weekStart(end) + 1 }, (_, i) => dateOfDay(end - i));
  const complete = week.filter((d) =>
    log.days.some((x) => x.date === d && x.closed === 'complete'),
  );
  const logged = week.filter((d) => log.foodEntries.some((e) => e.date === d));
  const days = complete.length > 0 ? complete : logged;
  if (days.length === 0) return null;
  const total = days.reduce((sum, d) => sum + dayTotal(log.foodEntries, d).kcal, 0);
  return { kcal: Math.round(total / days.length), days: days.length };
}

/** Which day of the fast `date` is, counted from 1. */
export function fastDay(log: HealthLog, date: string): number | null {
  const { fasting } = log.settings;
  return fasting ? dayOfDate(date) - dayOfDate(fasting.start) + 1 : null;
}

/** Calories eaten at one meal of the day, like suhoor. */
export const mealKcal = (log: HealthLog, date: string, meal: string): number =>
  log.foodEntries
    .filter((e) => e.date === date && e.meal === meal)
    .reduce((sum, e) => sum + e.nutrients.kcal, 0);

/**
 * The main button. On a fasting day it asks for iftar until iftar is logged; otherwise the food page
 * works out the meal, including food after midnight that counts towards the evening before (R2).
 */
export function addFood(log: HealthLog, now: Date): { label: string; href: string } {
  const { date, meal } = whenEaten(log, now);
  const iftar = log.foodEntries.some((e) => e.date === date && e.meal === 'iftar');
  if (!meal && isFasting(log, date) && !iftar) {
    return { label: 'Add iftar', href: '/health/food?add=1&meal=iftar' };
  }
  return { label: 'Add food', href: '/health/food?add=1' };
}
