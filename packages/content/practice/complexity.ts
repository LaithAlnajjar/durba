import type { TopicPractice } from '../src/practice';

export const complexity: TopicPractice = {
  topic: 'complexity',
  stages: [
    {
      title: 'State the cost of every solution you find',
      problems: [
        {
          slug: 'missing-number',
          lesson: 'Find three solutions and compare their time and memory',
          must: true,
          summary:
            'A list holds n different numbers, all taken from 0 to n. Exactly one number in that range is missing. Return it.',
          example: {
            input: 'nums = [3, 0, 1]',
            output: '2',
            why: 'Three numbers, so the range is 0 to 3.',
          },
          chapter: 'big-o-from-loops',
        },
        {
          slug: 'number-of-zero-filled-subarrays',
          lesson: 'A nested loop that still runs in linear time',
          summary:
            'Count the stretches of neighbouring items in a list that contain only zeros. Stretches of every length count, including a single zero.',
          example: {
            input: 'nums = [5, 0, 0, 3, 0]',
            output: '4',
            why: 'Three single zeros, and one stretch of two.',
          },
          chapter: 'amortised-cost',
        },
        {
          slug: 'n-th-tribonacci-number',
          lesson: 'Write the slow recursion, count its calls, then remove the repeats',
          must: true,
          summary:
            'A sequence starts with 0, 1, 1, and every later number is the sum of the three before it. Return the number at position n.',
          example: { input: 'n = 5', output: '7', why: 'The sequence begins 0, 1, 1, 2, 4, 7.' },
          chapter: 'recursion-cost',
        },
        {
          slug: 'count-odd-numbers-in-an-interval-range',
          lesson: 'The limit on the values tells you a loop is too slow',
          summary: 'Count the odd numbers from low to high, including both ends.',
          example: { input: 'low = 4, high = 9', output: '3', why: '5, 7 and 9.' },
          chapter: 'reading-the-constraints',
        },
      ],
    },
  ],
};
