import type { TopicPractice } from '../src/practice';

export const spanningTrees: TopicPractice = {
  topic: 'spanning-trees',
  stages: [
    {
      title: 'Connect everything cheaply',
      problems: [
        {
          slug: 'prim',
          lesson: 'One network that grows from any node',
          chapter: 'prim',
          visualizer: 'prim',
        },
        {
          slug: 'kruskal',
          lesson: 'Sorted edges and Union-Find',
          chapter: 'kruskal',
          visualizer: 'kruskal',
        },
        {
          slug: 'min-cost-to-connect-all-points',
          lesson: 'Always add the cheapest link to something new',
          must: true,
          summary:
            'Connect all points on a map. A link costs the distance between its ends, counted along the streets: `|x1 - x2| + |y1 - y2|`. Return the smallest total.',
          example: { input: 'points = [[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]', output: '20' },
          chapter: 'prim',
          visualizer: 'prim',
        },
        {
          slug: 'optimize-water-distribution-in-a-village',
          lesson: 'A node that is not there makes wells into pipes',
          chapter: 'kruskal',
        },
      ],
    },
    {
      title: 'Which edges matter?',
      problems: [
        {
          slug: 'remove-max-number-of-edges-to-keep-graph-fully-traversable',
          lesson: 'Shared edges first, for two graphs at once',
          summary:
            'Edges can be used by Alice, by Bob, or by both. Remove as many as possible, so that each of them can still reach every node. Return that number, or -1.',
          example: {
            input:
              'n = 4, edges = [[3, 1, 2], [3, 2, 3], [1, 1, 3], [1, 2, 4], [1, 1, 2], [2, 3, 4]]',
            output: '2',
          },
          chapter: 'kruskal',
        },
        {
          slug: 'find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree',
          lesson: 'Leave an edge out, or force it in',
          summary:
            'Find the edges that are in every cheapest spanning tree, and those that are in some but not all of them.',
          example: {
            input: 'n = 4, edges = [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 1]]',
            output: '[[], [0, 1, 2, 3]]',
          },
          chapter: 'kruskal',
        },
      ],
    },
    {
      title: 'Every edge once',
      problems: [
        {
          slug: 'reconstruct-itinerary',
          lesson: 'Write the airport down when no ticket is left',
          must: true,
          summary:
            'Use every plane ticket exactly once, starting at JFK. If there are several journeys, return the one that comes first in the alphabet.',
          example: {
            input: 'tickets = [["MUC", "LHR"], ["JFK", "MUC"], ["SFO", "SJC"], ["LHR", "SFO"]]',
            output: '["JFK", "MUC", "LHR", "SFO", "SJC"]',
          },
          chapter: 'eulerian-paths',
          visualizer: 'every-edge-once',
        },
        {
          slug: 'valid-arrangement-of-pairs',
          lesson: 'Make the pairs edges, not nodes',
          chapter: 'eulerian-paths',
          visualizer: 'every-edge-once',
        },
      ],
    },
  ],
};
