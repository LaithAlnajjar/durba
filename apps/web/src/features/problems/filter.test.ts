import { expect, it } from 'vitest';
import { filterProblems, type ListedProblem, noFilters } from './filter';

const problem = (p: Partial<ListedProblem>): ListedProblem => ({
  slug: 'x',
  title: 'X',
  difficulty: 'Easy',
  pattern: 'Arrays',
  lists: [],
  leetcode: true,
  hasVisualizer: false,
  ...p,
});
const bank = [
  problem({ title: 'Two Sum', number: 1, lists: ['blind75', 'neetcode150'] }),
  problem({ title: '3Sum', number: 15, difficulty: 'Medium', lists: ['neetcode150'] }),
  problem({ title: 'Sort Colors', number: 75, difficulty: 'Medium' }),
];
const titles = (filters: object) =>
  filterProblems(bank, { ...noFilters, ...filters }).map((p) => p.title);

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
