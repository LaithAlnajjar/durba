import type { TopicPractice } from '../src/practice';

export const binarySearch: TopicPractice = {
  topic: 'binary-search',
  stages: [
    {
      title: 'Fundamentals',
      problems: [
        {
          slug: 'binary-search',
          lesson: 'Three lines that have to fit together',
          must: true,
          summary: 'Return the position of a value in a sorted list, or -1 if it isn’t there.',
          example: {
            input: 'nums = [2, 5, 8, 12, 16, 23, 38], target = 23',
            output: '5',
          },
          chapter: 'the-classic-search',
          visualizer: 'binary-search',
        },
        {
          slug: 'search-insert-position',
          lesson: 'The first yes, in its purest form',
          must: true,
          summary:
            'Return the position of a value in a sorted list, or the position where it would have to be inserted.',
          example: { input: 'nums = [1, 3, 5, 8], target = 4', output: '2' },
          chapter: 'finding-boundaries',
          visualizer: 'first-at-least',
        },
        {
          slug: 'sqrtx',
          lesson: 'No list, only a question about numbers',
          summary:
            'Return the square root of a whole number, rounded down, without a built-in function for it.',
          example: { input: 'x = 10', output: '3', why: '3 × 3 = 9, and 4 × 4 is already 16.' },
          chapter: 'finding-boundaries',
        },
        {
          slug: 'search-a-2d-matrix',
          lesson: 'Read a grid as one long list',
          must: true,
          summary:
            'In a grid, each row is sorted and starts with a larger value than the row before ended with. Decide whether a value is in it.',
          example: {
            input: 'matrix = [[1, 3, 5], [7, 10, 12], [20, 21, 30]], target = 10',
            output: 'true',
          },
          chapter: 'the-classic-search',
        },
      ],
    },
    {
      title: 'The patterns',
      problems: [
        {
          slug: 'find-first-and-last-position-of-element-in-sorted-array',
          lesson: 'Two questions, one template',
          must: true,
          summary:
            'Return the first and the last position of a value in a sorted list with repeats, or [-1, -1] if it isn’t there.',
          example: { input: 'nums = [1, 3, 5, 5, 5, 8, 9], target = 5', output: '[2, 4]' },
          chapter: 'finding-boundaries',
          visualizer: 'first-at-least',
        },
        {
          slug: 'koko-eating-bananas',
          lesson: 'Search among the possible answers',
          must: true,
          summary:
            'Each hour you eat up to s bananas from one pile. Return the smallest s with which all piles are gone within h hours.',
          example: {
            input: 'piles = [3, 6, 7, 11], h = 8',
            output: '4',
            why: '1 + 2 + 2 + 3 = 8 hours.',
          },
          chapter: 'searching-on-the-answer',
          visualizer: 'slowest-speed',
        },
        {
          slug: 'find-minimum-in-rotated-sorted-array',
          lesson: 'Compare with the last value',
          must: true,
          summary:
            'A sorted list without repeats was rotated. Return its smallest value in logarithmic time.',
          example: { input: 'nums = [12, 15, 18, 21, 2, 5, 7, 9]', output: '2' },
          chapter: 'rotated-arrays',
        },
        {
          slug: 'search-in-rotated-sorted-array',
          lesson: 'One half is always in order',
          must: true,
          summary:
            'Return the position of a value in a rotated sorted list without repeats, or -1.',
          example: { input: 'nums = [12, 15, 18, 21, 2, 5, 7, 9], target = 7', output: '6' },
          chapter: 'rotated-arrays',
          visualizer: 'search-rotated',
        },
        {
          slug: 'time-based-key-value-store',
          lesson: 'The last entry that is not too late',
          must: true,
          summary:
            'Build a store that saves values for a key together with a time. Asked for a key and a time, it returns the latest value saved at or before that time.',
          example: {
            input: 'set door → open at 1, set door → shut at 4, get door at 3',
            output: '"open"',
          },
          chapter: 'finding-boundaries',
        },
        {
          slug: 'find-peak-element',
          lesson: 'A direction is enough, you don’t need order',
          summary:
            'Neighbouring values are never equal. Return the position of any value that is larger than its neighbours.',
          example: { input: 'nums = [1, 2, 3, 1]', output: '2' },
          chapter: 'rotated-arrays',
        },
        {
          slug: 'capacity-to-ship-packages-within-d-days',
          lesson: 'A larger ship never needs more days',
          summary:
            'Packages are shipped in order. Return the smallest capacity with which a ship gets all of them across within a number of days.',
          example: {
            input: 'weights = [3, 2, 2, 4, 1, 4], days = 3',
            output: '6',
            why: '3, 2, then 2, 4, then 1, 4.',
          },
          chapter: 'searching-on-the-answer',
        },
        {
          slug: 'kth-missing-positive-number',
          lesson: 'Count what is missing up to each position',
          chapter: 'finding-boundaries',
        },
      ],
    },
    {
      title: 'Harder',
      problems: [
        {
          slug: 'search-in-rotated-sorted-array-ii',
          lesson: 'What repeated values destroy',
          summary: 'Decide whether a value is in a rotated sorted list that may hold repeats.',
          example: { input: 'nums = [1, 0, 1, 1, 1], target = 0', output: 'true' },
          chapter: 'rotated-arrays',
        },
        {
          slug: 'split-array-largest-sum',
          lesson: 'Binary search the maximum part sum and greedily count parts',
          summary:
            'Cut a list into k parts so that the largest sum of a part is as small as possible. Return that sum.',
          example: {
            input: 'nums = [7, 2, 5, 10, 8], k = 2',
            output: '18',
            why: '7 + 2 + 5 = 14 and 10 + 8 = 18.',
          },
          chapter: 'searching-on-the-answer',
        },
        {
          slug: 'median-of-two-sorted-arrays',
          lesson: 'Search for the cut, not for the value',
          must: true,
          summary: 'Return the median of all values in two sorted lists, in logarithmic time.',
          example: {
            input: 'nums1 = [1, 2], nums2 = [3, 4]',
            output: '2.5',
            why: 'The two middle values are 2 and 3.',
          },
          chapter: 'searching-on-the-answer',
        },
        {
          slug: 'random-pick-with-weight',
          lesson: 'Running totals turn chance into a search',
          chapter: 'finding-boundaries',
        },
        {
          slug: 'kth-smallest-element-in-a-sorted-matrix',
          lesson: 'Search over values and count how many are below',
          chapter: 'searching-on-the-answer',
        },
      ],
    },
  ],
};
