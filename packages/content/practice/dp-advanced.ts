import type { TopicPractice } from '../src/practice';

export const dpAdvanced: TopicPractice = {
  topic: 'dp-advanced',
  stages: [
    {
      title: 'A few situations',
      problems: [
        {
          slug: 'best-time-to-buy-and-sell-stock-with-cooldown',
          lesson: 'A small machine with a few states',
          must: true,
          summary:
            'Trade one share as often as you like, but rest for a day after each sale. Return the most you can earn.',
          example: { input: 'prices = [1, 2, 3, 0, 2]', output: '3' },
          chapter: 'state-machines',
          visualizer: 'trade-with-rest',
        },
        {
          slug: 'best-time-to-buy-and-sell-stock-iv',
          lesson: 'One pair of states for each trade',
          chapter: 'state-machines',
        },
      ],
    },
    {
      title: 'From here to there',
      problems: [
        {
          slug: 'minimum-cost-to-cut-a-stick',
          lesson: 'Which cut comes first?',
          must: true,
          summary:
            'A stick has to be cut at certain places, and each cut costs the length of the piece. Return the cheapest total.',
          example: { input: 'n = 7, cuts = [1, 3, 4, 5]', output: '16' },
          chapter: 'intervals',
          visualizer: 'cheapest-cuts',
        },
        {
          slug: 'burst-balloons',
          lesson: 'Choose what goes last',
          summary:
            'Bursting a balloon earns its number times those of its two neighbours at that moment. Return the most you can earn.',
          example: { input: 'nums = [3, 1, 5, 8]', output: '167' },
          chapter: 'intervals',
        },
        {
          slug: 'stone-game',
          lesson:
            'Your lead is the pile you take minus the other player’s best lead on what remains',
          summary:
            'Two players take turns and take a pile from either end of a row. Both play as well as possible. Does the first one win?',
          example: { input: 'piles = [5, 3, 4, 5]', output: 'true' },
          chapter: 'intervals',
        },
        {
          slug: 'stone-game-ii',
          lesson: 'The rules of the game become part of the state',
          summary:
            'Two players take 1 to `2M` piles from the front, and `M` becomes the largest number taken so far. How many stones can the first one get?',
          example: { input: 'piles = [2, 7, 9, 4, 4]', output: '10' },
          chapter: 'intervals',
        },
      ],
    },
    {
      title: 'Trees and sets',
      problems: [
        {
          slug: 'binary-tree-cameras',
          lesson: 'Three situations for each node',
          chapter: 'trees',
        },
        {
          slug: 'shortest-path-visiting-all-nodes',
          lesson: 'Where I am, and what I have seen',
          must: true,
          chapter: 'bitmasks',
        },
        {
          slug: 'stickers-to-spell-word',
          lesson: 'A set of letters as the state',
          summary:
            'Cut letters out of stickers to make a word. Each sticker can be used as often as you like. Return the smallest number, or -1.',
          example: {
            input: 'stickers = ["with", "example", "science"], target = "thehat"',
            output: '3',
          },
          chapter: 'bitmasks',
        },
      ],
    },
  ],
};
