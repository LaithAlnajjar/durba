import type { TopicPractice } from '../src/practice';

export const binarySearchTrees: TopicPractice = {
  topic: 'binary-search-trees',
  stages: [
    {
      title: 'Use the order',
      problems: [
        {
          slug: 'lowest-common-ancestor-of-a-binary-search-tree',
          lesson: 'The place where the two paths part',
          must: true,
          summary:
            'Return the lowest node of a search tree that has both given nodes below it or is one of them.',
          example: { input: 'root = [8, 3, 12, 1, 6], p = 1, q = 6', output: '3' },
          chapter: 'the-ordering-rule',
        },
        {
          slug: 'range-sum-of-bst',
          lesson: 'Skip a side when the order rules it out',
          chapter: 'the-ordering-rule',
        },
        {
          slug: 'convert-sorted-array-to-binary-search-tree',
          lesson: 'The middle becomes the root, every time',
          must: true,
          summary: 'Build a balanced search tree from a sorted list.',
          example: { input: 'nums = [1, 3, 5, 6, 8, 12, 14]', output: '[6, 3, 12, 1, 5, 8, 14]' },
          chapter: 'the-ordering-rule',
        },
      ],
    },
    {
      title: 'Sorted in disguise',
      problems: [
        {
          slug: 'validate-binary-search-tree',
          lesson: 'Every node has limits from above, not only from its parent',
          must: true,
          summary: 'Decide whether a binary tree follows the order of a search tree everywhere.',
          example: {
            input: 'root = [8, 3, 12, 1, 6, 5, 14]',
            output: 'false',
            why: '5 is on the right side of 8.',
          },
          chapter: 'validation',
          visualizer: 'validate-search-tree',
        },
        {
          slug: 'kth-smallest-element-in-a-bst',
          lesson: 'In order means sorted, and you can stop early',
          must: true,
          summary: 'Return the `k`-th smallest value of a search tree, counted from 1.',
          example: { input: 'root = [8, 3, 12, 1, 6], k = 3', output: '6' },
          chapter: 'k-th-smallest',
          visualizer: 'kth-smallest',
        },
        {
          slug: 'binary-search-tree-iterator',
          lesson: 'Pause a walk and carry on later',
          summary:
            'Build an iterator over a search tree. `next()` returns the next larger value and `hasNext()` says whether there is one.',
          example: {
            input: 'root = [8, 3, 12], then next(), next(), hasNext(), next(), hasNext()',
            output: '3, 8, true, 12, false',
          },
          chapter: 'k-th-smallest',
        },
      ],
    },
    {
      title: 'Change it',
      problems: [
        {
          slug: 'insert-into-a-binary-search-tree',
          lesson: 'Walk down to the empty place',
          must: true,
          summary: 'Add a value to a search tree and return its root. Any valid tree is accepted.',
          example: { input: 'root = [8, 3, 12, 1], val = 6', output: '[8, 3, 12, 1, 6]' },
          chapter: 'insert-and-delete',
        },
        {
          slug: 'delete-node-in-a-bst',
          lesson: 'Replace a node with its neighbour in sorted order',
          must: true,
          summary: 'Remove a value from a search tree, if it is there, and return the root.',
          example: { input: 'root = [8, 3, 12, 1, 6], key = 3', output: '[8, 6, 12, 1]' },
          chapter: 'insert-and-delete',
          visualizer: 'delete-from-search-tree',
        },
        {
          slug: 'trim-a-binary-search-tree',
          lesson: 'Cut whole sides and join what is left',
          summary:
            'Keep only the values from `low` to `high`, without changing how the rest stands.',
          example: {
            input: 'root = [8, 3, 12, 1, 6, null, 14], low = 4, high = 12',
            output: '[8, 6, 12]',
          },
          chapter: 'insert-and-delete',
        },
        {
          slug: 'design-binary-search-tree',
          lesson: 'All the parts in one class',
          chapter: 'insert-and-delete',
        },
      ],
    },
  ],
};
