import type { TopicPractice } from '../src/practice';

export const backtracking: TopicPractice = {
  topic: 'backtracking',
  stages: [
    {
      title: 'One decision at a time',
      problems: [
        {
          slug: 'subsets',
          lesson: 'Take it or leave it',
          must: true,
          summary: 'Return all subsets of a list of different numbers, in any order.',
          example: {
            input: 'nums = [4, 7, 9]',
            output: '[[], [4], [7], [9], [4, 7], [4, 9], [7, 9], [4, 7, 9]]',
          },
          chapter: 'subsets',
          visualizer: 'subsets',
        },
        {
          slug: 'letter-combinations-of-a-phone-number',
          lesson: 'One decision for each digit',
          must: true,
          summary:
            'Each digit from 2 to 9 stands for the letters on an old phone key. Return all texts that the digits can mean.',
          example: {
            input: 'digits = "23"',
            output: '["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]',
          },
          chapter: 'subsets',
        },
      ],
    },
    {
      title: 'Only forward',
      problems: [
        {
          slug: 'combination-sum',
          lesson: 'Stay on an item, or move on for good',
          must: true,
          summary:
            'Return all different groups of numbers that add up to the target. Each number may be used as often as you like.',
          example: { input: 'candidates = [2, 3, 5], target = 7', output: '[[2, 2, 3], [2, 5]]' },
          chapter: 'combinations',
          visualizer: 'combination-sum',
        },
        {
          slug: 'combinations',
          lesson: 'Stop when too few are left to choose from',
          summary: 'Return all ways to choose `k` numbers from 1 to `n`.',
          example: { input: 'n = 3, k = 2', output: '[[1, 2], [1, 3], [2, 3]]' },
          chapter: 'combinations',
        },
        {
          slug: 'palindrome-partitioning',
          lesson: 'Choose where the first piece ends',
          must: true,
          summary:
            'Cut a text into pieces that each read the same forwards and backwards. Return all ways to do it.',
          example: { input: 's = "aab"', output: '[["a", "a", "b"], ["aa", "b"]]' },
          chapter: 'combinations',
        },
        {
          slug: 'restore-ip-addresses',
          lesson: 'A fixed number of pieces, each with rules',
          summary:
            'Put three dots into a text of digits, so that each of the four parts is a number from 0 to 255 without a leading zero. Return all results.',
          example: {
            input: 's = "101023"',
            output: '["1.0.10.23", "1.0.102.3", "10.1.0.23", "10.10.2.3", "101.0.2.3"]',
          },
          chapter: 'combinations',
        },
      ],
    },
    {
      title: 'Every order',
      problems: [
        {
          slug: 'permutations',
          lesson: 'Mark what is used, and unmark it on the way back',
          must: true,
          summary: 'Return all orders of a list of different numbers.',
          example: { input: 'nums = [4, 7]', output: '[[4, 7], [7, 4]]' },
          chapter: 'permutations',
          visualizer: 'permutations',
        },
        {
          slug: 'generate-parentheses',
          lesson: 'Never start on an answer that can’t be finished',
          must: true,
          summary: 'Return all balanced texts with `n` pairs of round brackets.',
          example: { input: 'n = 2', output: '["(())", "()()"]' },
          chapter: 'permutations',
        },
      ],
    },
    {
      title: 'Repeated values',
      problems: [
        {
          slug: 'subsets-ii',
          lesson: 'Skip repeats at the same level only',
          must: true,
          summary: 'Return all different subsets of a list in which numbers can repeat.',
          example: {
            input: 'nums = [2, 1, 2]',
            output: '[[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]',
          },
          chapter: 'handling-duplicates',
          visualizer: 'subsets-with-repeats',
        },
        {
          slug: 'combination-sum-ii',
          lesson: 'Each item once, and no repeated answers',
          summary:
            'Return all different groups that add up to the target. Each item may be used once, and the list has repeats.',
          example: {
            input: 'candidates = [4, 2, 2, 1, 5, 1], target = 6',
            output: '[[1, 1, 2, 2], [1, 1, 4], [1, 5], [2, 4]]',
          },
          chapter: 'handling-duplicates',
        },
        {
          slug: 'permutations-ii',
          lesson: 'Repeats without keeping a set of answers',
          summary: 'Return all different orders of a list in which numbers can repeat.',
          example: { input: 'nums = [1, 1, 2]', output: '[[1, 1, 2], [1, 2, 1], [2, 1, 1]]' },
          chapter: 'handling-duplicates',
        },
      ],
    },
    {
      title: 'Boards and pruning',
      problems: [
        {
          slug: 'word-search',
          lesson: 'Mark the path on the board, then clear it',
          must: true,
          summary:
            'Can you spell the word by moving up, down, left and right on a board, using each square once?',
          example: {
            input: 'board = [["d", "s", "s"], ["d", "e", "e"], ["e", "d", "s"]], word = "seeds"',
            output: 'true',
          },
          chapter: 'boards-and-pruning',
          visualizer: 'word-search',
        },
        {
          slug: 'n-queens',
          lesson: 'Three sets replace checking the whole board',
          must: true,
          summary:
            'Place `n` queens on an `n` by `n` board so that none attacks another. Return all boards.',
          example: {
            input: 'n = 4',
            output: '[[".Q..", "...Q", "Q...", "..Q."], ["..Q.", "Q...", "...Q", ".Q.."]]',
          },
          chapter: 'boards-and-pruning',
          visualizer: 'n-queens',
        },
        {
          slug: 'sudoku-solver',
          lesson: 'Fill the square with the fewest options first',
          chapter: 'boards-and-pruning',
        },
        {
          slug: 'partition-to-k-equal-sum-subsets',
          lesson: 'Fill one group at a time, and cut what repeats',
          summary: 'Can the numbers be divided into `k` groups with the same sum?',
          example: { input: 'nums = [4, 3, 2, 3, 5, 2, 1], k = 4', output: 'true' },
          chapter: 'boards-and-pruning',
        },
        {
          slug: 'word-break-ii',
          lesson: 'Remember the answers for each ending',
          summary:
            'Put spaces into a text so that every part is in the dictionary. Return all ways.',
          example: {
            input: 's = "catsanddog", wordDict = ["cat", "cats", "and", "sand", "dog"]',
            output: '["cat sand dog", "cats and dog"]',
          },
          chapter: 'boards-and-pruning',
        },
      ],
    },
  ],
};
