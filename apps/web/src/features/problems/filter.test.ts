import { expect, it } from 'vitest';
import { dayOf } from '@/shared/progress/schedule';
import { filterProblems, type ListedProblem, noFilters } from './filter';

const problem = (p: Partial<ListedProblem>): ListedProblem => ({
  slug: 'x',
  title: 'X',
  difficulty: 'Easy',
  topic: 'Arrays',
  lists: [],
  leetcode: true,
  hasVisualizer: false,
  askedAt: [],
  ...p,
});
const bank = [
  problem({ slug: 'two-sum', title: 'Two Sum', number: 1, lists: ['blind75', 'durbaMain'] }),
  problem({
    title: '3Sum',
    number: 15,
    difficulty: 'Medium',
    lists: ['durbaMain'],
    askedAt: ['Meta'],
  }),
  problem({ title: 'Sort Colors', number: 75, difficulty: 'Medium' }),
];
const progress = new Map([
  [
    'two-sum',
    {
      status: 'helped' as const,
      starred: true,
      attempts: [{ id: '1', result: 'helped' as const, at: new Date(2026, 11, 1).toISOString() }],
    },
  ],
]);
const titles = (filters: object, date = 1) =>
  filterProblems(bank, { ...noFilters, ...filters }, progress, dayOf(new Date(2026, 11, date))).map(
    (p) => p.title,
  );

it('shows the chosen list and difficulty', () => {
  expect(titles({})).toEqual(['Two Sum', '3Sum']);
  expect(titles({ list: 'blind75' })).toEqual(['Two Sum']);
  expect(titles({ list: 'all', difficulty: 'Medium' })).toEqual(['3Sum', 'Sort Colors']);
});

it('searches names and exact numbers across every list', () => {
  expect(titles({ search: 'sort' })).toEqual(['Sort Colors']);
  expect(titles({ search: '1' })).toEqual(['Two Sum']);
  expect(titles({ search: 'sum', difficulty: 'Medium' })).toEqual(['3Sum']);
});

it('filters by how it went', () => {
  expect(titles({ status: 'helped' })).toEqual(['Two Sum']);
  expect(titles({ status: 'starred' })).toEqual(['Two Sum']);
  expect(titles({ status: 'untried' })).toEqual(['3Sum']);
});

it('finds what is due for review', () => {
  expect(titles({ status: 'due' }, 3)).toEqual([]);
  expect(titles({ status: 'due' }, 4)).toEqual(['Two Sum']);
});

it('filters by who asked it', () => {
  expect(titles({ company: 'Meta' })).toEqual(['3Sum']);
  expect(titles({ company: 'Meta', search: 'two' })).toEqual([]);
});
