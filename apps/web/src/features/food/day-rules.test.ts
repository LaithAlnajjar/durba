import { DEFAULT_SETTINGS, EMPTY_LOG, type FoodEntry, type HealthLog } from '@lt/shared';
import { describe, expect, it } from 'vitest';
import { copied, dayAfter, daysWithFood, dayToAsk, regrammed } from './day-rules';

const entry = (
  id: string,
  date: string,
  meal: FoodEntry['meal'],
  loggedAt = '08:00',
): FoodEntry => ({
  id,
  date,
  meal,
  name: id,
  foodId: null,
  grams: 200,
  nutrients: { kcal: 300, protein: 20, carbs: 30, fat: 10, fibre: 4 },
  estimate: null,
  size: null,
  loggedAt: `${date}T${loggedAt}:00.000Z`,
});

const foodEntries = [
  entry('oats', '2027-01-04', 'breakfast'),
  entry('milk', '2027-01-04', 'breakfast', '08:01'),
  entry('rice', '2027-01-04', 'lunch'),
  entry('soup', '2027-01-05', 'dinner'),
];
const log: HealthLog = { ...EMPTY_LOG, foodEntries };
const now = new Date('2027-01-06T09:00:00.000Z');

describe('copying', () => {
  it('copies a meal to another day, in the same order, logged now', () => {
    const copies = copied(
      log,
      { date: '2027-01-04', meal: 'breakfast' },
      { date: '2027-01-06', meal: null },
      now,
    );
    expect(copies.map((c) => [c.name, c.date, c.meal, c.loggedAt])).toEqual([
      ['oats', '2027-01-06', 'breakfast', '2027-01-06T09:00:00.000Z'],
      ['milk', '2027-01-06', 'breakfast', '2027-01-06T09:00:00.001Z'],
    ]);
    expect(copies[0]).not.toHaveProperty('id');
    expect(copies[0]?.nutrients).toEqual(foodEntries[0]?.nutrients);
  });

  it('copies a meal into another meal', () => {
    const copies = copied(
      log,
      { date: '2027-01-04', meal: 'lunch' },
      { date: '2027-01-06', meal: 'dinner' },
      now,
    );
    expect(copies.map((c) => c.meal)).toEqual(['dinner']);
  });

  it('copies a whole day', () => {
    const copies = copied(
      log,
      { date: '2027-01-04', meal: null },
      { date: '2027-01-06', meal: null },
      now,
    );
    expect(copies.map((c) => c.meal)).toEqual(['breakfast', 'breakfast', 'lunch']);
  });

  it('puts each meal in its match on a fasting day', () => {
    const fasting = { start: '2027-01-06', end: '2027-02-04', weighAt: 'after-suhoor' } as const;
    const ramadan = { ...log, settings: { ...DEFAULT_SETTINGS, fasting } };
    const copies = copied(
      ramadan,
      { date: '2027-01-04', meal: null },
      { date: '2027-01-06', meal: null },
      now,
    );
    expect(copies.map((c) => c.meal)).toEqual(['suhoor', 'suhoor', 'iftar']);
  });

  it('offers the last days with food, newest first', () => {
    expect(daysWithFood(foodEntries, '2027-01-06')).toEqual(['2027-01-05', '2027-01-04']);
    expect(daysWithFood(foodEntries, '2027-01-05')).toEqual(['2027-01-04']);
  });
});

describe('the day to ask about', () => {
  it('is yesterday, when it has food and was left open', () => {
    expect(dayToAsk(log, new Date(2027, 0, 6, 9))).toBe('2027-01-05');
    expect(dayToAsk(log, new Date(2027, 0, 8, 9))).toBeUndefined();
    const closed = {
      ...log,
      days: [{ date: '2027-01-05', closed: 'partial' as const, notFasting: false }],
    };
    expect(dayToAsk(closed, new Date(2027, 0, 6, 9))).toBeUndefined();
  });

  it('waits while yesterday is still going, after midnight in a fasting month', () => {
    const fasting = { start: '2027-01-01', end: '2027-01-30', weighAt: 'after-suhoor' } as const;
    const ramadan = { ...log, settings: { ...DEFAULT_SETTINGS, fasting } };
    expect(dayToAsk(ramadan, new Date(2027, 0, 6, 2))).toBeUndefined();
    expect(dayToAsk(ramadan, new Date(2027, 0, 6, 13))).toBe('2027-01-05');
  });
});

it('changes the grams of an entry and its numbers with them', () => {
  const half = regrammed(entry('rice', '2027-01-04', 'lunch'), 100);
  expect(half.grams).toBe(100);
  expect(half.nutrients).toEqual({ kcal: 150, protein: 10, carbs: 15, fat: 5, fibre: 2 });
  expect(half).not.toHaveProperty('id');
});

it('counts days across months', () => {
  expect(dayAfter('2027-01-31', 1)).toBe('2027-02-01');
  expect(dayAfter('2027-03-01', -1)).toBe('2027-02-28');
});
