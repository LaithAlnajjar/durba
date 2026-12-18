import type { Estimate, EstimateRequest } from '@lt/shared';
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

const dinnerOut: EstimateRequest = {
  photo: null,
  description: 'Mansaf at a friend’s, one big plate',
  answer: null,
};

const mansaf = {
  name: 'Mansaf',
  parts: [
    { name: 'Rice', grams: 300 },
    { name: 'Lamb', grams: 200 },
    { name: 'Jameed sauce', grams: null },
  ],
  low: 850,
  likely: { kcal: 1150, protein: 60, carbs: 100, fat: 56, fibre: 2 },
  high: 1500,
  question: 'How much of the plate was rice?',
};

const estimate = (body: unknown) => visitor.send('POST', '/health/estimates', body);
const answering = (...answers: unknown[]) => {
  const ask = vi.spyOn(claude, 'ask').mockReset();
  for (const answer of answers) ask.mockResolvedValueOnce(answer);
  return ask;
};

it('says it is not set up without a key', async () => {
  expect(await visitor.json('GET', '/health/estimates/ready')).toEqual({ ready: false });
  const response = await estimate(dinnerOut);
  expect(response.status).toBe(503);
  expect(((await response.json()) as { message: string }).message).toBe('not-set-up');
});

it('refuses an empty request and strangers', async () => {
  expect((await estimate({ photo: null, description: '  ', answer: null })).status).toBe(400);
  expect((await estimate({ description: 'rice' })).status).toBe(400);
  expect((await new Visitor().send('POST', '/health/estimates', dinnerOut)).status).toBe(401);
});

it('gives a low, likely and high number with one question', async () => {
  vi.spyOn(claude, 'ready', 'get').mockReturnValue(true);
  const ask = answering(mansaf);
  expect(await visitor.json('GET', '/health/estimates/ready')).toEqual({ ready: true });

  const found = await visitor.json<Estimate>('POST', '/health/estimates', dinnerOut);
  expect(found).toEqual({ ...mansaf, likely: { ...mansaf.likely } });
  expect(found.low).toBeLessThanOrEqual(found.likely.kcal);
  expect(found.likely.kcal).toBeLessThanOrEqual(found.high);
  const [, sent] = ask.mock.calls[0] ?? [];
  expect(sent?.text).toContain('Mansaf at a friend’s');
  expect(sent?.photo).toBeNull();
});

it('asks no second question once one was answered', async () => {
  const ask = answering({ ...mansaf, question: 'Was the lamb fatty?' });
  const found = await visitor.json<Estimate>('POST', '/health/estimates', {
    ...dinnerOut,
    answer: { question: mansaf.question, answer: 'About half' },
  });
  expect(found.question).toBeNull();
  expect(ask.mock.calls[0]?.[1].text).toContain('My answer: About half');
});

it('asks again when the answer does not add up, then gives up', async () => {
  const outOfOrder = { ...mansaf, low: 1300 };
  const wrongMacros = { ...mansaf, likely: { ...mansaf.likely, fat: 150 } };
  answering(outOfOrder, mansaf);
  expect((await estimate(dinnerOut)).status).toBe(200);

  const ask = answering(outOfOrder, wrongMacros);
  expect((await estimate(dinnerOut)).status).toBe(502);
  expect(ask).toHaveBeenCalledTimes(2);
});

it('tidies the answer to fit a food entry', async () => {
  answering({
    ...mansaf,
    name: '  ',
    parts: [
      { name: ' Rice ', grams: 312.4 },
      { name: '', grams: 10 },
      { name: 'Tea', grams: 0 },
    ],
    likely: { kcal: 1150.4, protein: 60.04, carbs: 100.06, fat: 56.01, fibre: null },
    question: '  ',
  });
  const found = await visitor.json<Estimate>('POST', '/health/estimates', dinnerOut);
  expect(found.name).toBe('Meal');
  expect(found.parts).toEqual([
    { name: 'Rice', grams: 312 },
    { name: 'Tea', grams: null },
  ]);
  expect(found.likely).toEqual({ kcal: 1150, protein: 60, carbs: 100.1, fat: 56, fibre: null });
  expect(found.question).toBeNull();
});
