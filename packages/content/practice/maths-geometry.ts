import type { TopicPractice } from '../src/practice';

export const mathsGeometry: TopicPractice = {
  topic: 'maths-geometry',
  stages: [
    {
      title: 'Remainders and loops',
      problems: [
        {
          slug: 'greatest-common-divisor-of-strings',
          lesson: 'The GCD of two lengths',
          summary:
            'Find the longest text that gives both `str1` and `str2` when it is repeated. Return an empty text if there is none.',
          example: { input: 'str1 = "ABABAB", str2 = "ABAB"', output: '"AB"' },
          chapter: 'gcd-and-remainders',
          visualizer: 'common-divisor',
        },
        {
          slug: 'count-primes',
          lesson: 'Cross out instead of checking',
          chapter: 'gcd-and-remainders',
          visualizer: 'sieve',
        },
        {
          slug: 'happy-number',
          lesson: 'A chain of numbers can have a loop too',
          must: true,
          summary:
            'Replace a number by the sum of the squares of its digits, again and again. Does it reach 1?',
          example: { input: 'n = 19', output: 'true' },
          chapter: 'digits',
        },
      ],
    },
    {
      title: 'Digit by digit',
      problems: [
        {
          slug: 'palindrome-number',
          lesson: 'Turn half of a number around',
          summary: 'Does a number read the same from both sides? Try it without using a text.',
          example: { input: 'x = 121', output: 'true' },
          chapter: 'digits',
        },
        {
          slug: 'reverse-integer',
          lesson: 'Check for overflow before it happens',
          summary:
            'Turn the digits of a number round. Return 0 if the result needs more than 32 bits.',
          example: { input: 'x = -123', output: '-321' },
          chapter: 'digits',
        },
        {
          slug: 'plus-one',
          lesson: 'A carry that may run off the end',
          must: true,
          summary: 'A large number is given as a list of digits. Add one.',
          example: { input: 'digits = [1, 2, 9]', output: '[1, 3, 0]' },
          chapter: 'digits',
        },
        {
          slug: 'multiply-strings',
          lesson: 'Where does each product of digits belong?',
          must: true,
          summary:
            'Multiply two numbers that are given as texts, without turning them into numbers.',
          example: { input: 'num1 = "123", num2 = "456"', output: '"56088"' },
          chapter: 'digits',
          visualizer: 'multiply-digits',
        },
        {
          slug: 'pascals-triangle',
          lesson: 'Each row from the one above',
          summary:
            'Build the first rows of a triangle in which each number is the sum of the two above it.',
          example: {
            input: 'numRows = 4',
            output: '[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]',
          },
          chapter: 'digits',
        },
      ],
    },
    {
      title: 'Other ways to write a number',
      problems: [
        {
          slug: 'roman-to-integer',
          lesson: 'Look at the next one before you add',
          must: true,
          summary: 'Turn a Roman number into an ordinary one.',
          example: { input: 's = "MCMXCIV"', output: '1994' },
          chapter: 'digits',
        },
        {
          slug: 'excel-sheet-column-title',
          lesson: 'Counting without a zero',
          summary: 'Turn a column number into its name in a spreadsheet: A, B, …, Z, AA, AB.',
          example: { input: 'columnNumber = 28', output: '"AB"' },
          chapter: 'digits',
        },
        {
          slug: 'integer-to-english-words',
          lesson: 'Three digits at a time',
          chapter: 'digits',
        },
        {
          slug: 'fraction-to-recurring-decimal',
          lesson: 'When a remainder comes back, so do the digits',
          chapter: 'gcd-and-remainders',
        },
      ],
    },
    {
      title: 'Points',
      problems: [
        {
          slug: 'detect-squares',
          lesson: 'One diagonal fixes the other two corners',
          must: true,
          summary:
            'Points are added one by one. For a given point, count the squares with straight sides that it forms with three others.',
          example: {
            input: 'add (3, 10), (11, 2), (3, 2), then count (11, 10)',
            output: '1',
          },
          chapter: 'basic-geometry',
        },
        {
          slug: 'max-points-on-a-line',
          lesson: 'An exact key for a slope',
          summary: 'How many of the points lie on one line, at most?',
          example: {
            input: 'points = [[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]]',
            output: '4',
          },
          chapter: 'basic-geometry',
        },
      ],
    },
  ],
};
