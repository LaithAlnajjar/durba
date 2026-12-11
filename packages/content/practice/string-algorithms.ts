import type { TopicPractice } from '../src/practice';

export const stringAlgorithms: TopicPractice = {
  topic: 'string-algorithms',
  stages: [
    {
      title: 'Never read twice',
      problems: [
        {
          slug: 'find-the-index-of-the-first-occurrence-in-a-string',
          lesson: 'What a failed match already tells you',
          must: true,
          summary: 'Return the first place at which `needle` appears in `haystack`, or -1.',
          example: { input: 'haystack = "sadbutsad", needle = "sad"', output: '0' },
          chapter: 'kmp',
          visualizer: 'find-pattern',
        },
        {
          slug: 'repeated-substring-pattern',
          lesson: 'A text that fits onto itself after a shift',
          chapter: 'kmp',
          visualizer: 'prefix-lengths',
        },
        {
          slug: 'shortest-palindrome',
          lesson: 'How much of the beginning reads the same backwards?',
          chapter: 'kmp',
          visualizer: 'prefix-lengths',
        },
      ],
    },
    {
      title: 'A key that rolls',
      problems: [
        {
          slug: 'repeated-dna-sequences',
          lesson: 'A key that rolls along with the window',
          must: true,
          summary: 'Which pieces of 10 letters appear more than once in a DNA text?',
          example: {
            input: 's = "AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT"',
            output: '["AAAAACCCCC", "CCCCCAAAAA"]',
          },
          chapter: 'rolling-hash',
          visualizer: 'rolling-hash',
        },
      ],
    },
  ],
};
