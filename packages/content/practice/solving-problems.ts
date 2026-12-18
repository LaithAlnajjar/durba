import type { TopicPractice } from '../src/practice';

export const solvingProblems: TopicPractice = {
  topic: 'solving-problems',
  stages: [
    {
      title: 'Practise the steps on easy problems',
      problems: [
        {
          slug: 'concatenation-of-array',
          lesson: 'Go through every step, even when the code is short',
          summary: 'Return a new list that holds the given list twice, one copy after the other.',
          example: { input: 'nums = [4, 1, 6]', output: '[4, 1, 6, 4, 1, 6]' },
          chapter: 'clarify-and-work-examples',
        },
        {
          slug: 'length-of-last-word',
          lesson: 'List the awkward inputs before you code',
          summary:
            'Given a line of text made of words and spaces, return how many letters the last word has. There may be spaces after it.',
          example: {
            input: 's = "walk the long street  "',
            output: '6',
            why: 'The last word is "street". The two spaces after it don’t count.',
          },
          chapter: 'clarify-and-work-examples',
        },
        {
          slug: 'sign-of-the-product-of-an-array',
          lesson: 'Track only the sign instead of multiplying everything and risking overflow',
          summary:
            'Imagine multiplying all the numbers in a list. Return 1 if the result would be positive, -1 if negative and 0 if it would be zero.',
          example: {
            input: 'nums = [3, -2, 5, -1]',
            output: '1',
            why: 'Two negative numbers cancel out.',
          },
          chapter: 'code-test-and-talk',
        },
      ],
    },
    {
      title: 'Find the repeated work',
      problems: [
        {
          slug: 'best-time-to-buy-and-sell-stock',
          lesson: 'Carry the cheapest price so far instead of looking back',
          must: true,
          summary:
            'You get the price of a stock on each day. Buy once, sell once on a later day, and return the largest profit you can make. Return 0 if every trade would lose money.',
          example: {
            input: 'prices = [5, 3, 8, 2, 4]',
            output: '5',
            why: 'Buy at 3, sell at 8. The price 2 comes too late.',
          },
          chapter: 'brute-force-then-optimise',
          visualizer: 'best-trade',
        },
        {
          slug: 'replace-elements-with-greatest-element-on-right-side',
          lesson: 'Walk from the right to reuse what you already know',
          must: true,
          summary:
            'Replace every number in a list with the largest number that comes after it. The last one has nothing after it, so it becomes -1.',
          example: { input: 'arr = [4, 9, 2, 6, 1]', output: '[9, 6, 6, 1, -1]' },
          chapter: 'brute-force-then-optimise',
        },
      ],
    },
  ],
};
