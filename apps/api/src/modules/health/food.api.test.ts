import { randomUUID } from 'node:crypto';
import {
  type CheckInInput,
  DEFAULT_SETTINGS,
  type FoodEntryInput,
  type FoodInput,
  type HealthLog,
  type HealthRunInput,
  type HealthSettings,
  type PhaseInput,
} from '@lt/shared';
import { expect, it } from 'vitest';
import { signedIn, useApi, type Visitor } from '../../../test/api';

useApi();

const logOf = (visitor: Visitor) => visitor.json<HealthLog>('GET', '/health/log');

async function save(visitor: Visitor, path: string, body: unknown): Promise<number> {
  return (await visitor.send('PUT', `/health/${path}`, body)).status;
}

const rice: FoodInput = {
  name: 'Rice, cooked',
  brand: '',
  barcode: null,
  source: 'usda',
  sourceId: '168878',
  per100g: { kcal: 130, protein: 2.7, carbs: 28, fat: 0.3, fibre: 0.4 },
  servings: [{ name: '1 cup', grams: 158 }],
  recipe: null,
  hidden: false,
};

const lunch = (foodId: string, change: Partial<FoodEntryInput> = {}): FoodEntryInput => ({
  date: '2027-01-02',
  meal: 'lunch',
  name: 'Rice, cooked',
  foodId,
  grams: 200,
  nutrients: { kcal: 260, protein: 5.4, carbs: 56, fat: 0.6, fibre: 0.8 },
  estimate: null,
  size: null,
  loggedAt: '2027-01-02T12:30:00.000Z',
  ...change,
});

const dinnerOut: FoodEntryInput = {
  ...lunch(randomUUID()),
  meal: 'dinner',
  name: 'Mansaf at a friend’s',
  foodId: null,
  grams: null,
  nutrients: { kcal: 1100, protein: 55, carbs: 90, fat: 55, fibre: null },
  estimate: {
    low: 850,
    high: 1400,
    parts: [
      { name: 'Rice', grams: 300 },
      { name: 'Lamb', grams: 200 },
    ],
    description: 'A big plate',
  },
  loggedAt: '2027-01-02T20:00:00.000Z',
};

const cut: PhaseInput = {
  goal: 'lose',
  start: '2027-01-01',
  end: null,
  targetKg: 80,
  ratePerWeek: -0.5,
  proteinPerKg: 2,
  note: '',
};

const settings: HealthSettings = {
  body: { sex: 'male', birthYear: 2004, heightCm: 180, activity: 1.375 },
  kcal: 2300,
  protein: null,
  checkInDay: 5,
  fasting: { start: '2027-02-08', end: '2027-03-09', weighAt: 'after-suhoor' },
  city: { name: 'Amman', lat: 31.95, lon: 35.93, utcOffset: 180 },
  restSeconds: null,
};

const checkIn: CheckInInput = {
  suggested: 2250,
  reason: 'You lost less than planned, so it comes down 50 kcal.',
  maintenance: 2750,
  decision: 'accepted',
  kcal: 2250,
  unusual: false,
  note: '',
};

const run: HealthRunInput = {
  startedAt: '2027-01-03T07:00:00.000Z',
  km: 5.2,
  seconds: 1710,
  feel: 3,
  note: '',
};

/** Saves one of everything. The ids can be passed in, as someone else could who knows them. */
async function eat(
  visitor: Visitor,
  name: string,
  ids = { food: randomUUID(), entry: randomUUID(), phase: randomUUID(), run: randomUUID() },
) {
  const entry = lunch(ids.food, { name });
  expect(await save(visitor, `foods/${ids.food}`, { ...rice, name })).toBe(204);
  expect(await save(visitor, `food-entries/${ids.entry}`, entry)).toBe(204);
  expect(await save(visitor, 'days/2027-01-02', { closed: 'complete', notFasting: false })).toBe(
    204,
  );
  expect(await save(visitor, `phases/${ids.phase}`, { ...cut, note: name })).toBe(204);
  expect(await save(visitor, 'settings', settings)).toBe(204);
  expect(await save(visitor, 'check-ins/2027-01-08', { ...checkIn, note: name })).toBe(204);
  expect(await save(visitor, `runs/${ids.run}`, { ...run, note: name })).toBe(204);
  expect(await save(visitor, 'waists/2027-01-02', { cm: 88.5 })).toBe(204);
  return { ids, entry };
}

