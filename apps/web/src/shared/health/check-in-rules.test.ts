import {
  DEFAULT_SETTINGS,
  EMPTY_LOG,
  type FoodDay,
  type FoodEntry,
  type HealthLog,
  type WeighIn,
} from '@lt/shared';
import { describe, expect, it } from 'vitest';
import { checkInDate, checkInDue, suggestion, weekOf } from './check-in-rules';
import { dateOfDay, dayOfDate } from './days';

// Every example checks in on Sunday 31 January 2027, as a man born in 1997, 180 cm, activity 1.5,
// losing 0.5% a week. Weigh-ins every day from 20 days before, from 80.00 kg down 0.04 kg a day:
//   the line's slope is −0.04 kg a day (−0.28 kg a week), and it ends at 79.20 kg.
//   resting energy = 10 × 79.2 + 6.25 × 180 − 5 × 30 + 5 = 792 + 1125 − 150 + 5 = 1772
//   start          = 1772 × 1.5 = 2658
//   weekly goal    = −0.5% × 79.2 = −0.396 kg, so −0.396 × 7700 ÷ 7 = −435.6 kcal a day
// Food: the 28 days before, all complete, the same each day unless said.

const D = '2027-01-31';
const at = (offset: number) => dateOfDay(dayOfDate(D) + offset);
const body = { sex: 'male', birthYear: 1997, heightCm: 180, activity: 1.5 } as const;

const entry = (date: string, kcal: number): FoodEntry => ({
  id: `food-${date}`,
  date,
  meal: 'lunch',
  name: 'Food',
  foodId: null,
  grams: null,
  nutrients: { kcal, protein: 0, carbs: 0, fat: 0, fibre: null },
  estimate: null,
  size: null,
  loggedAt: `${date}T12:00:00.000Z`,
});

const offsets = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const losing = (days = offsets(-20, 0)): WeighIn[] =>
  days.map((d) => ({ date: at(d), kg: Math.round((80 - 0.04 * (d + 20)) * 100) / 100 }));

function log({
  kcal = 2300,
  target = 2300 as number | null,
  weighIns = losing(),
  rate = -0.5,
  days = offsets(-28, -1).map(
    (d): FoodDay => ({ date: at(d), closed: 'complete', notFasting: false }),
  ),
  eaten = (_date: string) => kcal,
  change = {} as Partial<HealthLog>,
} = {}): HealthLog {
  return {
    ...EMPTY_LOG,
    weighIns,
    days,
    foodEntries: offsets(-28, -1).map((d) => entry(at(d), eaten(at(d)))),
    phases: [
      {
        id: 'phase',
        goal: 'lose',
        start: '2027-01-01',
        end: null,
        targetKg: null,
        ratePerWeek: rate,
        proteinPerKg: 2,
        note: '',
      },
    ],
    settings: { ...DEFAULT_SETTINGS, body, kcal: target },
    ...change,
  };
}

