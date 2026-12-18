import type { TopicPractice } from '../src/practice';

export const dpFoundations: TopicPractice = {
  topic: 'dp-foundations',
  stages: [
    {
      title: 'Look at the last step',
      problems: [
        {
          slug: 'climbing-stairs',
          lesson: 'An answer built from the two before it',
          must: true,
          summary: 'You climb 1 or 2 steps at a time. In how many ways can you climb `n` steps?',
          example: { input: 'n = 3', output: '3' },
          chapter: 'recursion-to-table',
        },
        {
          slug: 'min-cost-climbing-stairs',
          lesson: 'The same with a price on each step',
          summary:
            'Leaving a step costs its price. You may start on step 0 or 1, and climb 1 or 2 steps. Return the cheapest way to the top.',
          example: { input: 'cost = [10, 15, 20]', output: '15' },
          chapter: 'recursion-to-table',
          visualizer: 'cheapest-climb',
        },
      ],
    },
    {
      title: 'Take it or leave it',
      problems: [
        {
          slug: 'house-robber',
          lesson: 'Take it and skip one, or leave it',
          must: true,
          summary:
            'Each house holds some money, and two neighbouring houses can’t both be robbed. Return the most you can take.',
          example: { input: 'nums = [2, 7, 9, 3, 1]', output: '12' },
          chapter: 'designing-the-state',
          visualizer: 'rob-houses',
        },
        {
          slug: 'house-robber-ii',
          lesson: 'Break the circle into two lines',
          summary:
            'The same, but the houses stand in a circle, so the first and last are neighbours.',
          example: { input: 'nums = [2, 3, 2]', output: '3' },
          chapter: 'designing-the-state',
        },
        {
          slug: 'delete-and-earn',
          lesson: 'Group equal values so adjacent numbers can’t both be taken',
          summary:
            'Taking a number earns its value, but removes every number that is one larger or one smaller. Return the most you can earn.',
          example: { input: 'nums = [2, 2, 3, 3, 3, 4]', output: '9' },
          chapter: 'designing-the-state',
        },
        {
          slug: 'house-robber-iii',
          lesson: 'The same choice on a tree',
          summary:
            'The houses form a binary tree. A house and its parent can’t both be robbed. Return the most you can take.',
          example: { input: 'root = [3, 2, 3, null, 3, null, 1]', output: '7' },
          chapter: 'designing-the-state',
        },
        {
          slug: 'paint-house-ii',
          lesson: 'Only the best and the second best of the last house matter',
          chapter: 'designing-the-state',
        },
        {
          slug: 'maximum-profit-in-job-scheduling',
          lesson: 'Take it and jump to the next one that fits',
          chapter: 'designing-the-state',
        },
      ],
    },
    {
      title: 'One dimension, many choices',
      problems: [
        {
          slug: 'coin-change',
          lesson: 'Try every last coin',
          must: true,
          summary:
            'Pay an amount with as few coins as possible. Each kind of coin can be used as often as you like. Return -1 if it can’t be done.',
          example: { input: 'coins = [1, 2, 5], amount = 11', output: '3' },
          chapter: 'one-dimensional-problems',
          visualizer: 'fewest-coins',
        },
        {
          slug: 'perfect-squares',
          lesson: 'Coins you have to think of yourself',
          summary: 'Write `n` as a sum of as few square numbers as possible. Return how many.',
          example: { input: 'n = 12', output: '3' },
          chapter: 'one-dimensional-problems',
          visualizer: 'fewest-coins',
        },
        {
          slug: 'word-break',
          lesson: 'A prefix works if a word completes it',
          must: true,
          summary:
            'Can a text be cut into words from a list? Each word can be used as often as you like.',
          example: {
            input: 's = "catsandog", wordDict = ["cats", "dog", "sand", "and", "cat"]',
            output: 'false',
          },
          chapter: 'one-dimensional-problems',
          visualizer: 'cut-into-words',
        },
        {
          slug: 'decode-ways',
          lesson: 'Count ways, with rules about what may be joined',
          must: true,
          summary:
            'Letters were turned into numbers, from A = 1 to Z = 26, and written without spaces. In how many ways can the digits be read?',
          example: { input: 's = "226"', output: '3' },
          chapter: 'one-dimensional-problems',
        },
        {
          slug: 'maximum-product-subarray',
          lesson: 'Keep the worst too, it may turn into the best',
          summary: 'Return the largest product of a run of neighbouring numbers.',
          example: { input: 'nums = [2, 3, -2, 4]', output: '6' },
          chapter: 'one-dimensional-problems',
        },
        {
          slug: 'minimum-cost-for-tickets',
          lesson: 'Look back by days, not by positions',
          summary:
            'You travel on certain days of the year. There are tickets for 1, 7 and 30 days. Return the lowest cost that covers all the days.',
          example: { input: 'days = [1, 4, 6, 7, 8, 20], costs = [2, 7, 15]', output: '11' },
          chapter: 'one-dimensional-problems',
        },
        {
          slug: 'solving-questions-with-brainpower',
          lesson: 'Work from the end when a choice blocks the future',
          summary:
            'Each question gives some points, and answering it makes you skip a number of the next ones. Return the most points you can get.',
          example: { input: 'questions = [[3, 2], [4, 3], [4, 4], [2, 5]]', output: '5' },
          chapter: 'one-dimensional-problems',
        },
      ],
    },
    {
      title: 'Rising rows',
      problems: [
        {
          slug: 'longest-increasing-subsequence',
          lesson: 'From comparing all pairs to a list of smallest ends',
          must: true,
          summary:
            'Cross out numbers so that the rest rises from left to right. Return how many can stay at most.',
          example: { input: 'nums = [10, 9, 2, 5, 3, 7, 101, 18]', output: '4' },
          chapter: 'longest-increasing-subsequence',
          visualizer: 'smallest-ends',
        },
        {
          slug: 'number-of-longest-increasing-subsequence',
          lesson: 'Carry a length and a count',
          summary: 'In how many different ways can a longest rising row be chosen?',
          example: { input: 'nums = [1, 3, 5, 4, 7]', output: '2' },
          chapter: 'longest-increasing-subsequence',
        },
        {
          slug: 'russian-doll-envelopes',
          lesson: 'Sort by one size, and look for a rising row in the other',
          chapter: 'longest-increasing-subsequence',
          visualizer: 'smallest-ends',
        },
      ],
    },
  ],
};
