import { DEFAULT_SETTINGS, EMPTY_LOG, type FoodEntry, type HealthLog } from '@lt/shared';
import { expect, it } from 'vitest';
import { heldByFasting, isFasting, mealsOn, whenEaten } from './fasting-rules';

const fasting = { start: '2027-02-08', end: '2027-03-09', weighAt: 'after-suhoor' } as const;
const settings = { ...DEFAULT_SETTINGS, fasting };
const log = (change: Partial<HealthLog> = {}): HealthLog => ({ ...EMPTY_LOG, settings, ...change });

it('fasts between the start and the end, except on days marked as not fasting', () => {
  const marked = log({ days: [{ date: '2027-02-20', closed: null, notFasting: true }] });
  expect(isFasting(marked, '2027-02-07')).toBe(false);
  expect(isFasting(marked, '2027-02-08')).toBe(true);
  expect(isFasting(marked, '2027-02-20')).toBe(false);
  expect(isFasting(marked, '2027-03-09')).toBe(true);
  expect(isFasting(marked, '2027-03-10')).toBe(false);
  expect(isFasting(EMPTY_LOG, '2027-02-20')).toBe(false);
});

it('names the meals of a fasting day', () => {
  expect(mealsOn(log(), '2027-02-10')).toEqual(['suhoor', 'iftar', 'evening']);
  expect(mealsOn(log(), '2027-01-10')).toEqual(['breakfast', 'lunch', 'dinner', 'snacks']);
});

it('counts food after midnight towards the evening before, until suhoor', () => {
  const late = new Date(2027, 1, 10, 1, 30);
  expect(whenEaten(log(), late)).toEqual({ date: '2027-02-09', meal: 'evening' });
  const suhoor = { date: '2027-02-10', meal: 'suhoor' } as FoodEntry;
  expect(whenEaten(log({ foodEntries: [suhoor] }), late)).toEqual({
    date: '2027-02-10',
    meal: undefined,
  });
  // Not while the evening before wasn't a fasting one.
  expect(whenEaten(log(), new Date(2027, 1, 8, 1, 30)).date).toBe('2027-02-08');
  expect(whenEaten(EMPTY_LOG, late).date).toBe('2027-02-10');
  expect(whenEaten(log(), new Date(2027, 1, 10, 19, 0)).date).toBe('2027-02-10');
});

it('holds the target for ten days from the start and ten days after the end', () => {
  expect(heldByFasting(settings, '2027-02-07')).toBe(false);
  expect(heldByFasting(settings, '2027-02-08')).toBe(true);
  expect(heldByFasting(settings, '2027-02-17')).toBe(true);
  expect(heldByFasting(settings, '2027-02-18')).toBe(false);
  expect(heldByFasting(settings, '2027-03-09')).toBe(false);
  expect(heldByFasting(settings, '2027-03-10')).toBe(true);
  expect(heldByFasting(settings, '2027-03-19')).toBe(true);
  expect(heldByFasting(settings, '2027-03-20')).toBe(false);
  expect(heldByFasting(DEFAULT_SETTINGS, '2027-02-10')).toBe(false);
});
