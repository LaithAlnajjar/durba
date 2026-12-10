import type { TopicPractice } from '../src/practice';

export const stacksQueues: TopicPractice = {
  topic: 'stacks-queues',
  stages: [
    {
      title: 'Fundamentals',
      problems: [
        {
          slug: 'valid-parentheses',
          lesson: 'The last one opened is the first one closed',
          must: true,
          summary:
            'Decide whether a text of round, square and curly brackets is correct: every bracket is closed by its own kind, in the right order.',
          example: { input: 's = "{[()]()}"', output: 'true' },
          chapter: 'stacks',
          visualizer: 'matching-brackets',
        },
        {
          slug: 'min-stack',
          lesson: 'Store a note with each item',
          must: true,
          summary: 'Build a stack that can also tell you its smallest value, all in constant time.',
          example: {
            input: 'push 5, push 3, push 7, get min',
            output: '3',
            why: 'After two pops, the smallest is 5.',
          },
          chapter: 'stacks',
        },
        {
          slug: 'implement-queue-using-stacks',
          lesson: 'Each item is poured over once',
          summary: 'Build a queue using only two stacks.',
          example: { input: 'push 1, push 2, pop', output: '1' },
          chapter: 'queues-and-deques',
        },
        {
          slug: 'implement-stack-using-queues',
          lesson: 'Turn the queue after every push',
          summary: 'Build a stack using only queues. One is enough.',
          example: { input: 'push 1, push 2, pop', output: '2' },
          chapter: 'queues-and-deques',
        },
        {
          slug: 'design-circular-queue',
          lesson: 'Use free places again with the remainder',
          summary:
            'Build a queue with a fixed number of places that uses them in a circle. It refuses new items when full.',
          example: {
            input: '3 places, then add 1, 2, 3, 4',
            output: 'true, true, true, false',
          },
          chapter: 'queues-and-deques',
        },
        {
          slug: 'design-hit-counter',
          lesson: 'Old entries leave at the front, and one count per second is enough',
          chapter: 'queues-and-deques',
        },
        {
          slug: 'design-deque',
          lesson: 'Add and remove at both ends',
          summary: 'Build a list that adds and removes at both ends in constant time.',
          example: { input: 'append 1, append 2, append left 0, pop', output: '2' },
          chapter: 'queues-and-deques',
        },
      ],
    },
    {
      title: 'The patterns',
      problems: [
        {
          slug: 'evaluate-reverse-polish-notation',
          lesson: 'The first one you take off is on the right',
          must: true,
          summary:
            'Work out a calculation in which each sign comes after its two numbers. Division cuts off towards zero.',
          example: {
            input: 'tokens = ["4", "13", "5", "/", "+"]',
            output: '6',
            why: '13 / 5 is 2, and 4 + 2 = 6.',
          },
          chapter: 'stacks',
        },
        {
          slug: 'decode-string',
          lesson: 'Set the outer part aside',
          summary: 'Expand a text in which 3[ab] stands for "ababab". Such parts can be nested.',
          example: { input: 's = "3[a2[c]]"', output: '"accaccacc"' },
          chapter: 'stacks',
        },

        {
          slug: 'asteroid-collision',
          lesson: 'A new item can cancel several earlier ones',
          summary:
            'Each number is an asteroid: its size, and its direction as the sign. When two meet, the smaller one breaks, and equal ones both do. Return those that remain.',
          example: {
            input: 'asteroids = [5, 10, -7]',
            output: '[5, 10]',
            why: 'The 10 breaks the 7. 5 and 10 fly the same way.',
          },
          chapter: 'stacks',
        },
        {
          slug: 'daily-temperatures',
          lesson: 'Let days wait, and let a warmer one answer them',
          must: true,
          summary:
            'For each day, return how many days you have to wait for a warmer one, or 0 if there is none.',
          example: {
            input: 'temperatures = [21, 18, 16, 19, 23, 20, 22]',
            output: '[4, 2, 1, 1, 0, 1, 0]',
          },
          chapter: 'monotonic-stacks',
          visualizer: 'daily-temperatures',
        },
        {
          slug: 'online-stock-span',
          lesson: 'The previous larger one',
          summary:
            'Prices come in one by one. For each, return how many days in a row, up to today, the price was at most today’s.',
          example: { input: 'prices 100, 80, 60, 70, 60, 75, 85', output: '1, 1, 1, 2, 1, 4, 6' },
          chapter: 'monotonic-stacks',
        },
        {
          slug: 'car-fleet',
          lesson: 'Compare arrival times from the goal backwards',
          must: true,
          summary:
            'Cars drive to one goal and can’t overtake. A faster one that catches up stays behind and joins the group. Return how many groups arrive.',
          example: {
            input: 'target = 12, position = [10, 8, 0, 5, 3], speed = [2, 4, 1, 1, 3]',
            output: '3',
          },
          chapter: 'monotonic-stacks',
        },
        {
          slug: 'minimum-remove-to-make-valid-parentheses',
          lesson: 'Keep positions on the stack, not characters',
          must: true,
          chapter: 'stacks',
        },
        {
          slug: 'exclusive-time-of-functions',
          lesson: 'Whoever is on top of the stack is running',
          chapter: 'stacks',
        },
        {
          slug: 'basic-calculator-ii',
          lesson: 'Wait with the sum until the products are done',
          must: true,
          chapter: 'stacks',
        },
        {
          slug: 'next-greater-element-ii',
          lesson: 'Go round twice, but only add positions once',
          chapter: 'monotonic-stacks',
        },
      ],
    },
    {
      title: 'Harder',
      problems: [
        {
          slug: 'largest-rectangle-in-histogram',
          lesson: 'Every rectangle is as high as some bar',
          must: true,
          summary:
            'Each number is the height of a bar of width 1. Return the area of the largest rectangle that fits inside the bars.',
          example: {
            input: 'heights = [2, 4, 5, 3, 1, 3]',
            output: '9',
            why: 'Height 3 across the bars 4, 5 and 3.',
          },
          chapter: 'monotonic-stacks',
          visualizer: 'largest-rectangle',
        },
        {
          slug: 'sliding-window-maximum',
          lesson: 'Forget those who can’t win any more',
          must: true,
          summary: 'Return the largest value of every window of k numbers.',
          example: { input: 'nums = [4, 2, 1, 3, 5, 2, 1], k = 3', output: '[4, 3, 5, 5, 5]' },
          chapter: 'monotonic-deques',
          visualizer: 'window-maximum',
        },
        {
          slug: 'maximum-frequency-stack',
          lesson: 'One stack for each count',
          summary:
            'Build a stack whose pop removes the value that occurs most often. If several do, it removes the one that was added last.',
          example: {
            input: 'push 5, 7, 5, 7, 4, 5, then pop three times',
            output: '5, 7, 5',
          },
          chapter: 'stacks',
        },
        {
          slug: 'basic-calculator',
          lesson: 'Set the outer sum aside at every bracket',
          chapter: 'stacks',
        },
        {
          slug: 'sum-of-subarray-minimums',
          lesson: 'Ask in how many groups each value is the smallest',
          chapter: 'monotonic-stacks',
        },
        {
          slug: 'longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit',
          lesson: 'Know the largest and smallest of a window at all times',
          chapter: 'monotonic-deques',
        },
      ],
    },
  ],
};
