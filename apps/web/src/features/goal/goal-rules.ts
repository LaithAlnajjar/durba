import type { Goal, HealthLog, HealthSettings, Phase, PhaseInput } from '@lt/shared';
import { dateOfDay, dayOfDate } from '@/shared/health/days';
import {
  currentPhase,
  GOAL_DEFAULTS,
  KCAL_PER_KG,
  restingEnergy,
  targets,
  weightNow,
} from '@/shared/health/energy-rules';
import { heldByFasting, localDate } from '@/shared/health/fasting-rules';
import { timesDone } from '@/shared/health/progression-rules';
import { exerciseHistory } from '@/shared/health/records-rules';
import { weightTrend } from '@/shared/health/weight-rules';

export const GOAL_NAMES: Record<Goal, string> = {
  lose: 'Lose fat',
  build: 'Build muscle',
  both: 'Both at once',
  maintain: 'Maintain',
  race: 'Train for a race',
};

/** The activity levels of the formula, in plain words. */
export const ACTIVITY_LEVELS = [
  { activity: 1.2, words: 'Mostly sitting, little or no exercise' },
  { activity: 1.375, words: 'Training a few times a week' },
  { activity: 1.55, words: 'Training most days, or on your feet at work' },
  { activity: 1.725, words: 'Hard training every day' },
] as const;

/** A new phase of `goal` from `start`, with the goal's starting numbers (G2). */
export const newPhase = (goal: Goal, start: string): PhaseInput => ({
  goal,
  start,
  end: null,
  targetKg: null,
  ...GOAL_DEFAULTS[goal],
  note: '',
});

const dayBefore = (date: string) => dateOfDay(dayOfDate(date) - 1);

/**
 * What to save to start `phase`: the phase itself, and the one you were in, ended the day before.
 * A phase that started the same day is replaced instead, since it would end before it began.
 */
export function startPhase(
  phases: Phase[],
  phase: PhaseInput,
  newId: () => string,
): { id: string; value: PhaseInput }[] {
  const current = currentPhase(phases, phase.start);
  if (!current) return [{ id: newId(), value: phase }];
  const { id, ...before } = current;
  if (before.start === phase.start) return [{ id, value: phase }];
  return [
    { id, value: { ...before, end: dayBefore(phase.start) } },
    { id: newId(), value: phase },
  ];
}

/** The last day of a phase: its end, the day before the next one, or today while it goes on. */
export function phaseEnd(phases: Phase[], phase: Phase, today: string): string {
  const next = phases.find((p) => p.start > phase.start);
  const ends = [phase.end, next && dayBefore(next.start), today].filter(
    (d): d is string => d !== null && d !== undefined,
  );
  return ends.sort()[0] ?? today;
}

export interface Lift {
  exerciseId: string;
  name: string;
  unit: string;
  /** Estimated one-rep max the first and the last time in the phase. */
  from: number;
  to: number;
}

export interface PhaseHistory {
  phase: Phase;
  end: string;
  days: number;
  /** How much the trend weight moved, or undefined without two weigh-ins in the phase. */
  kgChange: number | undefined;
  /** The exercises done most, at most three. */
  lifts: Lift[];
}

/** Phases that are over, newest first: how long, how much weight, and the main lifts (G3). */
export function pastPhases(log: HealthLog, today: string): PhaseHistory[] {
  const trend = weightTrend(log.weighIns);
  return log.phases
    .filter((p) => p.start <= today && p !== currentPhase(log.phases, today))
    .map((phase) => {
      const end = phaseEnd(log.phases, phase, today);
      const inPhase = trend.filter(
        (t) => t.day >= dayOfDate(phase.start) && t.day <= dayOfDate(end),
      );
      const [first, last] = [inPhase[0], inPhase.at(-1)];
      return {
        phase,
        end,
        days: dayOfDate(end) - dayOfDate(phase.start) + 1,
        kgChange: first && last && first !== last ? last.trend - first.trend : undefined,
        lifts: lifts(log, phase.start, end),
      };
    })
    .reverse();
}

/** How the main lifts went between two days: the three exercises done most, first time against last. */
function lifts(log: HealthLog, start: string, end: string): Lift[] {
  const workouts = log.workouts.filter((w) => {
    const date = localDate(new Date(w.startedAt));
    return date >= start && date <= end;
  });
  return log.exercises
    .map((exercise) => ({ exercise, times: timesDone(exercise.id, workouts).length }))
    .filter(({ times }) => times >= 2)
    .sort((a, b) => b.times - a.times)
    .flatMap(({ exercise }): Lift[] => {
      const history = exerciseHistory(exercise, workouts).filter((h) => h.oneRepMax);
      const [first, last] = [history[0], history.at(-1)];
      if (!first?.oneRepMax || !last?.oneRepMax || first === last) return [];
      const { id, name, unit } = exercise;
      return [{ exerciseId: id, name, unit, from: first.oneRepMax, to: last.oneRepMax }];
    })
    .slice(0, 3);
}

/** What the formula starts from: resting energy, and maintenance with your activity level. */
export function startingEnergy(
  settings: HealthSettings,
  kg: number | undefined,
  today: string,
): { resting: number; maintenance: number } | undefined {
  if (!settings.body || kg === undefined) return undefined;
  const resting = restingEnergy(settings.body, kg, Number(today.slice(0, 4)));
  return {
    resting: Math.round(resting),
    maintenance: Math.round(resting * settings.body.activity),
  };
}

/** One sentence that says where today's calorie number comes from. */
export function kcalSource(log: HealthLog, today: string): string {
  const { kcalFrom } = targets(log, today);
  const held = heldByFasting(log.settings, today) ? ' Fasting holds it for now.' : '';
  if (kcalFrom === 'yours') {
    return `It’s your own number, and it stays until you change it or accept a check-in.${held}`;
  }
  const kg = weightNow(log);
  if (kcalFrom === null) {
    return kg === undefined
      ? 'Weigh in once and fill in your body below to get a starting number.'
      : 'Fill in your body below to get a starting number.';
  }
  const rate = (currentPhase(log.phases, today) ?? GOAL_DEFAULTS.maintain).ratePerWeek;
  const perDay = Math.round(Math.abs(((rate / 100) * (kg ?? 0) * KCAL_PER_KG) / 7));
  const goal =
    perDay === 0
      ? 'to keep your weight'
      : `${rate < 0 ? 'minus' : 'plus'} ${perDay} kcal a day for your goal`;
  return `It comes from the starting formula: your maintenance from body and activity, ${goal}.${held}`;
}

/** The days the calorie target is held: the first ten of the fast and the first ten after it (R5). */
export function heldSpans(fasting: NonNullable<HealthSettings['fasting']>): {
  during: [string, string];
  after: [string, string];
} {
  const start = dayOfDate(fasting.start);
  const end = dayOfDate(fasting.end);
  return {
    during: [fasting.start, dateOfDay(Math.min(end, start + 9))],
    after: [dateOfDay(end + 1), dateOfDay(end + 10)],
  };
}

/** Every day of the fast, first to last. */
export function fastingDays(fasting: NonNullable<HealthSettings['fasting']>): string[] {
  const start = dayOfDate(fasting.start);
  const count = dayOfDate(fasting.end) - start + 1;
  return Array.from({ length: count }, (_, i) => dateOfDay(start + i));
}

const DAY = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
/** A date such as `2027-01-14` as "Thu 14 Jan". */
export const dayText = (date: string) => DAY.format(new Date(date));
