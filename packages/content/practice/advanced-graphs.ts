import type { TopicPractice } from '../src/practice';

export const advancedGraphs: TopicPractice = {
  topic: 'advanced-graphs',
  stages: [
    {
      title: 'Weak points',
      problems: [
        {
          slug: 'critical-connections-in-a-network',
          lesson: 'An edge on no circle is a bridge',
          must: true,
          chapter: 'bridges',
          visualizer: 'weak-links',
        },
        {
          slug: 'minimum-number-of-days-to-disconnect-island',
          lesson: 'Zero if already split, one if an articulation point exists, otherwise two',
          chapter: 'bridges',
        },
      ],
    },
  ],
};
