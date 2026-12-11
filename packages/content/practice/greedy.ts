import type { TopicPractice } from '../src/practice';

export const greedy: TopicPractice = {
  topic: 'greedy',
  stages: [
    {
      title: 'A choice that is always safe',
      problems: [
        {
          slug: 'can-place-flowers',
          lesson: 'Planting early never blocks more than planting late',
          summary:
            'In a flowerbed, 1 is planted and 0 is free. Two flowers must not stand side by side. Can `n` more be planted?',
          example: { input: 'flowerbed = [1, 0, 0, 0, 1], n = 1', output: 'true' },
          chapter: 'exchange-arguments',
        },
        {
          slug: 'two-city-scheduling',
          lesson: 'Sort by the difference a choice makes',
          summary:
            'Each of `2n` people can fly to city A or city B, at different prices. Send `n` to each, as cheaply as possible.',
          example: { input: 'costs = [[10, 20], [30, 200], [400, 50], [30, 20]]', output: '110' },
          chapter: 'exchange-arguments',
        },
        {
          slug: 'maximum-swap',
          lesson: 'The largest later digit, as far to the right as possible',
          must: true,
          chapter: 'exchange-arguments',
        },
        {
          slug: 'minimum-deletions-to-make-character-frequencies-unique',
          lesson: 'Give each one the highest free place',
          summary:
            'Delete as few letters as possible, so that no two different letters appear equally often.',
          example: { input: 's = "aaabbbcc"', output: '2' },
          chapter: 'exchange-arguments',
        },
        {
          slug: 'merge-triplets-to-form-target-triplet',
          lesson: 'Remove what can only hurt',
          summary:
            'You may combine two triplets by taking the larger number at each position. Can you get exactly the target?',
          example: {
            input: 'triplets = [[2, 5, 3], [1, 8, 4], [1, 7, 5]], target = [2, 7, 5]',
            output: 'true',
          },
          chapter: 'exchange-arguments',
        },
      ],
    },
    {
      title: 'Who has no choice?',
      problems: [
        {
          slug: 'partition-labels',
          lesson: 'A piece ends where its last letter ends',
          must: true,
          summary:
            'Cut a text into as many pieces as possible, so that each letter appears in one piece only. Return the lengths.',
          example: { input: 's = "ababcbacadefegdehijhklij"', output: '[9, 7, 8]' },
          chapter: 'interval-choices',
          visualizer: 'cut-into-pieces',
        },
        {
          slug: 'hand-of-straights',
          lesson: 'The smallest card has no choice',
          summary:
            'Can a hand of cards be laid out in rows of `groupSize` cards that follow each other?',
          example: { input: 'hand = [1, 2, 3, 6, 2, 3, 4, 7, 8], groupSize = 3', output: 'true' },
          chapter: 'interval-choices',
        },
        {
          slug: 'queue-reconstruction-by-height',
          lesson: 'Place the tallest first, the others are invisible to them',
          chapter: 'interval-choices',
        },
        {
          slug: 'minimum-number-of-refueling-stops',
          lesson: 'Drive past, and decide when the tank is empty',
          chapter: 'interval-choices',
        },
      ],
    },
    {
      title: 'Everything in reach',
      problems: [
        {
          slug: 'jump-game',
          lesson: 'Only the furthest reach matters',
          must: true,
          summary:
            'Each number is the widest jump you can make from that place. Can you get from the first place to the last?',
          example: { input: 'nums = [3, 2, 1, 0, 4]', output: 'false' },
          chapter: 'jump-games',
        },
        {
          slug: 'jump-game-ii',
          lesson: 'Count the waves, not the jumps',
          must: true,
          summary: 'The same places, and the end can be reached. How few jumps do you need?',
          example: { input: 'nums = [2, 3, 1, 1, 4]', output: '2' },
          chapter: 'jump-games',
          visualizer: 'fewest-jumps',
        },
        {
          slug: 'valid-parenthesis-string',
          lesson: 'Keep a range of possibilities',
          summary:
            'A text of `(`, `)` and `*`, where each star can be either bracket or nothing. Can all brackets match?',
          example: { input: 's = "(*))"', output: 'true' },
          chapter: 'jump-games',
        },
      ],
    },
    {
      title: 'Start again when the past only costs you',
      problems: [
        {
          slug: 'maximum-subarray',
          lesson: 'Start again when the past only costs you',
          must: true,
          summary: 'Return the largest sum of a run of neighbouring numbers, at least one long.',
          example: { input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6' },
          chapter: 'running-totals',
          visualizer: 'best-stretch',
        },
        {
          slug: 'best-time-to-buy-and-sell-stock-ii',
          lesson: 'Collect every rise',
          summary:
            'Prices of a share, day by day. Buy and sell as often as you like, but hold only one at a time. Return the most you can earn.',
          example: { input: 'prices = [7, 1, 5, 3, 6, 4]', output: '7' },
          chapter: 'running-totals',
        },
        {
          slug: 'gas-station',
          lesson: 'A failed stretch rules out every start inside it',
          must: true,
          summary:
            'Stations lie in a circle. Station `i` gives `gas[i]`, and driving on costs `cost[i]`. Where can you start with an empty tank and get all the way round? Return -1 if nowhere.',
          example: { input: 'gas = [1, 2, 3, 4, 5], cost = [3, 4, 5, 1, 2]', output: '3' },
          chapter: 'running-totals',
          visualizer: 'round-trip',
        },
        {
          slug: 'maximum-sum-circular-subarray',
          lesson: 'The best ring is everything without the worst part',
          summary:
            'The same question, but the numbers form a circle, so a run may go over the end.',
          example: { input: 'nums = [5, -3, 5]', output: '10' },
          chapter: 'running-totals',
        },
        {
          slug: 'candy',
          lesson: 'Two rules, two walks',
          summary:
            'Children in a row have ratings. Each gets at least one sweet, and more than any neighbour with a lower rating. How few sweets are enough?',
          example: { input: 'ratings = [1, 0, 2]', output: '5' },
          chapter: 'running-totals',
        },
      ],
    },
  ],
};