it('starts empty, with the default settings', async () => {
  const log = await logOf(await signedIn());
  expect(log).toMatchObject({
    foods: [],
    foodEntries: [],
    days: [],
    phases: [],
    settings: DEFAULT_SETTINGS,
    checkIns: [],
    runs: [],
    waists: [],
  });
});

it('saves food, goals, check-ins, runs and waists, and returns them unchanged', async () => {
  const visitor = await signedIn();
  const { ids, entry } = await eat(visitor, 'mine');
  const out = randomUUID();
  expect(await save(visitor, `food-entries/${out}`, dinnerOut)).toBe(204);
  expect(await logOf(visitor)).toMatchObject({
    foods: [{ id: ids.food, ...rice, name: 'mine' }],
    foodEntries: [
      { id: ids.entry, ...entry },
      { id: out, ...dinnerOut },
    ],
    days: [{ date: '2027-01-02', closed: 'complete', notFasting: false }],
    phases: [{ id: ids.phase, ...cut, note: 'mine' }],
    settings,
    checkIns: [{ date: '2027-01-08', ...checkIn, note: 'mine' }],
    runs: [{ id: ids.run, ...run, note: 'mine' }],
    waists: [{ date: '2027-01-02', cm: 88.5 }],
  });
});

it('keeps a recipe with its ingredients', async () => {
  const visitor = await signedIn();
  const [riceId, pot] = [randomUUID(), randomUUID()];
  const recipe: FoodInput = {
    ...rice,
    name: 'Maqluba',
    source: 'recipe',
    sourceId: null,
    recipe: { ingredients: [{ foodId: riceId, grams: 500 }], cookedGrams: 1450 },
  };
  expect(await save(visitor, `foods/${pot}`, recipe)).toBe(204);
  expect((await logOf(visitor)).foods).toEqual([{ id: pot, ...recipe }]);
});

it('saves the same thing once, however often it is sent', async () => {
  const visitor = await signedIn();
  const { ids, entry } = await eat(visitor, 'mine');
  const before = await logOf(visitor);
  await Promise.all(
    Array.from({ length: 5 }, () => save(visitor, `food-entries/${ids.entry}`, entry)),
  );
  await eat(visitor, 'mine', ids);
  expect(await logOf(visitor)).toEqual(before);
});

it('changes and removes what you saved', async () => {
  const visitor = await signedIn();
  const { ids, entry } = await eat(visitor, 'mine');
  await save(visitor, `foods/${ids.food}`, { ...rice, hidden: true });
  await save(visitor, `food-entries/${ids.entry}`, { ...entry, grams: 150 });
  await save(visitor, 'days/2027-01-02', { closed: null, notFasting: true });
  await save(visitor, 'settings', DEFAULT_SETTINGS);
  expect(await logOf(visitor)).toMatchObject({
    foods: [{ hidden: true }],
    foodEntries: [{ grams: 150 }],
    days: [{ closed: null, notFasting: true }],
    settings: DEFAULT_SETTINGS,
  });

  await visitor.send('DELETE', `/health/food-entries/${ids.entry}`);
  await visitor.send('DELETE', `/health/phases/${ids.phase}`);
  await visitor.send('DELETE', '/health/check-ins/2027-01-08');
  await visitor.send('DELETE', `/health/runs/${ids.run}`);
  await visitor.send('DELETE', '/health/waists/2027-01-02');
  expect(await logOf(visitor)).toMatchObject({
    foodEntries: [],
    phases: [],
    checkIns: [],
    runs: [],
    waists: [],
  });
});

