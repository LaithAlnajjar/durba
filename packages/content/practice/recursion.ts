import type { TopicPractice } from '../src/practice';

export const recursion: TopicPractice = {
  topic: 'recursion',
  stages: [
    {
      title: 'Trust the smaller answer',
      problems: [
        {
          slug: 'k-th-symbol-in-grammar',
          lesson: 'Ask the row above, and don’t build anything',
          must: true,
          chapter: 'the-call-stack',
        },
        {
          slug: 'swap-nodes-in-pairs',
          lesson: 'Fix two nodes, and let the call do the rest',
          summary: 'Swap every two neighbouring nodes of a linked list, by changing the arrows.',
          example: { input: 'head = [1, 2, 3, 4, 5]', output: '[2, 1, 4, 3, 5]' },
          chapter: 'the-call-stack',
        },
      ],
    },
    {
      title: 'Divide and conquer',
      problems: [
        {
          slug: 'powx-n',
          lesson: 'Halve the exponent, and use one answer twice',
          must: true,
          summary: 'Work out `x` to the power `n`, where `n` can be negative.',
          example: { input: 'x = 3, n = 5', output: '243' },
          chapter: 'divide-and-conquer',
        },
        {
          slug: 'sort-list',
          lesson: 'Merge sort fits a linked list, because merging only changes arrows',
          summary: 'Sort a linked list in `O(n log n)` time.',
          example: { input: 'head = [4, 1, 3, 2]', output: '[1, 2, 3, 4]' },
          chapter: 'divide-and-conquer',
          visualizer: 'merge-sort',
        },
        {
          slug: 'reverse-pairs',
          lesson: 'Sorted halves let you count the crossing pairs in one walk',
          chapter: 'divide-and-conquer',
        },
      ],
    },
    {
      title: 'Remember the answers',
      problems: [
        {
          slug: 'different-ways-to-add-parentheses',
          lesson: 'Choose what is worked out last, and both sides are smaller questions',
          must: true,
          chapter: 'from-recursion-to-memoisation',
        },
      ],
    },
  ],
};
