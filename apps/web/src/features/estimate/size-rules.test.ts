import type { FoodEntry, Meal } from '@lt/shared';
import { expect, it } from 'vitest';
import { FASTING_MEALS, USUAL_MEALS } from '@/shared/health/fasting-rules';
import { mealAt, sizesOf } from './size-rules';

const entry = (date: string, kcal: number, change: Partial<FoodEntry> = {}): FoodEntry => ({
  id: `${date}-${kcal}`,
  date,
  meal: 'lunch',
  name: 'Lunch',
  foodId: null,
  grams: 100,
  // A quarter of the calories from protein, half from carbs, a quarter from fat.
  nutrients: { kcal, protein: kcal / 16, carbs: kcal / 8, fat: kcal / 36, fibre: null },
  estimate: null,
  size: null,
  loggedAt: `${date}T12:00:00.000Z`,
  ...change,
});
const lunches = (kcal: number[]) =>
  kcal.map((k, i) => entry(`2027-01-${String(i + 10).padStart(2, '0')}`, k));

it('uses fixed numbers until there are five meals of the kind', () => {
  const { from, sizes } = sizesOf(lunches([600, 700, 800, 900]), 'lunch');
  expect(from).toBe(0);
  expect(sizes.small.kcal).toBe(450);
  expect(sizes.normal).toEqual({ kcal: 700, protein: 26, carbs: 88, fat: 27, fibre: null });
  expect(sizes.big.kcal).toBe(1000);
});

it('takes the quartiles of your own meals, with their split', () => {
  const { from, sizes } = sizesOf(lunches([400, 900, 500, 700, 600]), 'lunch');
  expect(from).toBe(5);
  expect([sizes.small.kcal, sizes.normal.kcal, sizes.big.kcal]).toEqual([500, 600, 700]);
  expect(sizes.normal).toEqual({ kcal: 600, protein: 38, carbs: 75, fat: 17, fibre: null });
});

it('adds up a meal from all its entries on one day', () => {
  const entries = [
    ...lunches([500, 500, 500, 500, 500]),
    entry('2027-01-10', 400, { id: 'bread' }),
    entry('2027-01-11', 400, { id: 'bread 2' }),
  ];
  const { from, sizes } = sizesOf(entries, 'lunch');
  expect(from).toBe(5);
  expect([sizes.normal.kcal, sizes.big.kcal]).toEqual([500, 900]);
});

it('leaves out other meals and meals saved by size', () => {
  const entries = [
    ...lunches([500, 500, 500, 500, 500]),
    entry('2027-01-20', 2000, { meal: 'dinner' }),
    entry('2027-01-21', 2000, { size: 'big', grams: null }),
  ];
  const { from, sizes } = sizesOf(entries, 'lunch');
  expect(from).toBe(5);
  expect(sizes.big.kcal).toBe(500);
});

it('counts only the latest sixty meals', () => {
  const old = Array.from({ length: 60 }, (_, i) =>
    entry(`2026-0${1 + (i % 9)}-${10 + (i % 18)}`, 300),
  );
  const recent = Array.from({ length: 60 }, (_, i) =>
    entry(`2027-0${1 + Math.floor(i / 20)}-${String(1 + (i % 20)).padStart(2, '0')}`, 800),
  );
  expect(sizesOf([...old, ...recent], 'lunch').sizes.small.kcal).toBe(800);
});

it('guesses the meal from the hour', () => {
  const at = (hour: number, meals: Meal[] = USUAL_MEALS) => mealAt(meals, hour);
  expect([at(8), at(13), at(19), at(23)]).toEqual(['breakfast', 'lunch', 'dinner', 'snacks']);
  expect([at(4, FASTING_MEALS), at(18, FASTING_MEALS), at(22, FASTING_MEALS)]).toEqual([
    'suhoor',
    'iftar',
    'evening',
  ]);
});
