import type { Attempt } from '@lt/shared';
import { expect, it } from 'vitest';
import { summariseProblems } from './problem-progress';

const attempt = (day: number, part: Partial<Attempt>): Attempt & { slug: string } => ({
  id: String(day),
  slug: 'two-sum',
  at: `2026-12-0${day}T10:00:00.000Z`,
  result: 'attempted',
  ...part,
});

it('keeps the best result and the latest confidence, newest attempt first', () => {
  const [progress] = summariseProblems(
    [
      attempt(1, { result: 'helped', confidence: 2 }),
      attempt(2, { result: 'solved', confidence: 4 }),
      attempt(3, { result: 'attempted' }),
    ],
    [],
  );
  expect(progress).toMatchObject({ status: 'solved', confidence: 4 });
  expect(progress?.attempts.map((a) => a.id)).toEqual(['3', '2', '1']);
});

it('includes problems that were only starred', () => {
  expect(
    summariseProblems([], [{ slug: '3sum', starred: true, notes: '', lists: ['Graphs'] }]),
  ).toEqual([
    {
      slug: '3sum',
      status: null,
      confidence: null,
      starred: true,
      notes: '',
      lists: ['Graphs'],
      attempts: [],
    },
  ]);
});
