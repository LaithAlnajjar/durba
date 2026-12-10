import type { TopicPractice } from '../src/practice';

export const hashing: TopicPractice = {
  topic: 'hashing',
  stages: [
    {
      title: 'Fundamentals',
      problems: [
        {
          slug: 'contains-duplicate',
          lesson: 'Ask "have I seen this?" before storing',
          must: true,
          summary: 'Decide whether any value in a list of numbers appears more than once.',
          example: { input: 'nums = [4, 7, 1, 7]', output: 'true', why: '7 appears twice.' },
          chapter: 'how-a-hash-map-finds-things',
          visualizer: 'has-duplicate',
        },
        {
          slug: 'two-sum',
          lesson: 'Work out the partner you need and look it up',
          must: true,
          summary:
            'Find the two numbers in a list that add up to a target and return their positions. There is exactly one such pair.',
          example: {
            input: 'nums = [8, 3, 11, 4, 6], target = 10',
            output: '[3, 4]',
            why: '4 + 6 = 10.',
          },
          chapter: 'how-a-hash-map-finds-things',
          visualizer: 'two-sum',
        },
        {
          slug: 'valid-anagram',
          lesson: 'Count up for one word and down for the other',
          must: true,
          summary: 'Decide whether one word is a rearrangement of the letters of another.',
          example: { input: 's = "listen", t = "silent"', output: 'true' },
          chapter: 'counting',
        },
        {
          slug: 'design-hash-table',
          lesson: 'Buckets, collisions and growing, in your own code',
          summary:
            'Build a map from whole numbers to whole numbers without using the one your language has. It needs to add, find and remove keys, and grow when it gets full.',
          example: {
            input: '4 buckets, then put 1 → 10 and 5 → 20, then get 5',
            output: '20',
            why: '1 and 5 share a bucket, and both must survive.',
          },
          chapter: 'how-a-hash-map-finds-things',
        },
      ],
    },
    {
      title: 'The patterns',
      problems: [
        {
          slug: 'group-anagrams',
          lesson: 'Find a key that all members of a group share',
          must: true,
          summary: 'Put words that are rearrangements of each other into the same group.',
          example: {
            input: 'strs = ["tea", "pot", "eat", "top", "ant"]',
            output: '[["tea", "eat"], ["pot", "top"], ["ant"]]',
          },
          chapter: 'grouping-by-a-key',
          visualizer: 'group-anagrams',
        },
        {
          slug: 'isomorphic-strings',
          lesson: 'A key for the shape of a word',
          summary:
            'Decide whether you can turn one word into another by replacing every letter with another, always in the same way. Two letters may not become the same one.',
          example: {
            input: 's = "egg", t = "add"',
            output: 'true',
            why: 'e becomes a, and g becomes d.',
          },
          chapter: 'grouping-by-a-key',
        },
        {
          slug: 'top-k-frequent-elements',
          lesson: 'Counts are small numbers, so they can be positions',
          must: true,
          summary: 'Return the k values that appear most often in a list, in any order.',
          example: { input: 'nums = [7, 4, 7, 9, 4, 7], k = 2', output: '[7, 4]' },
          chapter: 'counting',
          visualizer: 'top-k-frequent',
        },
        {
          slug: 'majority-element',
          lesson: 'Cancel out pairs and the majority is left',
          summary:
            'One value fills more than half of a list. Find it, if you can with constant memory.',
          example: { input: 'nums = [2, 5, 5, 2, 5]', output: '5' },
          chapter: 'counting',
        },
        {
          slug: 'longest-consecutive-sequence',
          lesson: 'Count only from the start of a run',
          must: true,
          summary:
            'Find how many numbers the longest run of consecutive values has. The numbers can be anywhere in the list. Use linear time.',
          example: {
            input: 'nums = [12, 4, 30, 3, 5, 13, 2]',
            output: '4',
            why: 'The run is 2, 3, 4, 5.',
          },
          chapter: 'how-a-hash-map-finds-things',
          visualizer: 'longest-consecutive',
        },
        {
          slug: 'valid-sudoku',
          lesson: 'Store three facts per cell, and find the box with a division',
          must: true,
          summary:
            'Check a partly filled sudoku board: no digit may appear twice in a row, a column or a 3 by 3 box. It doesn’t have to be solvable.',
          example: {
            input: 'a board with a 7 at row 3, column 3 and a 7 at row 5, column 5',
            output: 'false',
            why: 'Both are in the middle box.',
          },
          chapter: 'composite-keys',
        },
      ],
    },
    {
      title: 'Harder',
      problems: [
        {
          slug: 'number-of-pairs-of-interchangeable-rectangles',
          lesson: 'Reduce a fraction to get an exact key',
          summary:
            'You get the width and height of many rectangles. Count the pairs that have the same proportions.',
          example: {
            input: 'rectangles = [[2, 4], [3, 6], [5, 5]]',
            output: '1',
            why: '2 by 4 and 3 by 6 have the same shape.',
          },
          chapter: 'composite-keys',
        },
        {
          slug: 'brick-wall',
          lesson: 'Count where the gaps line up',
          summary:
            'A wall is made of rows of bricks, all equally wide in total. Draw a straight line from top to bottom, not along the outer edges, and cross as few bricks as possible. Return how many you cross.',
          example: {
            input: 'wall = [[1, 2], [2, 1], [1, 1, 1]]',
            output: '1',
            why: 'After width 1, two of the three rows have a gap.',
          },
          chapter: 'counting',
        },
        {
          slug: 'insert-delete-getrandom-o1',
          lesson: 'A map for positions plus a list for random access',
          summary:
            'Build a collection that can add a value, remove a value and return a random member, each in constant time.',
          example: {
            input: 'insert 4, insert 9, remove 4, get random',
            output: '9',
            why: '9 is the only one left.',
          },
          chapter: 'how-a-hash-map-finds-things',
        },
      ],
    },
  ],
};
