import type { Goal, HealthLog, HealthSettings, Phase } from '@lt/shared';
import { weightTrend } from './weight-rules';

/** Calories in a kilogram of body weight, give or take. */
export const KCAL_PER_KG = 7700;

/** What each goal starts with (G2). All of it can be changed. */
export const GOAL_DEFAULTS: Record<Goal, { ratePerWeek: number; proteinPerKg: number }> = {
  lose: { ratePerWeek: -0.5, proteinPerKg: 2 },
  build: { ratePerWeek: 0.2, proteinPerKg: 1.8 },
  both: { ratePerWeek: 0, proteinPerKg: 2 },
  maintain: { ratePerWeek: 0, proteinPerKg: 1.6 },
  race: { ratePerWeek: 0, proteinPerKg: 1.6 },
};

/** Mifflin–St Jeor: what the body burns at rest, in kcal a day. */
export function restingEnergy(
  body: NonNullable<HealthSettings['body']>,
  kg: number,
  year: number,
): number {
  const age = year - body.birthYear;
  return 10 * kg + 6.25 * body.heightCm - 5 * age + (body.sex === 'male' ? 5 : -161);
}

/** The phase you're in on `date`: the last one that started, unless it has ended. */
export function currentPhase(phases: Phase[], date: string): Phase | undefined {
  const started = phases.filter((p) => p.start <= date).at(-1);
  return started && (started.end === null || started.end >= date) ? started : undefined;
}

/** Your weight now: the trend, or the last weigh-in before there is one. */
export const weightNow = (log: HealthLog): number | undefined =>
  weightTrend(log.weighIns).at(-1)?.trend;

export interface Targets {
  /** Null when there is neither a number of yours nor enough to work one out. */
  kcal: number | null;
  protein: number | null;
  /** `yours` when you typed it or accepted it at a check-in; `formula` when it's the starting one. */
  kcalFrom: 'yours' | 'formula' | null;
}

/**
 * Today's calorie and protein targets. Your own number always wins (C3). Until there is one, calories
 * come from the starting formula (§4), and protein from the phase's grams per kilogram.
 */
export function targets(log: HealthLog, date: string): Targets {
  const { settings } = log;
  const kg = weightNow(log);
  const phase = currentPhase(log.phases, date);
  const goal = phase ?? GOAL_DEFAULTS.maintain;

  const protein =
    settings.protein ?? (kg === undefined ? null : Math.round(goal.proteinPerKg * kg));
  if (settings.kcal !== null) return { kcal: settings.kcal, protein, kcalFrom: 'yours' };
  if (!settings.body || kg === undefined) return { kcal: null, protein, kcalFrom: null };

  const resting = restingEnergy(settings.body, kg, Number(date.slice(0, 4)));
  const change = ((goal.ratePerWeek / 100) * kg * KCAL_PER_KG) / 7;
  // Never less than the body burns at rest.
  const kcal = Math.max(resting, resting * settings.body.activity + change);
  return { kcal: Math.round(kcal / 10) * 10, protein, kcalFrom: 'formula' };
}
