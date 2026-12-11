import { expect, it } from 'vitest';
import { ownListName, ownLists, withOwnLists } from './own-lists';

const progress = new Map([
  ['two-sum', { lists: ['Week 2', 'blind75'] }],
  ['3sum', { lists: ['Week 2'] }],
  ['jump-game', { lists: [] }],
]);

it('knows a list from the problems that are on it', () => {
  expect(ownLists(progress)).toEqual(['blind75', 'Week 2']);
});

it('keeps your own list apart from a known one with the same name', () => {
  const [problem] = withOwnLists([{ slug: 'two-sum', lists: ['durbaMain'] }], progress);
  expect(problem?.lists).toEqual(['durbaMain', 'mine:Week 2', 'mine:blind75']);
  expect(problem?.lists.map(ownListName)).toEqual([undefined, 'Week 2', 'blind75']);
});
