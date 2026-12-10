import type { TopicPractice } from '../src/practice';

export const twoPointers: TopicPractice = {
  topic: 'two-pointers',
  stages: [
    {
      title: 'Fundamentals',
      problems: [
        {
          slug: 'valid-palindrome',
          lesson: 'Compare the ends and skip what doesn’t count',
          must: true,
          summary:
            'Decide whether a text reads the same forwards and backwards. Ignore upper and lower case and everything that is not a letter or a digit.',
          example: { input: 's = "Was it a car or a cat I saw?"', output: 'true' },
          chapter: 'opposite-ends',
        },
        {
          slug: 'two-sum-ii-input-array-is-sorted',
          lesson: 'One sum rules out one number',
          must: true,
          summary:
            'In a sorted list, find the two numbers that add up to a target. Return their positions, counted from 1. Use constant memory.',
          example: {
            input: 'numbers = [1, 3, 4, 7, 9, 12], target = 11',
            output: '[3, 4]',
            why: '4 + 7 = 11.',
          },
          chapter: 'opposite-ends',
          visualizer: 'pair-in-sorted',
        },
        {
          slug: 'remove-duplicates-from-sorted-array',
          lesson: 'Rewrite what stays and don’t delete',
          must: true,
          summary:
            'Keep one copy of each value in a sorted list. Put the kept values at the front, in order, and return how many there are.',
          example: {
            input: 'nums = [2, 2, 5, 5, 5, 8, 9, 9]',
            output: '4',
            why: 'The list starts with 2, 5, 8, 9.',
          },
          chapter: 'read-and-write-pointers',
          visualizer: 'unique-sorted',
        },
        {
          slug: 'move-zeroes',
          lesson: 'Swapping keeps the removed values',
          summary:
            'Move all zeros to the end of a list, in place. The other numbers keep their order.',
          example: { input: 'nums = [0, 4, 0, 7, 2]', output: '[4, 7, 2, 0, 0]' },
          chapter: 'read-and-write-pointers',
        },
        {
          slug: 'is-subsequence',
          lesson: 'Taking the first match never hurts',
          summary:
            'Decide whether you can get one text from another by crossing out letters, without changing the order.',
          example: { input: 's = "ace", t = "abcde"', output: 'true' },
          chapter: 'read-and-write-pointers',
        },
      ],
    },
    {
      title: 'The patterns',
      problems: [
        {
          slug: 'sort-colors',
          lesson: 'Name the zones, and look at what comes back',
          must: true,
          summary: 'Sort a list that holds only 0, 1 and 2, in one pass and in place.',
          example: { input: 'nums = [1, 2, 0, 2, 1, 0]', output: '[0, 0, 1, 1, 2, 2]' },
          chapter: 'partitioning',
          visualizer: 'sort-colors',
        },
        {
          slug: '3sum',
          lesson: 'Fix one number, and step over repeats',
          must: true,
          summary:
            'Return all different groups of three numbers from a list that add up to 0. No group may appear twice.',
          example: {
            input: 'nums = [2, -3, 1, -1, -1, 0, 4]',
            output: '[[-3, -1, 4], [-3, 1, 2], [-1, -1, 2], [-1, 0, 1]]',
          },
          chapter: 'k-sum',
          visualizer: 'three-sum',
        },
        {
          slug: 'container-with-most-water',
          lesson: 'The lower wall has nothing better to offer',
          must: true,
          summary:
            'Each number is the height of a wall, one step apart. Choose two walls that hold the most water between them, and return how much.',
          example: {
            input: 'height = [2, 7, 4, 8, 3, 6, 1]',
            output: '24',
            why: 'The walls 7 and 6 are 4 apart: 6 × 4.',
          },
          chapter: 'opposite-ends',
          visualizer: 'most-water',
        },
        {
          slug: 'boats-to-save-people',
          lesson: 'Pair the heaviest with the lightest',
          summary:
            'Each boat carries at most two people, up to a weight limit. Return the fewest boats that carry everyone.',
          example: {
            input: 'people = [3, 5, 2, 4], limit = 6',
            output: '3',
            why: '5 goes alone, 4 goes with 2, and 3 goes alone.',
          },
          chapter: 'opposite-ends',
        },
        {
          slug: 'remove-duplicates-from-sorted-array-ii',
          lesson: 'Compare with the value kept two places back',
          summary:
            'Keep at most two copies of each value in a sorted list, in place, and return how many values are left.',
          example: {
            input: 'nums = [1, 1, 1, 2, 2, 3]',
            output: '5',
            why: 'The list starts with 1, 1, 2, 2, 3.',
          },
          chapter: 'read-and-write-pointers',
        },
        {
          slug: 'valid-triangle-number',
          lesson: 'One sum answers for a whole range of pairs',
          chapter: 'opposite-ends',
        },
      ],
    },
    {
      title: 'Harder',
      problems: [
        {
          slug: '4sum',
          lesson: 'Fix two numbers, and the rest is the same',
          summary:
            'Return all different groups of four numbers from a list that add up to a target.',
          example: {
            input: 'nums = [1, 0, -1, 0, -2, 2], target = 0',
            output: '[[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]]',
          },
          chapter: 'k-sum',
        },
        {
          slug: 'trapping-rain-water',
          lesson: 'Think about one roof, then drop the memory',
          must: true,
          summary:
            'Each number is the height of a building, and the buildings stand side by side. Return how much rain water stays between them.',
          example: {
            input: 'height = [3, 0, 2, 1, 4, 1, 2]',
            output: '7',
            why: '3 + 1 + 2 left of the tall building, and 1 right of it.',
          },
          chapter: 'opposite-ends',
          visualizer: 'trap-rain',
        },
      ],
    },
  ],
};
