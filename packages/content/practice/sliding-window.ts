import type { TopicPractice } from '../src/practice';

export const slidingWindow: TopicPractice = {
  topic: 'sliding-window',
  stages: [
    {
      title: 'Fundamentals',
      problems: [
        {
          slug: 'number-of-sub-arrays-of-size-k-and-average-greater-than-or-equal-to-threshold',
          lesson: 'One in, one out',
          summary:
            'Count the stretches of exactly k numbers whose average reaches at least a given value.',
          example: {
            input: 'arr = [4, 2, 1, 7, 8, 1, 2], k = 3, threshold = 4',
            output: '2',
            why: '1, 7, 8 and 7, 8, 1 both add up to 16, so their average is above 5.',
          },
          chapter: 'fixed-windows',
          visualizer: 'best-window-sum',
        },
        {
          slug: 'contains-duplicate-ii',
          lesson: 'Keep a set of the last k values',
          must: true,
          summary: 'Decide whether some value appears twice, at most k positions apart.',
          example: { input: 'nums = [4, 1, 2, 4], k = 3', output: 'true' },
          chapter: 'fixed-windows',
        },
        {
          slug: 'longest-substring-without-repeating-characters',
          lesson: 'Grow on the right, repair on the left',
          must: true,
          summary:
            'Find the length of the longest stretch of a text in which no character repeats.',
          example: { input: 's = "lantern"', output: '6', why: 'The stretch is "lanter".' },
          chapter: 'variable-windows',
          visualizer: 'longest-unique',
        },
        {
          slug: 'minimum-size-subarray-sum',
          lesson: 'Shrink while it still works',
          must: true,
          summary:
            'In a list of positive numbers, find the length of the shortest stretch that adds up to at least a target. Return 0 if there is none.',
          example: {
            input: 'target = 8, nums = [2, 1, 5, 2, 4, 3]',
            output: '3',
            why: 'The first such stretch is 2, 1, 5. No two neighbours reach 8.',
          },
          chapter: 'variable-windows',
          visualizer: 'shortest-with-sum',
        },
      ],
    },
    {
      title: 'The patterns',
      problems: [
        {
          slug: 'permutation-in-string',
          lesson: 'A hidden fixed length, and counts to compare',
          must: true,
          summary:
            'Decide whether one text contains a rearrangement of another, with its letters side by side.',
          example: {
            input: 's1 = "abc", s2 = "eidbaco"',
            output: 'true',
            why: '"bac" is inside.',
          },
          chapter: 'fixed-windows',
        },
        {
          slug: 'find-all-anagrams-in-a-string',
          lesson: 'The same window, but note every hit',
          summary:
            'Return every position where a rearrangement of a given word starts inside a text.',
          example: { input: 's = "cbaebabacd", p = "abc"', output: '[0, 6]' },
          chapter: 'fixed-windows',
        },
        {
          slug: 'longest-repeating-character-replacement',
          lesson: 'Work out what a window would cost',
          must: true,
          summary:
            'You may change up to k letters of a text. Return the length of the longest run of one repeated letter you can get.',
          example: {
            input: 's = "AABABBA", k = 1',
            output: '4',
            why: 'Change the B in "AABA".',
          },
          chapter: 'variable-windows',
        },
        {
          slug: 'fruit-into-baskets',
          lesson: 'Longest window with at most two different values',
          summary:
            'Find the longest stretch of a list that contains at most two different values, and return its length.',
          example: {
            input: 'fruits = [1, 2, 3, 2, 2]',
            output: '4',
            why: 'The stretch is 2, 3, 2, 2.',
          },
          chapter: 'variable-windows',
        },
        {
          slug: 'frequency-of-the-most-frequent-element',
          lesson: 'Sort, and the group becomes a window',
          summary:
            'Adding 1 to a number is one step, and you have k steps. Return how many equal numbers you can end up with.',
          example: {
            input: 'nums = [1, 4, 8, 3], k = 4',
            output: '3',
            why: 'Raise 1 and 3 to 4. That takes 3 + 1 steps.',
          },
          chapter: 'counting-with-at-most-k',
        },
        {
          slug: 'max-consecutive-ones-iii',
          lesson: 'Turn "flip at most k" into "a window with at most k zeros"',
          must: true,
          chapter: 'variable-windows',
        },
        {
          slug: 'subarray-product-less-than-k',
          lesson: 'Count the windows that end here',
          chapter: 'counting-with-at-most-k',
        },
      ],
    },
    {
      title: 'Harder',
      problems: [
        {
          slug: 'minimum-window-substring',
          lesson: 'One number tells you whether everything is inside',
          must: true,
          summary:
            'Return the shortest stretch of a text that contains every letter of another text, including repeats. Return an empty text if there is none.',
          example: {
            input: 's = "acbbaca", t = "aab"',
            output: '"baca"',
            why: 'It holds two a’s and a b.',
          },
          chapter: 'variable-windows',
          visualizer: 'minimum-window',
        },
        {
          slug: 'subarrays-with-k-different-integers',
          lesson: 'Exactly k is at most k minus at most k - 1',
          must: true,
          chapter: 'counting-with-at-most-k',
        },
      ],
    },
  ],
};
