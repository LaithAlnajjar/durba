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
      ],
    },
  ],
};
