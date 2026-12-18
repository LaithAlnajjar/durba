import type { HealthLog, WeighIn } from '@lt/shared';
import { dayOf } from '@/shared/progress/schedule';
import { dateOfDay, dayOfDate } from './days';
import { currentPhase, GOAL_DEFAULTS, KCAL_PER_KG, restingEnergy, targets } from './energy-rules';
import { heldByFasting } from './fasting-rules';
import { dayTotal } from './food-rules';

// The weekly check-in (§4). A check-in on day D looks at the week before it, D−7 to D−1, and at
// the weigh-ins up to and including D, since you weigh in in the morning.

/** How many days the calorie average looks back. A full one counts for 90%. */
const AVERAGE_DAYS = 28;
const MOST_SHARE = 0.9;
/** At least this many complete days in the last 14, or the target is held. */
const LEAST_COMPLETE = 10;
/** At least this many weigh-ins in each of the last two weeks. */
const LEAST_WEIGH_INS = 3;
/** The slope of the weight is measured over this many days. */
const WEIGHT_DAYS = 21;
/** A check-in moves the target by at most this. */
const MOST_STEP = 150;
/** It never suggests losing more than this share of body weight a week. */
const MOST_LOSS = 0.01;

/** The day of this week's check-in: the last `checkInDay` on or before `today`. */
export function checkInDate(log: HealthLog, today: string): string {
  const day = dayOfDate(today);
  // 1 January 1970 was a Thursday, so day 0 is weekday 4.
  return dateOfDay(day - ((day + 4 - log.settings.checkInDay + 7) % 7));
}

/**
 * True from the check-in day until that week's check-in is done or skipped. Not before anything is
 * logged, since there would be nothing to look at.
 */
export function checkInDue(log: HealthLog, today: string): boolean {
  if (log.weighIns.length === 0 && log.foodEntries.length === 0) return false;
  const date = checkInDate(log, today);
  const weekBefore = dateOfDay(dayOfDate(date) - 7);
  return !log.checkIns.some((c) => c.date > weekBefore && c.date <= today);
}

export interface Week {
  /** Weight trend at the check-in and a week before, when there are weigh-ins. */
  kg: number | undefined;
  kgBefore: number | undefined;
  complete: number;
  partial: number;
  empty: number;
  /** Days of the week that weren't closed. */
  open: number;
  done: number;
  planned: number;
}

/** What the week before the check-in on `date` held: weight, logged days and training (C1). */
export function weekOf(log: HealthLog, date: string): Week {
  const day = dayOfDate(date);
  const days = Array.from({ length: 7 }, (_, i) => dateOfDay(day - 7 + i));
  const states = days.map((d) => log.days.find((row) => row.date === d)?.closed ?? null);
  const count = (state: string | null) => states.filter((s) => s === state).length;
  const { kg } = line(log.weighIns, day) ?? {};
  const { kg: kgBefore } = line(log.weighIns, day - 7) ?? {};
  return {
    kg,
    kgBefore,
    complete: count('complete'),
    partial: count('partial'),
    empty: count('empty'),
    open: count(null),
    done: log.workouts.filter((w) => dayOf(w.startedAt) >= day - 7 && dayOf(w.startedAt) < day)
      .length,
    planned: log.plan.perWeek ?? log.plan.workouts.length,
  };
}

export interface Suggestion {
  /** The target before the check-in, or null when there is none yet. */
  current: number | null;
  /** The target for next week, or null when it's held. */
  suggested: number | null;
  /** Maintenance as worked out, or null when it couldn't be, or couldn't be trusted. */
  maintenance: number | null;
  /** One sentence that says why (C2). */
  reason: string;
}

/**
 * What the check-in on `date` suggests for next week (§4). It holds the target, saying why, when there
 * is too little to go on, when the week was unusual, or while fasting holds it (R5).
 */
