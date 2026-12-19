import { EMPTY_LOG, type FoodEntry, type HealthLog, type Meal } from '@lt/shared';
import { expect, it } from 'vitest';
import { addFood, fastDay, lane, lanes, mealKcal, overBy, weekAverage } from './lanes-rules';

const entry = (date: string, kcal: number, meal: Meal = 'lunch', protein = 0): FoodEntry =>
  ({ id: `${date}-${meal}-${kcal}`, date, meal, nutrients: { kcal, protein } }) as FoodEntry;
const log = (foodEntries: FoodEntry[], more: Partial<HealthLog> = {}): HealthLog => ({
  ...EMPTY_LOG,
  foodEntries,
  settings: { ...EMPTY_LOG.settings, kcal: 2300, protein: 160 },
  ...more,
});
const fasting = (entries: FoodEntry[]) =>
  log(entries, {
    settings: {
      ...EMPTY_LOG.settings,
      kcal: 2300,
      protein: 160,
      fasting: { start: '2027-02-08', end: '2027-03-09', weighAt: 'before-suhoor' },
    },
  });

it('works out what is left, clamped to the lane', () => {
  expect(lane(2000, 500)).toEqual({ target: 2000, eaten: 500, left: 1500, fraction: 0.75 });
  expect(lane(2000, 2400)).toMatchObject({ left: -400, fraction: 0 });
  expect(lane(2000, 0).fraction).toBe(1);
  expect(lane(null, 300)).toEqual({ target: null, eaten: 300, left: null, fraction: 0 });
});

it('says how far over', () => {
  expect(overBy(lane(2300, 2440))).toBe(140);
  expect(overBy(lane(2300, 1000))).toBe(0);
  expect(overBy(lane(null, 1000))).toBe(0);
});

it('asks for a goal before anything else when there is no calorie target', () => {
  const none = log([], { settings: EMPTY_LOG.settings });
  expect(lanes(none, '2027-01-06')).toMatchObject({ state: 'no-target', kcalFrom: null });
});

it('knows the first day, a normal day and a day over', () => {
  expect(lanes(log([]), '2027-01-06').state).toBe('first');
  const day = lanes(log([entry('2027-01-06', 1050, 'lunch', 92)]), '2027-01-06');
  expect(day).toMatchObject({ state: 'normal', kcalFrom: 'yours' });
  expect(day.kcal.left).toBe(1250);
  expect(day.protein.left).toBe(68);
  expect(lanes(log([entry('2027-01-06', 2440)]), '2027-01-06').state).toBe('over');
  // Food on other days doesn't count towards today.
  expect(lanes(log([entry('2027-01-05', 3000)]), '2027-01-06').state).toBe('normal');
});

it('counts a fasting day as what is left for the night', () => {
  const day = lanes(fasting([entry('2027-02-11', 640, 'suhoor')]), '2027-02-11');
  expect(day).toMatchObject({ state: 'fasting', kcal: { left: 1660 } });
  expect(fastDay(fasting([]), '2027-02-11')).toBe(4);
  expect(fastDay(log([]), '2027-02-11')).toBeNull();
  expect(mealKcal(fasting([entry('2027-02-11', 640, 'suhoor')]), '2027-02-11', 'suhoor')).toBe(640);
});

it('averages the complete days of the week, or every logged day when none is complete', () => {
  // 3 January 2027 is a Sunday, the first day of the week.
  const entries = [
    entry('2027-01-02', 5000), // last week
    entry('2027-01-03', 2000),
    entry('2027-01-04', 2400),
    entry('2027-01-06', 2440),
  ];
  expect(weekAverage(log(entries), '2027-01-06')).toEqual({ kcal: 2280, days: 3 });
  const closed = log(entries, {
    days: [
      { date: '2027-01-03', closed: 'complete', notFasting: false },
      { date: '2027-01-04', closed: 'partial', notFasting: false },
    ],
  });
  expect(weekAverage(closed, '2027-01-06')).toEqual({ kcal: 2000, days: 1 });
  expect(weekAverage(log([]), '2027-01-06')).toBeNull();
});

it('asks for iftar on a fasting day until it is logged', () => {
  const afternoon = new Date(2027, 1, 11, 15);
  expect(addFood(fasting([]), afternoon)).toEqual({
    label: 'Add iftar',
    href: '/health/food?add=1&meal=iftar',
  });
  expect(addFood(fasting([entry('2027-02-11', 900, 'iftar')]), afternoon).label).toBe('Add food');
  // After midnight, before suhoor, food goes to the evening before: the food page works that out.
  expect(addFood(fasting([]), new Date(2027, 1, 12, 1)).label).toBe('Add food');
  expect(addFood(log([]), afternoon).label).toBe('Add food');
});