describe('suggestion', () => {
  it('matches the example worked by hand, and says why in one sentence', () => {
    // measured    = 2300 + 0.04 × 7700 = 2300 + 308 = 2608
    // share       = 28 ÷ 28 = 1, at most 0.9
    // maintenance = 0.9 × 2608 + 0.1 × 2658 = 2347.2 + 265.8 = 2613
    // target      = 2613 − 435.6 = 2177.4, so 2180: down 120 from 2300
    expect(suggestion(log(), D, false)).toEqual({
      current: 2300,
      suggested: 2180,
      maintenance: 2613,
      reason: 'You lost 0.3 kg a week against 0.4 planned, so it comes down 120 kcal.',
    });
  });

  it('moves the target by at most 150 kcal', () => {
    // The same 2180, from 2500: 2500 − 150 = 2350.
    expect(suggestion(log({ target: 2500 }), D, false)).toMatchObject({
      suggested: 2350,
      reason:
        'You lost 0.3 kg a week against 0.4 planned, so it comes down 150 kcal, the most one check-in moves it.',
    });
  });

  it('never suggests less than the resting energy', () => {
    // measured    = 1800 + 308 = 2108
    // maintenance = 0.9 × 2108 + 265.8 = 1897.2 + 265.8 = 2163
    // target      = 2163 − 435.6 = 1727.4, so 1730, but resting is 1772, so 1780
    expect(suggestion(log({ kcal: 1800, target: 1800 }), D, false)).toMatchObject({
      suggested: 1780,
      maintenance: 2163,
      reason:
        'You lost 0.3 kg a week against 0.4 planned, so it comes down 20 kcal, to what your body burns at rest.',
    });
  });

  it('never suggests losing more than 1% of body weight a week', () => {
    // A rate the goal page won't allow, −1.5%: −0.015 × 79.2 = −1.188 kg, −1306.8 kcal a day.
    // measured    = 3000 + 308 = 3308
    // maintenance = 0.9 × 3308 + 265.8 = 2977.2 + 265.8 = 3243
    // target      = 3243 − 1306.8 = 1936.2, but 1% is 0.792 kg, 871.2 kcal a day:
    //               3243 − 871.2 = 2371.8, so 2370, down 30 from 2400
    expect(suggestion(log({ kcal: 3000, target: 2400, rate: -1.5 }), D, false)).toMatchObject({
      suggested: 2370,
      reason:
        'You lost 0.3 kg a week against 1.2 planned, so it comes down 30 kcal, to lose no more than 1% of your weight a week.',
    });
  });

  it('still works when every day is logged 15% low', () => {
    // 2300 eaten, 1955 logged each day.
    // measured    = 1955 + 308 = 2263
    // maintenance = 0.9 × 2263 + 265.8 = 2036.7 + 265.8 = 2302.5
    // target      = 2302.5 − 435.6 = 1866.9, so 1870: down 30 from 1900
    // Eating 1870 as logged is really eating 1870 ÷ 0.85 = 2200, close to the 2180 an honest log gets.
    expect(suggestion(log({ kcal: 1955, target: 1900 }), D, false)).toMatchObject({
      suggested: 1870,
    });
  });

  it('starts from the formula when there is no number of yours', () => {
    // targets(): 1772 × 1.5 − 435.6 = 2222.4, so 2220 now; 2180 is 40 lower.
    expect(suggestion(log({ target: null }), D, false)).toMatchObject({
      current: 2220,
      suggested: 2180,
      reason: 'You lost 0.3 kg a week against 0.4 planned, so it comes down 40 kcal.',
    });
  });

  it('leaves out the days of a week marked unusual', () => {
    // The week before last was marked unusual and ate 4000 a day. Left out, 21 days count:
    // share       = 21 ÷ 28 = 0.75
    // maintenance = 0.75 × 2608 + 0.25 × 2658 = 1956 + 664.5 = 2620.5
    // target      = 2620.5 − 435.6 = 2184.9, so 2180
    const unusual = {
      date: at(-7),
      suggested: null,
      reason: '',
      maintenance: null,
      decision: 'skipped',
      kcal: 2300,
      unusual: true,
      note: 'Ill',
    } as const;
    const week = (date: string) => date >= at(-14) && date <= at(-8);
    const result = suggestion(
      log({ eaten: (date) => (week(date) ? 4000 : 2300), change: { checkIns: [unusual] } }),
      D,
      false,
    );
    expect(result).toMatchObject({ suggested: 2180, maintenance: 2621 });
  });

  it('says it stays when the weight moved as planned', () => {
    // At 2180 already, the suggestion is the same.
    expect(suggestion(log({ target: 2180 }), D, false)).toMatchObject({
      suggested: 2180,
      reason: 'Your weight moved about as planned, so it stays the same.',
    });
  });

  it('speaks of maintenance when the weight alone would point the other way', () => {
    // Losing more slowly than planned, yet the formula's 1500 is far below 2180: up 150 is 1650, then up to resting.
    expect(suggestion(log({ target: 1500 }), D, false)).toMatchObject({
      suggested: 1780,
      reason:
        'Your maintenance comes out at 2,613 kcal, so for your goal it goes up 280 kcal, to what your body burns at rest.',
    });
  });
});

