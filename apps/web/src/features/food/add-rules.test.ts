import {
  DEFAULT_SETTINGS,
  EMPTY_LOG,
  type Food,
  type FoodEntry,
  type FoundFood,
  type HealthLog,
} from '@lt/shared';
import { describe, expect, it } from 'vitest';
import {
  addTo,
  byBarcode,
  entryOf,
  foodOf,
  handFood,
  mealAt,
  newFound,
  quickFoods,
  searchOwn,
  usualGrams,
} from './add-rules';

const food = (id: string, name: string, change: Partial<Food> = {}): Food => ({
  id,
  name,
  brand: '',
  barcode: null,
  source: 'own',
  sourceId: null,
  per100g: { kcal: 200, protein: 10, carbs: 20, fat: 5, fibre: null },
  servings: [],
  recipe: null,
  hidden: false,
  ...change,
});

const eaten = (foodId: string, date: string, meal: FoodEntry['meal'], grams = 100): FoodEntry => ({
  id: `${foodId}-${date}-${meal}-${grams}`,
  date,
  meal,
  name: foodId,
  foodId,
  grams,
  nutrients: { kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: null },
  estimate: null,
  size: null,
  loggedAt: `${date}T08:00:00.000Z`,
});

const oats = food('oats', 'Oats');
const eggs = food('eggs', 'Eggs');
const rice = food('rice', 'Rice, cooked');
const old = food('old', 'Old bread', { hidden: true });
const foods = [eggs, old, oats, rice];

describe('quick foods', () => {
  const foodEntries = [
    eaten('oats', '2027-01-01', 'breakfast'),
    eaten('eggs', '2027-01-02', 'breakfast'),
    eaten('oats', '2027-01-03', 'breakfast', 60),
    eaten('rice', '2027-01-03', 'lunch'),
    eaten('old', '2027-01-04', 'breakfast'),
    eaten('old', '2027-01-04', 'breakfast'),
  ];

  it('puts the ones you have most at this meal first, then the last ones', () => {
    expect(quickFoods({ foods, foodEntries }, 'breakfast', '2027-01-05')).toEqual({
      frequent: [oats],
      recent: [rice, eggs],
    });
  });

  it('only counts what you had in the last two months as frequent', () => {
    const quick = quickFoods({ foods, foodEntries }, 'breakfast', '2027-04-01');
    expect(quick.frequent).toEqual([]);
    expect(quick.recent).toEqual([oats, rice, eggs]);
  });

  it('remembers the grams you had last time', () => {
    expect(usualGrams(oats, foodEntries)).toBe(60);
    expect(usualGrams(food('x', 'X', { servings: [{ name: '1 slice', grams: 30 }] }), [])).toBe(30);
    expect(usualGrams(food('x', 'X'), [])).toBe(100);
  });
});

describe('search', () => {
  it('finds your foods by every word, the ones that start with it first', () => {
    const labneh = food('l', 'Labneh', { brand: 'Al Raii' });
    const all = [food('c', 'Cheese labneh'), labneh, old];
    expect(searchOwn(all, 'labneh').map((f) => f.id)).toEqual(['l', 'c']);
    expect(searchOwn(all, 'raii lab')).toEqual([labneh]);
    expect(searchOwn(all, 'bread')).toEqual([]);
    expect(searchOwn(all, '  ')).toEqual([]);
  });

  const found: FoundFood = {
    source: 'off',
    sourceId: '3800221975241',
    name: 'Labneh',
    brand: 'Al Raii',
    barcode: '3800221975241',
    per100g: { kcal: 197, protein: 5, carbs: 3.8, fat: 18, fibre: null },
    servings: [],
  };

  it('leaves out what was copied into your foods already', () => {
    const copied = food('l', 'Labneh', { source: 'off', sourceId: found.sourceId });
    const scanned = food('s', 'Labneh', { source: 'label', barcode: found.barcode });
    expect(newFound([found], [rice])).toEqual([found]);
    expect(newFound([found], [copied])).toEqual([]);
    expect(newFound([found], [scanned])).toEqual([]);
  });

  it('copies a found food into yours with where it came from', () => {
    expect(foodOf(found)).toEqual({
      name: 'Labneh',
      brand: 'Al Raii',
      barcode: '3800221975241',
      source: 'off',
      sourceId: '3800221975241',
      per100g: found.per100g,
      servings: [],
      recipe: null,
      hidden: false,
    });
  });

  it('finds a barcode among your foods', () => {
    const scanned = food('s', 'Labneh', { barcode: '3800221975241' });
    expect(byBarcode([rice, scanned], '3800221975241')).toBe(scanned);
    expect(byBarcode([rice], '3800221975241')).toBeUndefined();
  });
});

