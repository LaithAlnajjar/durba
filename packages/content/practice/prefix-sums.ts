import type { TopicPractice } from '../src/practice';

export const prefixSums: TopicPractice = {
  topic: 'prefix-sums',
  stages: [
    {
      title: 'Fundamentals',
      problems: [
        {
          slug: 'range-sum-query-immutable',
          lesson: 'Prepare once, then subtract',
          must: true,
          summary:
            'Build a class around a list of numbers that returns the sum between two positions, both included. It will be asked many times.',
          example: {
            input: 'nums = [3, 1, 4, 2, 6], then the sum from 1 to 3',
            output: '7',
            why: '1 + 4 + 2 = 7.',
          },
          chapter: 'one-dimension',
          visualizer: 'range-sum',
        },
        {
          slug: 'find-pivot-index',
          lesson: 'The right side is what remains',
          summary:
            'Find the first position where the numbers on the left add up to the same as the numbers on the right. Return -1 if there is none.',
          example: {
            input: 'nums = [1, 7, 3, 6, 5, 6]',
            output: '3',
            why: 'Both sides add up to 11.',
          },
          chapter: 'one-dimension',
        },
        {
          slug: 'range-sum-query-2d-immutable',
          lesson: 'All, minus above, minus left, plus corner',
          must: true,
          summary:
            'Build a class around a grid that returns the sum of any rectangle in constant time.',
          example: {
            input:
              'matrix = [[3, 1, 2], [2, 5, 1], [1, 2, 6]], then the block from (1, 1) to (2, 2)',
            output: '14',
            why: '5 + 1 + 2 + 6 = 14.',
          },
          chapter: 'two-dimensions',
          visualizer: 'block-sum',
        },
      ],
    },
    {
      title: 'The patterns',
      problems: [
        {
          slug: 'product-of-array-except-self',
          lesson: 'Left part times right part',
          must: true,
          summary:
            'For each number in a list, return the product of all the others. Don’t use division.',
          example: { input: 'nums = [2, 3, 5, 4]', output: '[60, 40, 24, 30]' },
          chapter: 'one-dimension',
          visualizer: 'product-except-self',
        },
        {
          slug: 'subarray-sum-equals-k',
          lesson: 'Two sum on running totals',
          must: true,
          summary:
            'Count the stretches of a list that add up to exactly k. The numbers can be negative.',
          example: {
            input: 'nums = [2, 3, -3, 1, 2], k = 3',
            output: '4',
            why: '3; 1, 2; 2, 3, -3, 1; and 3, -3, 1, 2.',
          },
          chapter: 'prefix-sums-with-a-hash-map',
          visualizer: 'sum-equals-k',
        },
        {
          slug: 'car-pooling',
          lesson: 'Note where people get in and out',
          must: true,
          summary:
            'Each trip has a number of passengers, a start and an end. Decide whether a car with a fixed number of seats can do all of them, driving in one direction.',
          example: {
            input: 'trips = [[2, 1, 5], [3, 3, 7]], capacity = 4',
            output: 'false',
            why: 'Between 3 and 5 there would be 5 passengers.',
          },
          chapter: 'difference-arrays',
        },
        {
          slug: 'contiguous-array',
          lesson: 'Give the values a weight so that "equal" becomes "sum zero"',
          must: true,
          chapter: 'prefix-sums-with-a-hash-map',
        },
        {
          slug: 'subarray-sums-divisible-by-k',
          lesson: 'Equal remainders cancel out',
          chapter: 'prefix-sums-with-a-hash-map',
        },
      ],
    },
    {
      title: 'Harder',
      problems: [
        {
          slug: 'continuous-subarray-sum',
          lesson: 'Equal remainders, far enough apart',
          summary:
            'Decide whether a list has a stretch of at least two numbers whose sum is a multiple of k.',
          example: {
            input: 'nums = [23, 2, 4, 6, 7], k = 6',
            output: 'true',
            why: '2 + 4 = 6.',
          },
          chapter: 'prefix-sums-with-a-hash-map',
        },
      ],
    },
  ],
};