describe('holds', () => {
  const held = (l: HealthLog, unusual = false) => {
    const result = suggestion(l, D, unusual);
    expect(result.suggested).toBeNull();
    return result.reason;
  };

  it('when fewer than 10 of the last 14 days are complete', () => {
    const days = offsets(-28, -1).map(
      (d): FoodDay => ({
        date: at(d),
        closed: d >= -5 ? 'partial' : 'complete',
        notFasting: false,
      }),
    );
    expect(held(log({ days }))).toBe(
      'Held: 9 of the last 14 days were closed as complete, and it needs 10.',
    );
  });

  it('when either of the last two weeks has fewer than 3 weigh-ins', () => {
    const lastWeek = losing([...offsets(-20, -14), -8, -7, ...offsets(-6, 0)]);
    expect(held(log({ weighIns: lastWeek }))).toBe(
      'Held: only 2 weigh-ins last week, and it needs 3 in each of the last two weeks.',
    );
    expect(held(log({ weighIns: losing(offsets(-20, -7)) }))).toBe(
      'Held: no weigh-ins this week, and it needs 3 in each of the last two weeks.',
    );
  });

  it('when measured is below the resting energy', () => {
    // Steady at 80 kg on 1200 a day: measured 1200, resting 800 + 1125 − 150 + 5 = 1780.
    const steady = offsets(-20, 0).map((d) => ({ date: at(d), kg: 80 }));
    const result = suggestion(log({ kcal: 1200, weighIns: steady }), D, false);
    expect(result).toMatchObject({ suggested: null, maintenance: null });
    expect(result.reason).toBe(
      'Held: your log says you keep your weight on 1,200 kcal, less than your body burns at rest, so some food is probably missing.',
    );
  });

  it('when measured is more than 2.2 times the resting energy', () => {
    // 4500 + 308 = 4808, more than 2.2 × 1772 = 3898.4.
    expect(held(log({ kcal: 4500 }))).toBe(
      'Held: your log says you keep your weight on 4,808 kcal, more than twice what your body burns at rest, so something looks off.',
    );
  });

  it('when the week is marked unusual', () => {
    expect(held(log(), true)).toBe('Held: you marked this week as unusual, so it’s left out.');
  });

  it('while fasting holds it', () => {
    const fasting = { start: at(-3), end: at(26), weighAt: 'before-suhoor' } as const;
    const l = log();
    expect(held({ ...l, settings: { ...l.settings, fasting } })).toMatch(/^Held: fasting holds/);
  });

  it('on a first check-in with no body, saying what is missing', () => {
    const first = log({ target: null, weighIns: losing([-1, 0]), days: [] });
    const result = suggestion({ ...first, settings: DEFAULT_SETTINGS }, D, false);
    expect(result).toEqual({
      current: null,
      suggested: null,
      maintenance: null,
      reason:
        'Held until there’s your body on the Goal page, 3 weigh-ins a week and 10 complete days in 14 to work from.',
    });
  });
});

describe('check-in time', () => {
  it('finds the last check-in day on or before today', () => {
    const l = log();
    expect(checkInDate(l, '2027-02-02')).toBe('2027-01-31');
    expect(checkInDate(l, '2027-01-31')).toBe('2027-01-31');
    const wednesday = { ...l, settings: { ...l.settings, checkInDay: 3 } };
    expect(checkInDate(wednesday, '2027-02-02')).toBe('2027-01-27');
    expect(checkInDate(wednesday, '2027-02-03')).toBe('2027-02-03');
  });

  it('is due from the day until that week is done or skipped', () => {
    const done = { ...log(), checkIns: [] };
    expect(checkInDue(done, '2027-01-30')).toBe(true);
    const skipped = {
      ...done,
      checkIns: [
        {
          date: '2027-01-31',
          suggested: null,
          reason: '',
          maintenance: null,
          decision: 'skipped',
          kcal: null,
          unusual: false,
          note: '',
        } as const,
      ],
    };
    expect(checkInDue(skipped, '2027-01-31')).toBe(false);
    expect(checkInDue(skipped, '2027-02-06')).toBe(false);
    expect(checkInDue(skipped, '2027-02-07')).toBe(true);
    // Moving the day to Wednesday after Sunday's check-in doesn't ask again that week.
    const moved = { ...skipped, settings: { ...skipped.settings, checkInDay: 3 } };
    expect(checkInDue(moved, '2027-02-03')).toBe(false);
  });

  it('is not due before anything is logged', () => {
    expect(checkInDue(EMPTY_LOG, D)).toBe(false);
  });
});

describe('weekOf', () => {
  it('counts the days, the training and the weight of the week before', () => {
    const days = offsets(-7, -1).map(
      (d, i): FoodDay => ({
        date: at(d),
        closed: (['complete', 'complete', 'partial', 'empty', 'complete'] as const)[i] ?? null,
        notFasting: false,
      }),
    );
    const workout = (date: string) => ({
      id: date,
      planWorkoutId: null,
      name: 'Upper',
      startedAt: `${date}T12:00:00.000Z`,
      finishedAt: `${date}T13:00:00.000Z`,
      exercises: [],
    });
    const l = log({
      days,
      change: {
        plan: { perWeek: 4, workouts: [] },
        workouts: [workout(at(0)), workout(at(-2)), workout(at(-5)), workout(at(-9))],
      },
    });
    const week = weekOf(l, D);
    expect(week).toMatchObject({ complete: 3, partial: 1, empty: 1, open: 2, done: 2, planned: 4 });
    // −0.04 a day for 7 days.
    expect(week.kg).toBeCloseTo(79.2);
    expect(week.kgBefore).toBeCloseTo(79.48);
  });
});
