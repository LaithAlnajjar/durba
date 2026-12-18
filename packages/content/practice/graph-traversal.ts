import type { TopicPractice } from '../src/practice';

export const graphTraversal: TopicPractice = {
  topic: 'graph-traversal',
  stages: [
    {
      title: 'See the graph',
      problems: [
        {
          slug: 'design-graph',
          lesson: 'Store the neighbours, and walk once to see what can be reached',
          chapter: 'representing-graphs',
          visualizer: 'edges-to-lists',
        },
        {
          slug: 'find-the-town-judge',
          lesson: 'Count arrows in and arrows out',
          summary:
            'In a town of `n` people, everyone but the judge trusts the judge, and the judge trusts nobody. Given who trusts whom, return the judge, or -1.',
          example: { input: 'n = 3, trust = [[1, 3], [2, 3]]', output: '3' },
          chapter: 'representing-graphs',
        },
        {
          slug: 'find-the-celebrity',
          lesson: 'Every question crosses one person out',
          chapter: 'representing-graphs',
        },
        {
          slug: 'clone-graph',
          lesson: 'A map from old to new also stops the loops',
          must: true,
          summary:
            'Copy a connected graph, given one of its nodes. Each node knows its neighbours.',
          example: {
            input: 'adjList = [[2, 3], [1, 3], [1, 2]]',
            output: 'a new graph with the same neighbours',
          },
          chapter: 'bfs-and-dfs',
        },
        {
          slug: 'time-needed-to-inform-all-employees',
          lesson: 'The longest way down in a company tree',
          summary:
            'Each manager needs some minutes to pass news on to all their direct reports. How long until everyone knows?',
          example: {
            input: 'n = 4, headID = 0, manager = [-1, 0, 0, 1], informTime = [2, 3, 0, 0]',
            output: '5',
          },
          chapter: 'bfs-and-dfs',
        },
        {
          slug: 'minimum-height-trees',
          lesson: 'Peel off the leaves until the centre is left',
          summary:
            'In a graph without loops, choose the root so that the tree is as low as possible. Return all such roots.',
          example: { input: 'n = 5, edges = [[0, 1], [1, 2], [2, 3], [2, 4]]', output: '[1, 2]' },
          chapter: 'bfs-and-dfs',
        },
      ],
    },
    {
      title: 'Groups, loops and teams',
      problems: [
        {
          slug: 'reorder-routes-to-make-all-paths-lead-to-the-city-zero',
          lesson: 'Walk both ways, but remember the real direction',
          summary:
            'Cities are joined by one-way roads that form a tree. How many roads must be turned so that everyone can reach city 0?',
          example: { input: 'n = 4, connections = [[0, 1], [2, 0], [3, 2]]', output: '1' },
          chapter: 'components',
        },
        {
          slug: 'evaluate-division',
          lesson: 'Multiply along the path',
          must: true,
          summary:
            'Given results such as `a / b = 2`, work out further divisions, or return -1 if they can’t be known.',
          example: {
            input:
              'equations = [["a", "b"], ["b", "c"]], values = [2, 3], queries = [["a", "c"], ["c", "x"]]',
            output: '[6, -1]',
          },
          chapter: 'components',
        },
        {
          slug: 'detonate-the-maximum-bombs',
          lesson: 'Find out what the arrows are before you search',
          summary:
            'Each bomb has a position and a radius, and sets off all bombs inside its circle. You light one. How many can explode at most?',
          example: { input: 'bombs = [[0, 0, 3], [2, 0, 1], [3, 0, 1]]', output: '3' },
          chapter: 'components',
        },
        {
          slug: 'is-graph-bipartite',
          lesson: 'Colour with two colours until something clashes',
          must: true,
          summary:
            'Can the nodes be split into two groups so that every edge joins different groups?',
          example: { input: 'graph = [[1, 3], [0, 2], [1, 3], [0, 2]]', output: 'true' },
          chapter: 'two-colouring',
          visualizer: 'two-colouring',
        },
      ],
    },
    {
      title: 'Grids',
      problems: [
        {
          slug: 'number-of-islands',
          lesson: 'Start a search at every piece of land not seen yet',
          must: true,
          summary:
            'On a map of land ("1") and water ("0"), land that touches at a side forms an island. Count the islands.',
          example: {
            input: 'grid = [["1", "1", "0"], ["0", "1", "0"], ["0", "0", "1"]]',
            output: '2',
          },
          chapter: 'grids-as-graphs',
          visualizer: 'count-islands',
        },
        {
          slug: 'matrix-dfs',
          lesson: 'Count all paths by marking and clearing',
          chapter: 'grids-as-graphs',
        },
        {
          slug: 'max-area-of-island',
          lesson: 'Let the search return a size',
          must: true,
          summary: 'Return the number of squares in the largest island, or 0.',
          example: { input: 'grid = [[1, 1, 0], [0, 1, 0], [1, 0, 1]]', output: '3' },
          chapter: 'grids-as-graphs',
        },
        {
          slug: 'island-perimeter',
          lesson: 'Count edges, with no search at all',
          summary: 'A grid holds exactly one island. Return the length of its coast.',
          example: { input: 'grid = [[0, 1, 0], [1, 1, 1]]', output: '10' },
          chapter: 'grids-as-graphs',
        },
        {
          slug: 'number-of-closed-islands',
          lesson: 'An island that touches the edge doesn’t count',
          summary:
            'Here 0 is land and 1 is water. Count the islands that are surrounded by water on all sides.',
          example: {
            input: 'grid = [[1, 1, 1, 1], [1, 0, 1, 0], [1, 1, 1, 1]]',
            output: '1',
          },
          chapter: 'grids-as-graphs',
        },
        {
          slug: 'surrounded-regions',
          lesson: 'Start from the border and keep what you reach',
          must: true,
          summary: 'Turn every group of "O" that doesn’t touch the edge of the board into "X".',
          example: {
            input: 'board = [["X", "X", "X"], ["X", "O", "X"], ["O", "X", "X"]]',
            output: '[["X", "X", "X"], ["X", "X", "X"], ["O", "X", "X"]]',
          },
          chapter: 'grids-as-graphs',
        },
        {
          slug: 'pacific-atlantic-water-flow',
          lesson: 'Search uphill from both seas',
          must: true,
          summary:
            'Water flows to neighbours that are no higher. One sea lies at the top and left edge, the other at the bottom and right. Return all squares from which water reaches both.',
          example: {
            input: 'heights = [[1, 2], [4, 3]]',
            output: '[[0, 1], [1, 0], [1, 1]]',
          },
          chapter: 'grids-as-graphs',
        },
        {
          slug: 'number-of-distinct-islands',
          lesson: 'Describe a shape relative to its first square',
          chapter: 'grids-as-graphs',
        },
      ],
    },
    {
      title: 'Waves',
      problems: [
        {
          slug: 'matrix-bfs',
          lesson: 'The first arrival is the shortest way',
          chapter: 'bfs-and-dfs',
        },
        {
          slug: 'shortest-path-in-binary-matrix',
          lesson: 'Eight directions, same wave: first arrival is shortest',
          summary:
            'Go from the top left to the bottom right over squares with 0, in all eight directions. Return the number of squares on the shortest way, or -1.',
          example: { input: 'grid = [[0, 1, 0], [0, 1, 1], [1, 0, 0]]', output: '4' },
          chapter: 'bfs-and-dfs',
          visualizer: 'graph-distances',
        },
        {
          slug: 'rotting-oranges',
          lesson: 'Many starting points, one wave',
          must: true,
          summary:
            'Each minute, rotten oranges (2) spoil the fresh ones (1) next to them. After how many minutes is no fresh one left? Return -1 if that never happens.',
          example: { input: 'grid = [[2, 1, 1], [0, 1, 0], [0, 1, 1]]', output: '4' },
          chapter: 'many-starting-points',
          visualizer: 'spread-from-many',
        },
        {
          slug: 'walls-and-gates',
          lesson: 'Search from the goals, not from every room',
          must: true,
          summary:
            'A grid has walls (-1), gates (0) and empty rooms (2147483647). Write into each room the distance to its nearest gate.',
          example: {
            input: 'rooms = [[2147483647, 0], [2147483647, -1]]',
            output: '[[1, 0], [2, -1]]',
          },
          chapter: 'many-starting-points',
        },
        {
          slug: 'shortest-bridge',
          lesson: 'Find one island, then grow it',
          summary:
            'A grid holds exactly two islands. How many squares of water must become land to join them?',
          example: { input: 'grid = [[1, 0, 0], [0, 0, 0], [0, 0, 1]]', output: '3' },
          chapter: 'many-starting-points',
        },
      ],
    },
    {
      title: 'Nodes that nobody drew',
      problems: [
        {
          slug: 'open-the-lock',
          lesson: 'The positions of a lock form a graph',
          must: true,
          summary:
            'A lock with four wheels starts at "0000". One move turns one wheel by one. Reach the target in the fewest moves without ever showing a forbidden number, or return -1.',
          example: { input: 'deadends = ["0001"], target = "0002"', output: '4' },
          chapter: 'state-as-a-node',
          visualizer: 'water-jugs',
        },
        {
          slug: 'snakes-and-ladders',
          lesson: 'A board game is a shortest path',
          summary:
            'On a board numbered in a zigzag, each roll moves you 1 to 6 squares, and a snake or ladder takes you elsewhere. Return the fewest rolls to the last square, or -1.',
          example: {
            input: 'board = [[-1, -1, -1], [-1, 9, 8], [-1, 8, 9]]',
            output: '1',
          },
          chapter: 'state-as-a-node',
        },
        {
          slug: 'word-ladder',
          lesson: 'Build the neighbours from patterns, not from pairs',
          must: true,
          summary:
            'Change one letter at a time, and only use words from a list. Return the number of words in the shortest chain from start to end, or 0.',
          example: {
            input: 'beginWord = "cat", endWord = "dog", wordList = ["cot", "dot", "dog", "cog"]',
            output: '4',
          },
          chapter: 'state-as-a-node',
        },
        {
          slug: 'shortest-path-in-a-grid-with-obstacles-elimination',
          lesson: 'What you have left belongs to the state',
          chapter: 'state-as-a-node',
        },
      ],
    },
  ],
};
