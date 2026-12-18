import type { Food } from '@lt/shared';
import { describe, expect, it } from 'vitest';
import {
  findFoods,
  gramsOf,
  handFood,
  numberOf,
  PORTION,
  portionOf,
  potNumbers,
  recipeFood,
  recipesOf,
} from './recipe-rules';

const food = (
  id: string,
  name: string,
  per100g: Food['per100g'],
  more: Partial<Food> = {},
): Food => ({
  id,
  name,
  brand: '',
  barcode: null,
  source: 'own',
  sourceId: null,
  per100g,
  servings: [],
  recipe: null,
  hidden: false,
  ...more,
});

const lentils = food('lentils', 'Red lentils', {
  kcal: 350,
  protein: 24,
  carbs: 60,
  fat: 1.5,
  fibre: 11,
});
const oil = food('oil', 'Olive oil', { kcal: 884, protein: 0, carbs: 0, fat: 100, fibre: null });
const onion = food('onion', 'Onion', { kcal: 40, protein: 1.1, carbs: 9.3, fat: 0.1, fibre: 1.7 });
const foods = [lentils, oil, onion];

const soup = [
  { foodId: 'lentils', grams: 250 },
  { foodId: 'oil', grams: 30 },
  { foodId: 'onion', grams: 200 },
];

describe('potNumbers', () => {
  it('adds up what went in before the pot is weighed', () => {
    expect(potNumbers(soup, foods, undefined, PORTION)).toEqual({
      raw: 480,
      total: { kcal: 1220, protein: 62.2, carbs: 168.6, fat: 34, fibre: 30.9 },
    });
  });

  it('spreads it over the cooked pot, per 100 g and per portion', () => {
    // 1220 kcal in a 1500 g pot is 81 kcal per 100 g; water that boiled off changes nothing else.
    const numbers = potNumbers(soup, foods, 1500, 300);
    expect(numbers.per100g).toEqual({ kcal: 81, protein: 4.1, carbs: 11.2, fat: 2.3, fibre: 2.1 });
    expect(numbers.portion).toEqual({
      kcal: 243,
      protein: 12.3,
      carbs: 33.6,
      fat: 6.9,
      fibre: 6.3,
    });
  });

  it('gives a denser 100 g when the same pot cooks down further', () => {
    const thick = potNumbers(soup, foods, 1000, 300);
    expect(thick.per100g?.kcal).toBe(122);
  });

  it('leaves out a food that is no longer there', () => {
    const numbers = potNumbers([...soup, { foodId: 'gone', grams: 500 }], foods, 1500, 300);
    expect(numbers.raw).toBe(480);
    expect(numbers.per100g?.kcal).toBe(81);
  });

  it('has nothing per 100 g with no ingredients', () => {
    expect(potNumbers([], foods, 1500, 300).per100g).toBeUndefined();
  });
});

describe('recipeFood', () => {
  it('is a food with its recipe, its portion and its numbers per 100 g', () => {
    const value = recipeFood(
      {
        name: ' Lentil soup ',
        ingredients: soup,
        cookedGrams: 1500,
        portionGrams: 350,
        hidden: false,
      },
      foods,
    );
    expect(value).toEqual({
      name: 'Lentil soup',
      brand: '',
      barcode: null,
      source: 'recipe',
      sourceId: null,
      per100g: { kcal: 81, protein: 4.1, carbs: 11.2, fat: 2.3, fibre: 2.1 },
      servings: [{ name: '1 portion', grams: 350 }],
      recipe: { ingredients: soup, cookedGrams: 1500 },
      hidden: false,
    });
    expect(portionOf(value)).toBe(350);
  });
});

describe('portionOf', () => {
  it('is the usual portion when none was saved', () => {
    expect(portionOf({ servings: [{ name: '1 cup', grams: 200 }] })).toBe(PORTION);
  });
});

describe('recipesOf', () => {
  it('lists recipes by name, hidden ones apart', () => {
    const recipe = { ingredients: soup, cookedGrams: 1500 };
    const all = [
      onion,
      food('b', 'Mujaddara', lentils.per100g, { recipe }),
      food('a', 'Freekeh', lentils.per100g, { recipe }),
      food('c', 'Old stew', lentils.per100g, { recipe, hidden: true }),
    ];
    const { shown, hidden } = recipesOf(all);
    expect(shown.map((f) => f.name)).toEqual(['Freekeh', 'Mujaddara']);
    expect(hidden.map((f) => f.name)).toEqual(['Old stew']);
  });
});

describe('findFoods', () => {
  it('finds every word, names that start with it first', () => {
    const all = [
      ...foods,
      food('x', 'Green lentils', lentils.per100g),
      food('y', 'Onion powder', onion.per100g),
    ];
    expect(findFoods(all, 'lent').map((f) => f.id)).toEqual(['x', 'lentils']);
    expect(findFoods(all, 'ONION pow').map((f) => f.id)).toEqual(['y']);
    expect(findFoods(all, '  ')).toEqual([]);
  });

  it('leaves out hidden foods and the recipe itself', () => {
    const all = [
      food('s', 'Soup', onion.per100g),
      food('h', 'Soup base', onion.per100g, { hidden: true }),
    ];
    expect(findFoods(all, 'soup', 's')).toEqual([]);
  });

  it('matches the brand too', () => {
    const all = [food('l', 'Labneh', onion.per100g, { brand: 'Al Safi' })];
    expect(findFoods(all, 'safi').map((f) => f.id)).toEqual(['l']);
  });
});

describe('numbers typed in', () => {
  it('reads a comma as a decimal point and refuses what is out of range', () => {
    expect(numberOf('2,5', 10)).toBe(2.5);
    expect(numberOf('0', 10)).toBe(0);
    expect(numberOf('', 10)).toBeUndefined();
    expect(numberOf('11', 10)).toBeUndefined();
    expect(numberOf('-1', 10)).toBeUndefined();
    expect(numberOf('abc', 10)).toBeUndefined();
    expect(gramsOf('0', 10)).toBeUndefined();
    expect(gramsOf('250', 1000)).toBe(250);
  });
});

describe('handFood', () => {
  const typed = { name: ' Tahini ', kcal: '595', protein: '17', carbs: '', fat: '53,8', fibre: '' };

  it('needs a name, kcal and protein; the rest is optional', () => {
    expect(handFood(typed)).toEqual({
      name: 'Tahini',
      brand: '',
      barcode: null,
      source: 'own',
      sourceId: null,
      per100g: { kcal: 595, protein: 17, carbs: 0, fat: 53.8, fibre: null },
      servings: [],
      recipe: null,
      hidden: false,
    });
    expect(handFood({ ...typed, name: ' ' })).toBeUndefined();
    expect(handFood({ ...typed, protein: '' })).toBeUndefined();
  });

  it('refuses what 100 g cannot hold', () => {
    expect(handFood({ ...typed, kcal: '5950' })).toBeUndefined();
    expect(handFood({ ...typed, carbs: '120' })).toBeUndefined();
  });
});
