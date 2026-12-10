import type { TopicPractice } from '../src/practice';

export const bits: TopicPractice = {
  topic: 'bits',
  stages: [
    {
      title: 'Switches',
      problems: [
        {
          slug: 'single-number',
          lesson: 'Pairs cancel out',
          must: true,
          summary: 'Every number appears twice, except for one. Find it with constant extra space.',
          example: { input: 'nums = [4, 1, 2, 1, 2]', output: '4' },
          chapter: 'xor',
          visualizer: 'pairs-cancel',
        },
        {
          slug: 'single-number-iii',
          lesson: 'Split by a place where the two differ',
          chapter: 'xor',
        },
        {
          slug: 'reverse-bits',
          lesson: 'Take from one end, add at the other',
          summary: 'Turn round the order of the 32 bits of a number.',
          example: { input: 'n = 43261596', output: '964176192' },
          chapter: 'masks',
        },
        {
          slug: 'maximum-xor-of-two-numbers-in-an-array',
          lesson: 'Decide the answer bit by bit, from the top',
          chapter: 'masks',
        },
      ],
    },
    {
      title: 'Count the ones',
      problems: [
        {
          slug: 'number-of-1-bits',
          lesson: 'Remove the lowest one until nothing is left',
          must: true,
          summary: 'How many ones does a number have in binary?',
          example: { input: 'n = 11', output: '3' },
          chapter: 'counting-bits',
          visualizer: 'lowest-one',
        },
        {
          slug: 'counting-bits',
          lesson: 'A number is a smaller one with one bit added',
          must: true,
          summary: 'Return the number of ones for every number from 0 to `n`.',
          example: { input: 'n = 5', output: '[0, 1, 1, 2, 1, 2]' },
          chapter: 'counting-bits',
        },
        {
          slug: 'bitwise-and-of-numbers-range',
          lesson: 'Only the common start survives',
          summary: 'Combine all the numbers from `left` to `right` with AND.',
          example: { input: 'left = 5, right = 7', output: '4' },
          chapter: 'counting-bits',
        },
      ],
    },
    {
      title: 'Carry on',
      problems: [
        {
          slug: 'add-binary',
          lesson: 'A carry in base two',
          summary: 'Add two binary numbers that are given as texts.',
          example: { input: 'a = "1010", b = "1011"', output: '"10101"' },
          chapter: 'addition-without-plus',
        },
        {
          slug: 'sum-of-two-integers',
          lesson: 'Adding is a sum without carries plus the carries',
          summary: 'Add two whole numbers without using plus or minus.',
          example: { input: 'a = 1, b = 2', output: '3' },
          chapter: 'addition-without-plus',
          visualizer: 'add-with-carry',
        },
      ],
    },
  ],
};
