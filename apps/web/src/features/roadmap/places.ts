/**
 * Where each topic stands on the map, as [column, row]. Placed by hand, so that lanes cross as
 * little as possible. Topics that aren't here are the optional ones, listed below the map.
 */
export const places: Record<string, [x: number, y: number]> = {
  'solving-problems': [1.35, 0],
  complexity: [2.5, 0],
  'language-toolkit': [3.65, 0],
  'arrays-strings': [3.65, 1],
  hashing: [1.2, 2],
  'two-pointers': [2.9, 2],
  'stacks-queues': [4.6, 2],
  bits: [5.85, 2],
  'maths-geometry': [7, 2],
  'prefix-sums': [0.5, 3],
  'sliding-window': [1.65, 3],
  'binary-search': [2.8, 3],
  'linked-lists': [3.95, 3],
  recursion: [5.1, 3],
  intervals: [0.5, 4],
  'binary-trees': [4.45, 4],
  backtracking: [6.6, 4],
  greedy: [0.5, 5],
  'binary-search-trees': [2, 5],
  tries: [3.15, 5],
  heaps: [4.3, 5],
  'graph-traversal': [5.45, 5],
  'dp-foundations': [7, 5],
  'shortest-paths': [3.15, 6],
  'union-find': [4.95, 6],
  'topological-sort': [6, 6],
  'dp-grids-strings': [7.15, 6],
  'spanning-trees': [4.45, 7],
  'dp-advanced': [7.15, 7],
};

export const COLUMNS = 7.7;
export const ROWS = 8;