it('logs a food with its own numbers', () => {
  const entry = entryOf(oats, { date: '2027-01-05', meal: 'breakfast', grams: 50 }, new Date(0));
  expect(entry).toEqual({
    date: '2027-01-05',
    meal: 'breakfast',
    name: 'Oats',
    foodId: 'oats',
    grams: 50,
    nutrients: { kcal: 100, protein: 5, carbs: 10, fat: 2.5, fibre: null },
    estimate: null,
    size: null,
    loggedAt: '1970-01-01T00:00:00.000Z',
  });
});

it('saves a food typed by hand for 100 g or for a serving', () => {
  const numbers = { kcal: 150, protein: 6, carbs: 18, fat: 6, fibre: null };
  const base = { name: ' Ka’ak ', brand: '', barcode: null, numbers };
  expect(handFood({ ...base, serving: null })).toMatchObject({
    name: 'Ka’ak',
    source: 'own',
    per100g: numbers,
    servings: [],
  });
  expect(handFood({ ...base, serving: { name: '1 ring', grams: 50 } })).toMatchObject({
    per100g: { kcal: 300, protein: 12, carbs: 36, fat: 12, fibre: null },
    servings: [{ name: '1 ring', grams: 50 }],
  });
});

describe('where Add food opens', () => {
  const at = (hour: number) => new Date(2027, 0, 5, hour);
  const nothing = { date: null, meal: null };

  it('uses the day and meal in the address', () => {
    expect(addTo(EMPTY_LOG, at(8), { date: '2027-01-02', meal: 'dinner' })).toEqual({
      date: '2027-01-02',
      meal: 'dinner',
    });
  });

  it('else takes the meal of the time of day', () => {
    expect(addTo(EMPTY_LOG, at(8), nothing)).toEqual({ date: '2027-01-05', meal: 'breakfast' });
    expect(addTo(EMPTY_LOG, at(13), nothing).meal).toBe('lunch');
    expect(addTo(EMPTY_LOG, at(19), nothing).meal).toBe('dinner');
    expect(addTo(EMPTY_LOG, at(23), nothing).meal).toBe('snacks');
    // A meal that day doesn't have.
    expect(addTo(EMPTY_LOG, at(13), { date: null, meal: 'iftar' }).meal).toBe('lunch');
  });

  it('counts after midnight towards the evening before while fasting', () => {
    const fasting = { start: '2027-01-01', end: '2027-01-30', weighAt: 'after-suhoor' } as const;
    const log: HealthLog = { ...EMPTY_LOG, settings: { ...DEFAULT_SETTINGS, fasting } };
    expect(addTo(log, at(1), nothing)).toEqual({ date: '2027-01-04', meal: 'evening' });
    expect(addTo(log, at(19), nothing)).toEqual({ date: '2027-01-05', meal: 'iftar' });
  });

  it('knows the fasting meals by the hour', () => {
    const meals = ['suhoor', 'iftar', 'evening'] as const;
    expect([4, 18, 22].map((h) => mealAt(h, [...meals]))).toEqual([...meals]);
  });
});
