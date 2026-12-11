import { expect, it } from 'vitest';
import { finishNext, postponeNext, startRun } from './random-rules';

it('starts with every problem once, in another order', () => {
  const slugs = ['a', 'b', 'c', 'd'];
  let i = 0;
  const run = startRun(slugs, () => [0.4, 0.1, 0.9, 0.2][i++] ?? 0);
  expect(run).toEqual({ remaining: ['b', 'd', 'a', 'c'], total: 4 });
});

it('moves on, or leaves a problem for the end', () => {
  const run = { remaining: ['a', 'b', 'c'], total: 5 };
  expect(finishNext(run)).toEqual({ remaining: ['b', 'c'], total: 5 });
  expect(postponeNext(run)).toEqual({ remaining: ['b', 'c', 'a'], total: 5 });
  expect(finishNext({ remaining: ['a'], total: 1 }).remaining).toEqual([]);
});