it('lists entries by day and time, phases by start and runs newest first', async () => {
  const visitor = await signedIn();
  const food = randomUUID();
  await save(visitor, `food-entries/${randomUUID()}`, lunch(food, { name: 'late' }));
  await save(
    visitor,
    `food-entries/${randomUUID()}`,
    lunch(food, { name: 'early', loggedAt: '2027-01-02T08:00:00.000Z' }),
  );
  await save(
    visitor,
    `food-entries/${randomUUID()}`,
    lunch(food, { name: 'before', date: '2027-01-01' }),
  );
  await save(visitor, `phases/${randomUUID()}`, { ...cut, start: '2027-03-01', note: 'second' });
  await save(visitor, `phases/${randomUUID()}`, { ...cut, note: 'first' });
  await save(visitor, `runs/${randomUUID()}`, { ...run, note: 'first' });
  await save(visitor, `runs/${randomUUID()}`, {
    ...run,
    startedAt: '2027-01-10T07:00:00.000Z',
    note: 'second',
  });
  const log = await logOf(visitor);
  expect(log.foodEntries.map((e) => e.name)).toEqual(['before', 'early', 'late']);
  expect(log.phases.map((p) => p.note)).toEqual(['first', 'second']);
  expect(log.runs.map((r) => r.note)).toEqual(['second', 'first']);
});

it('never shows or changes what belongs to someone else', async () => {
  const [owner, other] = [await signedIn(), await signedIn()];
  const { ids } = await eat(owner, 'mine');
  const before = await logOf(owner);

  await eat(other, 'theirs', ids);
  await save(other, 'days/2027-01-02', { closed: 'partial', notFasting: true });
  await other.send('DELETE', `/health/food-entries/${ids.entry}`);
  await other.send('DELETE', `/health/phases/${ids.phase}`);
  await other.send('DELETE', '/health/check-ins/2027-01-08');
  await other.send('DELETE', `/health/runs/${ids.run}`);
  await other.send('DELETE', '/health/waists/2027-01-02');
  expect(await logOf(owner)).toEqual(before);
  expect(await logOf(other)).toMatchObject({
    foods: [{ name: 'theirs' }],
    foodEntries: [],
    days: [{ closed: 'partial' }],
    phases: [],
    checkIns: [],
    runs: [],
    waists: [],
  });
});

it('refuses what it could not read back', async () => {
  const visitor = await signedIn();
  const { ids, entry } = await eat(visitor, 'mine');
  const before = await logOf(visitor);
  const refused: [string, unknown][] = [
    [`foods/${ids.food}`, { ...rice, barcode: 'abc' }],
    [`foods/${ids.food}`, { ...rice, per100g: { ...rice.per100g, kcal: -1 } }],
    [`foods/${ids.food}`, { ...rice, recipe: { ingredients: [], cookedGrams: 100 } }],
    [`food-entries/${ids.entry}`, { ...entry, meal: 'brunch' }],
    [`food-entries/${ids.entry}`, { ...dinnerOut, estimate: { ...dinnerOut.estimate, low: 2000 } }],
    ['food-entries/not-an-id', entry],
    ['days/2027-01-32', { closed: 'complete', notFasting: false }],
    ['days/2027-01-03', { closed: 'done', notFasting: false }],
    [`phases/${ids.phase}`, { ...cut, end: '2026-12-01' }],
    [`phases/${ids.phase}`, { ...cut, goal: 'bulk' }],
    ['settings', { ...settings, checkInDay: 7 }],
    [
      'settings',
      { ...settings, fasting: { start: '2027-03-09', end: '2027-02-08', weighAt: 'after-suhoor' } },
    ],
    ['check-ins/2027-01-08', { ...checkIn, decision: 'maybe' }],
    [`runs/${ids.run}`, { ...run, feel: 6 }],
    ['waists/2027-01-02', { cm: 88.55 }],
  ];
  for (const [to, body] of refused) {
    expect(await save(visitor, to, body), JSON.stringify([to, body])).toBe(400);
  }
  expect(await logOf(visitor)).toEqual(before);
});

it('takes a body the size of a phone photo only where a photo is sent', async () => {
  const visitor = await signedIn();
  const photo = 'a'.repeat(3_000_000);
  // Too big would be 413. Without a key, it is read and then said not to be set up.
  const estimate = await visitor.send('POST', '/health/estimates', {
    photo,
    description: '',
    answer: null,
  });
  expect(estimate.status).not.toBe(413);
  expect(await save(visitor, 'settings', { ...settings, photo })).toBe(413);
});