export function suggestion(log: HealthLog, date: string, unusual: boolean): Suggestion {
  const { settings } = log;
  const current = targets(log, date).kcal;
  const held = (reason: string, maintenance: number | null = null): Suggestion => ({
    current,
    suggested: null,
    maintenance,
    reason,
  });
  const day = dayOfDate(date);

  const recent = weighInsIn(log.weighIns, day - 6, day);
  const before = weighInsIn(log.weighIns, day - 13, day - 7);
  const weighedEnough = recent >= LEAST_WEIGH_INS && before >= LEAST_WEIGH_INS;
  const complete = completeDays(log, day - 14, day - 1, false).length;
  const loggedEnough = complete >= LEAST_COMPLETE;

  if (!settings.body) {
    const missing = [
      'your body on the Goal page',
      !weighedEnough && '3 weigh-ins a week',
      !loggedEnough && '10 complete days in 14',
    ].filter(Boolean);
    return held(`Held until there’s ${list(missing as string[])} to work from.`);
  }
  if (heldByFasting(settings, date)) {
    return held(
      'Held: fasting holds the target for the first ten days of the fast and after it, while the scale settles.',
    );
  }
  if (unusual) return held('Held: you marked this week as unusual, so it’s left out.');
  if (!weighedEnough) {
    const [count, when] = recent < LEAST_WEIGH_INS ? [recent, 'this week'] : [before, 'last week'];
    return held(
      `Held: ${count === 0 ? 'no' : `only ${count}`} weigh-in${count === 1 ? '' : 's'} ${when}, and it needs 3 in each of the last two weeks.`,
    );
  }
  if (!loggedEnough) {
    return held(
      `Held: ${complete} of the last 14 days were closed as complete, and it needs ${LEAST_COMPLETE}.`,
    );
  }

  // Both are set: there are enough weigh-ins for a line.
  const { kg, perDay } = line(log.weighIns, day) as { kg: number; perDay: number };
  const resting = restingEnergy(settings.body, kg, Number(date.slice(0, 4)));
  const start = resting * settings.body.activity;

  const counted = completeDays(log, day - AVERAGE_DAYS, day - 1, true);
  const eaten = counted.map((d) => dayTotal(log.foodEntries, d).kcal);
  // Only when every complete day was in a week marked unusual.
  if (eaten.length === 0) return held('Held: the complete days were all in weeks marked unusual.');
  const measured = sum(eaten) / eaten.length - perDay * KCAL_PER_KG;
  if (!(measured >= resting)) {
    return held(
      `Held: your log says you keep your weight on ${n(measured)} kcal, less than your body burns at rest, so some food is probably missing.`,
    );
  }
  if (measured > 2.2 * resting) {
    return held(
      `Held: your log says you keep your weight on ${n(measured)} kcal, more than twice what your body burns at rest, so something looks off.`,
    );
  }

  const share = Math.min(MOST_SHARE, counted.length / AVERAGE_DAYS);
  const maintenance = share * measured + (1 - share) * start;
  const goal = ((currentPhase(log.phases, date) ?? GOAL_DEFAULTS.maintain).ratePerWeek / 100) * kg;
  const raw = maintenance + (goal * KCAL_PER_KG) / 7;
  // Never more than 1% of body weight a week.
  const lossFloor = maintenance - (MOST_LOSS * kg * KCAL_PER_KG) / 7;
  const wanted = Math.round(Math.max(raw, lossFloor) / 10) * 10;
  const now = current ?? wanted;
  const step = Math.max(-MOST_STEP, Math.min(MOST_STEP, wanted - now));
  // Never less than the body burns at rest, even if that takes a bigger step.
  const suggested = Math.max(now + step, Math.ceil(resting / 10) * 10);

  let limit = '';
  if (suggested > now + step) limit = ', to what your body burns at rest';
  else if (step !== wanted - now) limit = ', the most one check-in moves it';
  else if (raw < lossFloor) limit = ', to lose no more than 1% of your weight a week';

  return {
    current,
    suggested,
    maintenance: Math.round(maintenance),
    reason: because(perDay * 7, goal, maintenance, suggested - now, limit),
  };
}

/** The sentence for a suggestion: by the weight when it agrees with the change, else by maintenance. */
function because(
  kgPerWeek: number,
  goal: number,
  maintenance: number,
  move: number,
  limit: string,
): string {
  const moves = `it ${move > 0 ? 'goes up' : 'comes down'} ${n(Math.abs(move))} kcal${limit}`;
  if (move === 0) return 'Your weight moved about as planned, so it stays the same.';
  const actual = round(kgPerWeek);
  const planned = round(goal);
  // Losing more slowly than planned brings it down; faster takes it up.
  if (actual !== planned && Math.sign(planned - actual) === Math.sign(move)) {
    return `${movedText(actual)} against ${plannedText(actual, planned)}, so ${moves}.`;
  }
  const forGoal = planned === 0 ? 'to keep your weight' : 'for your goal';
  return `Your maintenance comes out at ${n(maintenance)} kcal, so ${forGoal} ${moves}.`;
}

const movedText = (kg: number) =>
  kg === 0
    ? 'Your weight held steady'
    : `You ${kg < 0 ? 'lost' : 'gained'} ${Math.abs(kg).toFixed(1)} kg a week`;

function plannedText(actual: number, planned: number): string {
  if (planned === 0) return 'none planned';
  if (Math.sign(actual) === Math.sign(planned)) return `${Math.abs(planned).toFixed(1)} planned`;
  return `a planned ${planned < 0 ? 'loss' : 'gain'} of ${Math.abs(planned).toFixed(1)}`;
}

/** The days from `from` to `to` closed as complete; with `usual`, not in a week marked unusual. */
function completeDays(log: HealthLog, from: number, to: number, usual: boolean): string[] {
  const unusual = log.checkIns.filter((c) => c.unusual).map((c) => dayOfDate(c.date));
  return log.days
    .filter((d) => d.closed === 'complete')
    .map((d) => d.date)
    .filter((date) => {
      const day = dayOfDate(date);
      if (day < from || day > to) return false;
      return !usual || !unusual.some((u) => day >= u - 7 && day < u);
    });
}

const weighInsIn = (weighIns: WeighIn[], from: number, to: number) =>
  weighIns.filter((w) => dayOfDate(w.date) >= from && dayOfDate(w.date) <= to).length;

/**
 * A straight line through the weigh-ins of the 21 days up to `day`: its value on that day, and its
 * slope in kg per day. Undefined without weigh-ins; flat with only one day of them.
 */
function line(weighIns: WeighIn[], day: number): { kg: number; perDay: number } | undefined {
  const points = weighIns
    .map((w) => ({ day: dayOfDate(w.date), kg: w.kg }))
    .filter((p) => p.day > day - WEIGHT_DAYS && p.day <= day);
  if (points.length === 0) return undefined;
  const middle = mean(points.map((p) => p.day));
  const average = mean(points.map((p) => p.kg));
  const spread = sum(points.map((p) => (p.day - middle) ** 2));
  if (spread === 0) return { kg: average, perDay: 0 };
  const perDay = sum(points.map((p) => (p.day - middle) * (p.kg - average))) / spread;
  return { kg: average + perDay * (day - middle), perDay };
}

function list(items: string[]): string {
  if (items.length < 2) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

const NUMBER = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
const n = (value: number) => NUMBER.format(value);
const round = (kg: number) => Math.round(kg * 10) / 10 || 0;
const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);
const mean = (numbers: number[]) => sum(numbers) / numbers.length;
