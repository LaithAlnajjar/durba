import { expect, it } from 'vitest';
import { newRound, ROUND } from './which-pattern-rules';

const topics = ['hashing', 'greedy', 'heaps', 'bits', 'intervals'];
const problems = topics.flatMap((topic) =>
  ['a', 'b', 'c'].map((name) => ({ slug: `${topic}-${name}`, topic })),
);

it('offers the right topic among known ones, and no problem twice', () => {
  const known = new Set(topics.slice(0, 4));
  const round = newRound(problems, known);
  expect(round).toHaveLength(ROUND);
  expect(new Set(round.map((q) => q.problem.slug)).size).toBe(ROUND);
  for (const { problem, options } of round) {
    expect(options).toContain(problem.topic);
    expect(new Set(options).size).toBe(4);
    expect(options.every((o) => known.has(o))).toBe(true);
  }
});

it('needs three topics to have something to tell apart', () => {
  expect(newRound(problems, new Set(topics.slice(0, 2)))).toEqual([]);
  expect(newRound(problems, new Set(topics.slice(0, 3)))[0]?.options).toHaveLength(3);
});
