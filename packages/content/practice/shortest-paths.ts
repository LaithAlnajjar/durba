import type { TopicPractice } from '../src/practice';

export const shortestPaths: TopicPractice = {
  topic: 'shortest-paths',
  stages: [
    {
      title: 'The nearest is final',
      problems: [
        {
          slug: 'dijkstra',
          lesson: 'Pop the nearest node, skip stale heap entries, relax its edges',
          chapter: 'dijkstra',
          visualizer: 'dijkstra',
        },
        {
          slug: 'network-delay-time',
          lesson: 'The slowest shortest path from the source sets the total time',
          must: true,
          summary:
            'A signal starts at node `k` and travels along arrows that each take some time. When has every node received it? Return -1 if some never do.',
          example: {
            input: 'times = [[2, 1, 1], [2, 3, 1], [3, 4, 1]], n = 4, k = 2',
            output: '2',
          },
          chapter: 'dijkstra',
          visualizer: 'dijkstra',
        },
        {
          slug: 'number-of-ways-to-arrive-at-destination',
          lesson: 'Carry a count beside the distance',
          chapter: 'dijkstra',
        },
      ],
    },
    {
      title: 'Another kind of cost',
      problems: [
        {
          slug: 'minimum-cost-to-make-at-least-one-valid-path-in-a-grid',
          lesson: 'Following the sign is free, turning it costs one',
          must: true,
          chapter: '0-1-bfs',
          visualizer: 'fewest-walls',
        },
        {
          slug: 'path-with-minimum-effort',
          lesson: 'The cost of a path can be its worst step',
          must: true,
          summary:
            'Walk over a grid of heights from one corner to the opposite one. The effort of a way is its largest difference between two neighbours. Return the smallest effort.',
          example: { input: 'heights = [[1, 2, 2], [3, 8, 2], [5, 3, 5]]', output: '2' },
          chapter: 'dijkstra',
        },
        {
          slug: 'swim-in-rising-water',
          lesson: 'The same idea, or a search over the answer',
          summary:
            'In an `n × n` grid of heights, the water stands at height `t` at time `t`. You can swim between neighbours that are both covered. When can you first get from one corner to the opposite one?',
          example: { input: 'grid = [[0, 2], [1, 3]]', output: '3' },
          chapter: 'dijkstra',
        },
        {
          slug: 'path-with-maximum-probability',
          lesson: 'Dijkstra for the largest product',
          summary:
            'Each edge works with a certain probability. Return the largest probability that a way from start to end works, or 0 if there is no way.',
          example: {
            input:
              'n = 3, edges = [[0, 1], [1, 2], [0, 2]], succProb = [0.5, 0.5, 0.2], start = 0, end = 2',
            output: '0.25',
          },
          chapter: 'dijkstra',
        },
      ],
    },
    {
      title: 'Rounds instead of a heap',
      problems: [
        {
          slug: 'cheapest-flights-within-k-stops',
          lesson: 'A limit on steps needs rounds',
          must: true,
          summary:
            'Flights lead from one city to another for a price. Return the cheapest price from `src` to `dst` with at most `k` stops in between, or -1.',
          example: {
            input:
              'n = 3, flights = [[0, 1, 100], [1, 2, 100], [0, 2, 500]], src = 0, dst = 2, k = 1',
            output: '200',
          },
          chapter: 'bellman-ford-and-limited-stops',
          visualizer: 'limited-flights',
        },
        {
          slug: 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance',
          lesson: 'Every distance between every pair',
          chapter: 'bellman-ford-and-limited-stops',
        },
      ],
    },
  ],
};
