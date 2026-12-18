import type { TopicPractice } from '../src/practice';

export const dpGridsStrings: TopicPractice = {
  topic: 'dp-grids-strings',
  stages: [
    {
      title: 'Walk through a grid',
      problems: [
        {
          slug: 'unique-paths',
          lesson: 'From above plus from the left',
          must: true,
          summary:
            'A robot moves only right or down through an `m × n` grid. In how many ways can it get from corner to corner?',
          example: { input: 'm = 3, n = 7', output: '28' },
          chapter: 'grids',
        },
        {
          slug: 'unique-paths-ii',
          lesson: 'Blocked cells contribute zero ways to their neighbours',
          summary: 'The same robot, but squares with a 1 are closed.',
          example: { input: 'obstacleGrid = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]', output: '2' },
          chapter: 'grids',
        },
        {
          slug: 'minimum-path-sum',
          lesson: 'Pay the cell plus the cheaper of coming from above or the left',
          summary: 'Each square has a cost. Return the cheapest way, moving only right or down.',
          example: { input: 'grid = [[1, 3, 1], [1, 5, 1], [4, 2, 1]]', output: '7' },
          chapter: 'grids',
          visualizer: 'cheapest-path',
        },
        {
          slug: 'triangle',
          lesson: 'From the bottom up there is no edge to worry about',
          summary:
            'Numbers form a triangle. From each one you can go down to one of the two below it. Return the smallest sum from top to bottom.',
          example: { input: 'triangle = [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]', output: '11' },
          chapter: 'grids',
        },
        {
          slug: 'maximal-square',
          lesson: 'A square is as big as its weakest neighbour allows',
          must: true,
          summary: 'Return the area of the largest square that holds only ones.',
          example: {
            input:
              'matrix = [["1", "0", "1", "0", "0"], ["1", "0", "1", "1", "1"], ["1", "1", "1", "1", "1"], ["1", "0", "0", "1", "0"]]',
            output: '4',
          },
          chapter: 'grids',
        },
        { slug: 'dungeon-game', lesson: 'Work back from the goal', chapter: 'grids' },
        {
          slug: 'longest-increasing-path-in-a-matrix',
          lesson: 'The heights give the order, so no visited set',
          summary:
            'You may step to a neighbour with a larger number, in all four directions. Return the length of the longest way.',
          example: { input: 'matrix = [[9, 9, 4], [6, 6, 8], [2, 1, 1]]', output: '4' },
          chapter: 'grids',
        },
      ],
    },
    {
      title: 'Two texts',
      problems: [
        {
          slug: 'longest-common-subsequence',
          lesson: 'Two positions, one table',
          must: true,
          summary:
            'Cross out letters in both texts until the same is left. Return how many letters can stay at most.',
          example: { input: 'text1 = "abcde", text2 = "ace"', output: '3' },
          chapter: 'two-strings',
          visualizer: 'common-letters',
        },
        {
          slug: 'edit-distance',
          lesson: 'Three edits are three neighbours in the table',
          must: true,
          summary:
            'Turn one word into another by inserting, deleting and replacing letters. Return the smallest number of edits.',
          example: { input: 'word1 = "horse", word2 = "ros"', output: '3' },
          chapter: 'two-strings',
          visualizer: 'edit-distance',
        },
        {
          slug: 'distinct-subsequences',
          lesson: 'Use this letter or wait for a later one',
          summary: 'In how many ways can `t` be found inside `s`, in order and with gaps?',
          example: { input: 's = "rabbbit", t = "rabbit"', output: '3' },
          chapter: 'two-strings',
        },
        {
          slug: 'interleaving-string',
          lesson: 'Two positions already tell you the third',
          summary: 'Can `s1` and `s2` be woven into `s3`, each keeping the order of its letters?',
          example: { input: 's1 = "aabcc", s2 = "dbbca", s3 = "aadbbcbcac"', output: 'true' },
          chapter: 'two-strings',
        },
        {
          slug: 'wildcard-matching',
          lesson: 'A star takes one more letter or none',
          chapter: 'two-strings',
        },
        {
          slug: 'regular-expression-matching',
          lesson: 'A star uses a letter or ends',
          summary:
            'In a pattern, `.` fits any letter, and `x*` fits any number of `x`, even none. Does the pattern fit the whole text?',
          example: { input: 's = "aab", p = "c*a*b"', output: 'true' },
          chapter: 'two-strings',
        },
      ],
    },
    {
      title: 'Palindromes',
      problems: [
        {
          slug: 'longest-palindromic-substring',
          lesson: 'Grow from every centre',
          must: true,
          summary: 'Return the longest piece of a text that reads the same from both sides.',
          example: { input: 's = "cbbd"', output: '"bb"' },
          chapter: 'palindromes',
          visualizer: 'grow-from-centre',
        },
        {
          slug: 'palindromic-substrings',
          lesson: 'The same growth, but count',
          summary: 'How many pieces of a text are palindromes? Count each place separately.',
          example: { input: 's = "aaa"', output: '6' },
          chapter: 'palindromes',
          visualizer: 'grow-from-centre',
        },
        {
          slug: 'longest-palindromic-subsequence',
          lesson: 'Match both ends to add two, or drop whichever end leaves more',
          summary: 'Letters may be dropped. How long is the longest palindrome that can be left?',
          example: { input: 's = "bbbab"', output: '4' },
          chapter: 'palindromes',
        },
      ],
    },
    {
      title: 'In the bag or not',
      problems: [
        {
          slug: 'knapsack-01',
          lesson: 'Each thing once: fill the row backwards',
          chapter: 'knapsack',
          visualizer: 'pack-the-bag',
        },
        {
          slug: 'knapsack-unbounded',
          lesson: 'As often as you like: fill it forwards',
          chapter: 'knapsack',
        },
        {
          slug: 'partition-equal-subset-sum',
          lesson: 'Which sums can be reached?',
          must: true,
          summary: 'Can the numbers be split into two groups with the same sum?',
          example: { input: 'nums = [1, 5, 11, 5]', output: 'true' },
          chapter: 'knapsack',
        },
        {
          slug: 'target-sum',
          lesson: 'Plus and minus become one sum to reach',
          summary:
            'Put a plus or a minus in front of each number. In how many ways do you get the target?',
          example: { input: 'nums = [1, 1, 1, 1, 1], target = 3', output: '5' },
          chapter: 'knapsack',
        },
        {
          slug: 'last-stone-weight-ii',
          lesson: 'Split into two halves as equal as possible',
          summary:
            'Two stones crash, and the difference of their weights is left. Repeat until at most one is left. How light can it be?',
          example: { input: 'stones = [2, 7, 4, 1, 8, 1]', output: '1' },
          chapter: 'knapsack',
        },
        {
          slug: 'coin-change-ii',
          lesson: 'Count combinations by going coin by coin',
          must: true,
          summary:
            'In how many ways can an amount be paid? Each coin can be used as often as you like, and the order does not count.',
          example: { input: 'amount = 5, coins = [1, 2, 5]', output: '4' },
          chapter: 'knapsack',
        },
        {
          slug: 'combination-sum-iv',
          lesson: 'The order of the loops decides what you count',
          summary: 'The same with numbers and a target, but different orders count separately.',
          example: { input: 'nums = [1, 2, 3], target = 4', output: '7' },
          chapter: 'knapsack',
        },
        {
          slug: 'ones-and-zeroes',
          lesson: 'A bag with two limits',
          summary:
            'Each text is made of zeros and ones. Choose as many as possible, with at most `m` zeros and `n` ones in all.',
          example: {
            input: 'strs = ["10", "0001", "111001", "1", "0"], m = 5, n = 3',
            output: '4',
          },
          chapter: 'knapsack',
        },
      ],
    },
  ],
};
