import type { TopicPractice } from '../src/practice';

export const rangeTrees: TopicPractice = {
  topic: 'range-trees',
  stages: [
    {
      title: 'Sums that change',
      problems: [
        {
          slug: 'range-sum-query-mutable',
          lesson: 'Prefix sums that survive a change',
          must: true,
          chapter: 'fenwick-trees',
          visualizer: 'sum-blocks',
        },
        {
          slug: 'count-of-smaller-numbers-after-self',
          lesson: 'A tree over the values instead of the places',
          chapter: 'fenwick-trees',
        },
      ],
    },
    {
      title: 'Any range, any question',
      problems: [
        {
          slug: 'design-segment-tree',
          lesson: 'Halve the range on the way down and combine children on the way up',
          must: true,
          chapter: 'segment-trees',
          visualizer: 'smallest-in-range',
        },
        {
          slug: 'longest-increasing-subsequence-ii',
          lesson: 'A tree finds the best earlier ending in a range',
          chapter: 'segment-trees',
        },
      ],
    },
  ],
};
