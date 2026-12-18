import type { FoodEntry, Nutrients } from '@lt/shared';
import { expect, it } from 'vitest';
import { addNutrients, dayTotal, nutrientsOf, recipePer100g } from './food-rules';

const rice: Nutrients = { kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, fibre: 0.4 };
const lamb: Nutrients = { kcal: 250, protein: 25, carbs: 0, fat: 17, fibre: null };

it('scales a food by its weight', () => {
  expect(nutrientsOf(rice, 250)).toEqual({
    kcal: 325,
    protein: 6.8,
    carbs: 70,
    fat: 0.8,
    fibre: 1,
  });
  expect(nutrientsOf(lamb, 150).fibre).toBeNull();
});

it('adds up, and only knows the fibre something said', () => {
  expect(addNutrients([rice, lamb])).toEqual({
    kcal: 380,
    protein: 27.7,
    carbs: 28,
    fat: 17.3,
    fibre: 0.4,
  });
  expect(addNutrients([lamb, lamb]).fibre).toBeNull();
  expect(addNutrients([]).kcal).toBe(0);
});

it('adds up one day only', () => {
  const entry = (date: string, kcal: number) =>
    ({ date, nutrients: { ...rice, kcal } }) as FoodEntry;
  const entries = [entry('2027-01-01', 500), entry('2027-01-02', 300), entry('2027-01-02', 450)];
  expect(dayTotal(entries, '2027-01-02').kcal).toBe(750);
});

it('spreads a pot over its cooked weight', () => {
  // 500 g of raw rice (360 kcal per 100 g) and 1 kg of lamb, 2.5 kg once cooked.
  const raw: Nutrients = { kcal: 360, protein: 7, carbs: 80, fat: 0.6, fibre: 1.3 };
  const pot = recipePer100g(
    [
      { per100g: raw, grams: 500 },
      { per100g: lamb, grams: 1000 },
    ],
    2500,
  );
  expect(pot.kcal).toBe(172); // (1800 + 2500) / 25
  expect(pot.protein).toBe(11.4); // (35 + 250) / 25
  // A 300 g portion is three times that.
  expect(nutrientsOf(pot, 300).kcal).toBe(516);
});
