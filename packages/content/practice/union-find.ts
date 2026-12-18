import type { TopicPractice } from '../src/practice';

export const unionFind: TopicPractice = {
  topic: 'union-find',
  stages: [
    {
      title: 'Build it once',
      problems: [
        {
          slug: 'design-union-find',
          lesson: 'Combine path halving and union by size for near-constant lookups',
          chapter: 'compression-and-rank',
          visualizer: 'shorten-the-way',
        },
        {
          slug: 'number-of-connected-components-in-an-undirected-graph',
          lesson: 'Every successful merge leaves one group fewer',
          must: true,
          summary:
            'Given `n` nodes and a list of edges without direction, count the separate parts.',
          example: { input: 'n = 5, edges = [[0, 1], [1, 2], [3, 4]]', output: '2' },
          chapter: 'find-and-union',
          visualizer: 'join-groups',
        },
        {
          slug: 'redundant-connection',
          lesson: 'The edge that joins a group to itself',
          must: true,
          summary:
            'A tree got one edge too many. Return an edge whose removal leaves a tree again. If several would do, return the last one in the input.',
          example: { input: 'edges = [[1, 2], [1, 3], [2, 3]]', output: '[2, 3]' },
          chapter: 'redundant-edges',
          visualizer: 'extra-edge',
        },
        {
          slug: 'graph-valid-tree',
          lesson: 'No loop, and everything connected',
          summary: 'Given `n` nodes and edges without direction, do they form a tree?',
          example: { input: 'n = 5, edges = [[0, 1], [0, 2], [0, 3], [1, 4]]', output: 'true' },
          chapter: 'redundant-edges',
          visualizer: 'extra-edge',
        },
      ],
    },
    {
      title: 'What belongs together?',
      problems: [
        {
          slug: 'satisfiability-of-equality-equations',
          lesson: 'First join everything, then check what must be apart',
          chapter: 'redundant-edges',
        },
        {
          slug: 'accounts-merge',
          lesson: 'Merge by shared detail, then collect',
          must: true,
          summary:
            'Each account is a name and some emails. Accounts with a common email belong to the same person. Merge them, with the emails sorted.',
          example: {
            input: 'accounts = [["Ana", "a@x", "b@x"], ["Ana", "b@x", "c@x"], ["Ana", "d@x"]]',
            output: '[["Ana", "a@x", "b@x", "c@x"], ["Ana", "d@x"]]',
          },
          chapter: 'redundant-edges',
        },
        {
          slug: 'most-stones-removed-with-same-row-or-column',
          lesson: 'Rows and columns are the meeting points',
          chapter: 'redundant-edges',
        },
        {
          slug: 'greatest-common-divisor-traversal',
          lesson: 'Join numbers through their prime factors',
          summary:
            'You can move between two positions if their numbers share a divisor above 1. Can you get from every position to every other?',
          example: { input: 'nums = [2, 3, 6]', output: 'true' },
          chapter: 'redundant-edges',
        },
      ],
    },
    {
      title: 'Groups that grow over time',
      problems: [
        {
          slug: 'number-of-islands-ii',
          lesson: 'New land makes one island more, and each shore it touches one fewer',
          chapter: 'find-and-union',
        },
        {
          slug: 'number-of-good-paths',
          lesson: 'Open the graph from small values to large',
          summary:
            'In a tree with a value at each node, a path is good if both ends have the same value and nothing between them is larger. Count the good paths, single nodes included.',
          example: {
            input: 'vals = [1, 3, 2, 1, 3], edges = [[0, 1], [0, 2], [2, 3], [2, 4]]',
            output: '6',
          },
          chapter: 'redundant-edges',
        },
      ],
    },
  ],
};
