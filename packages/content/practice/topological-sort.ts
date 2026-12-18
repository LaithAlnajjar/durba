import type { TopicPractice } from '../src/practice';

export const topologicalSort: TopicPractice = {
  topic: 'topological-sort',
  stages: [
    {
      title: 'Is there an order?',
      problems: [
        {
          slug: 'topological-sort',
          lesson: 'Start with zero in-degree and release what each node unlocks',
          chapter: 'kahns-algorithm',
          visualizer: 'kahn',
        },
        {
          slug: 'course-schedule',
          lesson: 'An order exists if there is no loop',
          must: true,
          summary:
            'There are `n` courses, and a pair `[a, b]` means that `b` has to be done before `a`. Can all courses be finished?',
          example: { input: 'n = 2, prerequisites = [[1, 0], [0, 1]]', output: 'false' },
          chapter: 'kahns-algorithm',
          visualizer: 'kahn',
        },
        {
          slug: 'course-schedule-ii',
          lesson: 'Take whatever has nothing left to wait for',
          must: true,
          summary:
            'The same courses and pairs. Return an order in which all of them can be done, or an empty list if there is none.',
          example: {
            input: 'n = 4, prerequisites = [[1, 0], [2, 0], [3, 1], [3, 2]]',
            output: '[0, 1, 2, 3]',
          },
          chapter: 'kahns-algorithm',
          visualizer: 'kahn',
        },
        {
          slug: 'find-eventual-safe-states',
          lesson: 'Three colours show who can reach a loop',
          summary:
            'In a graph with arrows, a node is safe if every way from it comes to an end. Return all safe nodes in order.',
          example: {
            input: 'graph = [[1, 2], [2, 3], [5], [0], [5], [], []]',
            output: '[2, 4, 5, 6]',
          },
          chapter: 'dfs-order',
        },
      ],
    },
    {
      title: 'Find the arrows first',
      problems: [
        {
          slug: 'find-all-possible-recipes-from-given-supplies',
          lesson: 'What you have is ready, and each finished dish is a new ingredient',
          chapter: 'kahns-algorithm',
        },
        {
          slug: 'alien-dictionary',
          lesson: 'Two words next to each other give one rule at most',
          must: true,
          summary:
            'The words are sorted in an unknown alphabet. Return the letters in an order that fits, or an empty string if none does.',
          example: { input: 'words = ["wrt", "wrf", "er", "ett", "rftt"]', output: '"wertf"' },
          chapter: 'kahns-algorithm',
        },
        {
          slug: 'build-a-matrix-with-conditions',
          lesson: 'Two separate orders, one for each direction',
          summary:
            'Place the numbers 1 to `k` in a `k × k` grid, each once. Some rules say which number is above another, and some which is further left. The other cells hold 0.',
          example: {
            input: 'k = 3, rowConditions = [[1, 2], [3, 2]], colConditions = [[2, 1], [3, 2]]',
            output: '[[3, 0, 0], [0, 0, 1], [0, 2, 0]]',
          },
          chapter: 'kahns-algorithm',
        },
        {
          slug: 'sort-items-by-groups-respecting-dependencies',
          lesson: 'One order for the groups, and one inside each group',
          chapter: 'kahns-algorithm',
        },
      ],
    },
    {
      title: 'Carry something along the order',
      problems: [
        {
          slug: 'parallel-courses-iii',
          lesson: 'The longest way through the order sets the finish',
          must: true,
          chapter: 'dynamic-programming-on-dags',
          visualizer: 'finish-times',
        },
        {
          slug: 'course-schedule-iv',
          lesson: 'Pass on everything that came before',
          summary:
            'Courses and pairs `[a, b]`, where `a` comes before `b`. For each query `[u, v]`, say whether `u` has to be done before `v`, directly or through others.',
          example: {
            input: 'n = 3, prerequisites = [[1, 2], [1, 0], [2, 0]], queries = [[1, 0], [1, 2]]',
            output: '[true, true]',
          },
          chapter: 'dynamic-programming-on-dags',
        },
        {
          slug: 'largest-color-value-in-a-directed-graph',
          lesson: 'A table that moves along the order',
          summary:
            'Each node has a colour, given as a letter. The value of a path is how often its most common colour appears. Return the largest value, or -1 if there is a loop.',
          example: {
            input: 'colors = "abaca", edges = [[0, 1], [0, 2], [2, 3], [3, 4]]',
            output: '3',
          },
          chapter: 'dynamic-programming-on-dags',
        },
      ],
    },
  ],
};
