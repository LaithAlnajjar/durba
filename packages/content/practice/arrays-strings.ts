import type { TopicPractice } from '../src/practice';

export const arraysStrings: TopicPractice = {
  topic: 'arrays-strings',
  stages: [
    {
      title: 'Build the tools yourself',
      problems: [
        {
          slug: 'design-dynamic-array',
          lesson: 'Grow by doubling and keep the real size apart from the room',
          must: true,
          summary:
            'Build a list that grows, using only arrays of a fixed size. It needs to read, write, add and remove at the end, double its room when full, and report its size and its room.',
          example: {
            input: 'room 1, then add 4, add 7, add 2',
            output: 'size 3, room 4',
            why: 'The room doubles from 1 to 2 to 4.',
          },
          chapter: 'dynamic-arrays',
          visualizer: 'growing-array',
        },
        {
          slug: 'insertion-sort',
          lesson: 'The left part is always in order',
          summary:
            'Sort a list by taking each item and sliding it into its place among the items before it.',
          example: { input: 'nums = [5, 2, 8, 1, 6]', output: '[1, 2, 5, 6, 8]' },
          chapter: 'sorting-and-comparators',
          visualizer: 'insertion-sort',
        },
        {
          slug: 'merge-sort',
          lesson: 'Split in half, sort each half, merge',
          must: true,
          summary:
            'Sort a list by cutting it in half, sorting both halves the same way and merging them.',
          example: { input: 'nums = [5, 2, 8, 1, 6]', output: '[1, 2, 5, 6, 8]' },
          chapter: 'sorting-and-comparators',
          visualizer: 'merge-sorted',
        },
        {
          slug: 'quick-sort',
          lesson: 'A partition puts one value in its final place',
          summary:
            'Sort a list in place. Pick a pivot, move smaller values to its left and larger ones to its right, then sort both sides.',
          example: { input: 'nums = [5, 2, 8, 1, 6]', output: '[1, 2, 5, 6, 8]' },
          chapter: 'sorting-and-comparators',
        },
      ],
    },
    {
      title: 'The patterns',
      problems: [
        {
          slug: 'merge-sorted-array',
          lesson: 'Fill from the free side',
          must: true,
          summary:
            'Two lists are sorted. The first has enough empty places at its end to hold the second. Merge the second into the first so that it stays sorted.',
          example: {
            input: 'nums1 = [2, 5, 9, 0, 0, 0], m = 3, nums2 = [1, 6, 8], n = 3',
            output: 'nums1 becomes [1, 2, 5, 6, 8, 9]',
          },
          chapter: 'dynamic-arrays',
        },
        {
          slug: 'rotate-array',
          lesson: 'Three reversals move a block',
          summary:
            'Move every item of a list k places to the right. Items that fall off the end come back at the front. Change the list itself.',
          example: { input: 'nums = [1, 2, 3, 4, 5], k = 2', output: '[4, 5, 1, 2, 3]' },
          chapter: 'dynamic-arrays',
        },
        {
          slug: 'find-all-numbers-disappeared-in-an-array',
          lesson: 'Positions can stand for values',
          summary:
            'A list of length n holds numbers from 1 to n, and some appear more than once. Return every number from 1 to n that is missing.',
          example: { input: 'nums = [3, 1, 3, 5, 1]', output: '[2, 4]' },
          chapter: 'dynamic-arrays',
        },
        {
          slug: 'longest-common-prefix',
          lesson: 'Compare column by column and stop early',
          summary: 'Return the longest beginning that all the given words have in common.',
          example: { input: 'strs = ["street", "strong", "strap"]', output: '"str"' },
          chapter: 'building-strings',
        },
        {
          slug: 'encode-and-decode-strings',
          lesson: 'Write the length before each piece',
          must: true,
          summary:
            'Turn a list of strings into one string, and turn that string back into exactly the same list. The strings may contain any character.',
          example: {
            input: '["a,b", "", "5#x"]',
            output: 'the same list, after packing and unpacking',
          },
          chapter: 'building-strings',
        },
        {
          slug: 'largest-number',
          lesson: 'Compare two items by trying both orders',
          summary:
            'Put a list of whole numbers in the order that forms the largest number when you write them one after another. Return it as text.',
          example: { input: 'nums = [3, 30, 34, 5, 9]', output: '"9534330"' },
          chapter: 'sorting-and-comparators',
        },
        {
          slug: 'rotate-image',
          lesson: 'Flip over the diagonal, then reverse each row',
          must: true,
          summary: 'Turn a square matrix a quarter to the right, without using a second matrix.',
          example: {
            input: 'matrix = [[1, 2], [3, 4]]',
            output: '[[3, 1], [4, 2]]',
          },
          chapter: 'matrix-manipulation',
          visualizer: 'rotate-image',
        },
        {
          slug: 'spiral-matrix',
          lesson: 'Four walls that close in',
          must: true,
          summary:
            'Return all values of a matrix in spiral order: along the top, down the right, back along the bottom, up the left, then inwards.',
          example: {
            input: 'matrix = [[1, 2, 3], [4, 5, 6]]',
            output: '[1, 2, 3, 6, 5, 4]',
          },
          chapter: 'matrix-manipulation',
          visualizer: 'spiral-order',
        },
        {
          slug: 'set-matrix-zeroes',
          lesson: 'Separate finding from writing',
          must: true,
          summary:
            'Wherever a matrix holds a 0, set the whole row and the whole column of that cell to 0. Change the matrix itself.',
          example: {
            input: 'matrix = [[1, 2, 3], [4, 0, 6], [7, 8, 9]]',
            output: '[[1, 0, 3], [0, 0, 0], [7, 0, 9]]',
          },
          chapter: 'matrix-manipulation',
        },
        {
          slug: 'next-permutation',
          lesson: 'Change as little as possible, as far right as possible',
          chapter: 'sorting-and-comparators',
        },
      ],
    },
    {
      title: 'Harder',
      problems: [
        {
          slug: 'zigzag-conversion',
          lesson: 'Follow the movement and collect one string per row',
          summary:
            'Write a text in a zigzag over a number of rows: down, then diagonally up, then down again. Return the rows read one after another.',
          example: {
            input: 's = "DARBWALK", numRows = 3',
            output: '"DWABAKRL"',
            why: 'The rows are D W, A B A K and R L.',
          },
          chapter: 'building-strings',
        },
        {
          slug: 'first-missing-positive',
          lesson: 'Only the values 1 to n matter, so the list can be its own notebook',
          summary:
            'Return the smallest whole number above 0 that is not in an unsorted list. Use linear time and no extra list.',
          example: { input: 'nums = [3, 4, -1, 1]', output: '2' },
          chapter: 'dynamic-arrays',
        },
      ],
    },
  ],
};
