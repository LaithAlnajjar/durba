import type { WeighIn } from '@lt/shared';
import { expect, it } from 'vitest';
import { dateOfDay, dayOfDate } from './days';
import { weightTrend } from './weight-rules';

const start = dayOfDate('2027-01-01');
/** Weigh-ins by how many days after 1 January they are. */
const weighIns = (...points: [number, number][]): WeighIn[] =>
  points.map(([day, kg]) => ({ date: dateOfDay(start + day), kg }));

it('finds a steady loss exactly, even with missed days', () => {
  // 0.1 kg a day, weighed on 5 of 15 days.
  const last = weightTrend(weighIns([0, 85], [3, 84.7], [4, 84.6], [10, 84], [14, 83.6])).at(-1);
  expect(last?.trend).toBeCloseTo(83.6);
  expect(last?.kgPerWeek).toBeCloseTo(-0.7);
});

it('matches a line worked out by hand', () => {
  // Days 0, 4, 8 at 80, 82, 81: the middle is day 4 at 81, rising 1 kg over 8 days.
  const last = weightTrend(weighIns([0, 80], [4, 82], [8, 81])).at(-1);
  expect(last?.trend).toBeCloseTo(81.5);
  expect(last?.kgPerWeek).toBeCloseTo(0.875);
});

it('hardly moves after one heavy morning', () => {
  const steady = Array.from({ length: 12 }, (_, i): [number, number] => [i * 1.75, 84]).map(
    ([day, kg]): [number, number] => [Math.round(day), kg],
  );
  const salty = weightTrend(weighIns(...steady, [20, 85.5])).at(-1);
  expect(salty?.trend).toBeLessThan(84.6);
});

it('says no speed until there is enough, and shows the average', () => {
  expect(weightTrend([])).toEqual([]);
  expect(weightTrend(weighIns([0, 84]))[0]).toMatchObject({ trend: 84, kgPerWeek: undefined });
  expect(weightTrend(weighIns([0, 84], [1, 85], [2, 86])).at(-1)).toMatchObject({
    trend: 85,
    kgPerWeek: undefined,
  });
  expect(weightTrend(weighIns([0, 84], [9, 85])).at(-1)?.kgPerWeek).toBeUndefined();
});

it('forgets what is more than 21 days old', () => {
  const back = weightTrend(weighIns([0, 90], [1, 90], [2, 90], [40, 84])).at(-1);
  expect(back).toMatchObject({ trend: 84, kgPerWeek: undefined });
});
