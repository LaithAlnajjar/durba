import { randomUUID } from 'node:crypto';
import type { FoodInput, HealthLog, ReadLabel } from '@lt/shared';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { getApp, signedIn, useApi, Visitor } from '../../../test/api';
import { ClaudeService } from './claude.service';

// The real service, without a key, so nothing here ever reaches Claude.
delete process.env.ANTHROPIC_API_KEY;
useApi();

let claude: ClaudeService;
let visitor: Visitor;
beforeAll(async () => {
  claude = getApp().get(ClaudeService);
  visitor = await signedIn();
});
afterEach(() => vi.restoreAllMocks());

const photo = { photo: 'aGVsbG8=' };

/** A labneh label with a per 100 g column. */
const labneh = {
  readable: true,
  name: 'Labneh',
  brand: 'Al Safi',
  basis: '100g',
  servingGrams: 30,
  energy: 160,
  energyUnit: 'kcal',
  protein: 6,
  carbs: 4,
  fat: 13.5,
  fibre: null,
  servings: [
    { name: '2 tablespoons', grams: 30 },
    { name: 'Whole tub', grams: 400 },
  ],
};

const read = (body: unknown) => visitor.send('POST', '/health/labels', body);
const answering = (...answers: unknown[]) => {
  const ask = vi.spyOn(claude, 'ask').mockReset();
  for (const answer of answers) ask.mockResolvedValueOnce(answer);
  return ask;
};

it('says it is not set up without a key', async () => {
  expect(await visitor.json('GET', '/health/labels/ready')).toEqual({ ready: false });
  const response = await read(photo);
  expect(response.status).toBe(503);
  expect(((await response.json()) as { message: string }).message).toBe('not-set-up');
});

it('refuses a request without a photo, and strangers', async () => {
  expect((await read({})).status).toBe(400);
  expect((await read({ photo: '' })).status).toBe(400);
  expect((await new Visitor().send('POST', '/health/labels', photo)).status).toBe(401);
});

it('reads a label per 100 g, and the photo is sent once', async () => {
  vi.spyOn(claude, 'ready', 'get').mockReturnValue(true);
  expect(await visitor.json('GET', '/health/labels/ready')).toEqual({ ready: true });
  const ask = answering(labneh);
  const label = await visitor.json<ReadLabel>('POST', '/health/labels', photo);
  expect(label).toEqual({
    name: 'Labneh',
    brand: 'Al Safi',
    per100g: { kcal: 160, protein: 6, carbs: 4, fat: 13.5, fibre: null },
    servings: labneh.servings,
  });
  expect(ask).toHaveBeenCalledTimes(1);
  expect(ask.mock.calls[0]?.[1].photo).toBe(photo.photo);
});

it('turns a label per serving, in kJ, into kcal per 100 g', async () => {
  // A 40 g bar: 840 kJ (about 200 kcal), 8 g protein, 24 g carbs, 8 g fat, 1.2 g fibre.
  answering({
    ...labneh,
    name: 'Date bar',
    brand: '',
    basis: 'serving',
    servingGrams: 40,
    energy: 840,
    energyUnit: 'kJ',
    protein: 8,
    carbs: 24,
    fat: 8,
    fibre: 1.2,
    servings: [{ name: '1 bar', grams: 40 }],
  });
  const label = await visitor.json<ReadLabel>('POST', '/health/labels', photo);
  expect(label.per100g).toEqual({ kcal: 502, protein: 20, carbs: 60, fat: 20, fibre: 3 });
  expect(label.servings).toEqual([{ name: '1 bar', grams: 40 }]);
});

it('says when there is no label in the photo', async () => {
  answering({ ...labneh, readable: false });
  const response = await read(photo);
  expect(response.status).toBe(422);
  expect(((await response.json()) as { message: string }).message).toBe('no-label');
});

it('asks again when a reading does not add up, then gives up', async () => {
  const tooMuch = { ...labneh, protein: 60, carbs: 40, fat: 20 };
  const wrongKcal = { ...labneh, energy: 600 };
  const noServing = { ...labneh, basis: 'serving', servingGrams: null };
  answering(tooMuch, labneh);
  expect((await read(photo)).status).toBe(200);

  const ask = answering(wrongKcal, noServing);
  expect((await read(photo)).status).toBe(502);
  expect(ask).toHaveBeenCalledTimes(2);
});

it('tidies names and servings', async () => {
  answering({
    ...labneh,
    name: '  ',
    brand: ' Al Safi ',
    servings: [
      { name: ' 1 tub ', grams: 400.04 },
      { name: '', grams: 30 },
      { name: 'Spoon', grams: 0 },
    ],
  });
  const label = await visitor.json<ReadLabel>('POST', '/health/labels', photo);
  expect(label.name).toBe('Food');
  expect(label.brand).toBe('Al Safi');
  expect(label.servings).toEqual([{ name: '1 tub', grams: 400 }]);
});

it('keeps what was read as your food under its barcode', async () => {
  answering(labneh);
  const label = await visitor.json<ReadLabel>('POST', '/health/labels', photo);
  const food: FoodInput = {
    ...label,
    barcode: '6251234567890',
    source: 'label',
    sourceId: null,
    recipe: null,
    hidden: false,
  };
  const id = randomUUID();
  expect((await visitor.send('PUT', `/health/foods/${id}`, food)).status).toBe(204);
  const { foods } = await visitor.json<HealthLog>('GET', '/health/log');
  expect(foods).toContainEqual({ ...food, id });
});
