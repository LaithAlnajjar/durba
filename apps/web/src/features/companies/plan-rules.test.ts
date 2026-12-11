import type { AttemptResult } from '@lt/shared';
import { describe, expect, it } from 'vitest';
import type { PlacedProblem } from '@/shared/problems/practice-list';
import { askedTopics, planFor } from './plan-rules';

const problem = (slug: string, topic: string, core = false): PlacedProblem => ({
  slug,
  topic,
  title: slug,
  difficulty: 'Medium',
  onLeetcode: true,
  lists: core ? ['durbaCore'] : [],
});

const problems = [
  problem('two-sum', 'hashing'),
  problem('group-anagrams', 'hashing', true),
  problem('contains-duplicate', 'hashing', true),
  problem('longest-consecutive', 'hashing', true),
  problem('islands', 'graphs'),
  problem('rotting-oranges', 'graphs', true),
  problem('unrelated', 'tries', true),
];
const asked = [
  { slug: 'islands', score: 2 },
  { slug: 'two-sum', score: 1 },
  { slug: 'not-in-our-bank', score: 1 },
];
const result = (status: AttemptResult, at: string) => ({
  status,
  attempts: [{ id: at, result: status, confidence: 3, at }],
});
const today = 20_800;
const longAgo = '2026-01-05T10:00:00Z';
const justNow = new Date(today * 86_400_000).toISOString();

const plan = (tried: Parameters<typeof planFor>[2]) =>
  planFor(asked, problems, tried, today).map((s) => `${s.why}: ${s.problem.slug}`);

describe('the plan for a company', () => {
  it('mixes what they asked with the basics of those topics, and nothing else', () => {
    expect(plan(new Map())).toEqual([
      'asked: islands',
      'asked: two-sum',
      'gap: rotting-oranges',
      'gap: group-anagrams',
      'gap: contains-duplicate',
    ]);
  });

  it('leaves out what you solved and topics you know', () => {
    const tried = new Map([
      ['islands', result('solved', justNow)],
      ['group-anagrams', result('solved', justNow)],
      ['contains-duplicate', result('solved', justNow)],
    ]);
    expect(plan(tried)).toEqual(['asked: two-sum', 'gap: rotting-oranges']);
  });

  it('starts with asked problems that are due again', () => {
    expect(plan(new Map([['two-sum', result('solved', longAgo)]]))[0]).toBe('again: two-sum');
  });

  it('keeps a problem you needed help with', () => {
    expect(plan(new Map([['islands', result('helped', justNow)]]))[0]).toBe('asked: islands');
  });
});

it('orders topics by how much they are asked', () => {
  const tried = new Map([['two-sum', result('solved', justNow)]]);
  expect(askedTopics(asked, problems, tried)).toMatchObject([
    { topic: 'graphs', solved: 0 },
    { topic: 'hashing', solved: 1 },
  ]);
});
