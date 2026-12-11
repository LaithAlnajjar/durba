import { expect, it } from 'vitest';
import { drawTree, refuseTree, treeOf } from './tree-input';

it('reads a tree level by level and skips the children of missing nodes', () => {
  const root = treeOf([1, null, 2, 3]);
  expect(root).toMatchObject({ val: 1, right: { val: 2, left: { val: 3 } } });
  expect(drawTree(root).map((n) => [n.value, n.side])).toEqual([
    [1, undefined],
    [2, 'right'],
    [3, 'left'],
  ]);
  expect(treeOf([])).toBeUndefined();
});

it('refuses numbers that hang on nothing', () => {
  expect(refuseTree([1, null, null, 4])).toContain('level by level');
  expect(refuseTree([1, 2, 3])).toBeUndefined();
  expect(refuseTree([])).toBeUndefined();
});
