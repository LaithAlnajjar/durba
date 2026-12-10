import type { TopicPractice } from '../src/practice';
import { advancedGraphs } from './advanced-graphs';
import { arraysStrings } from './arrays-strings';
import { backtracking } from './backtracking';
import { binarySearch } from './binary-search';
import { binarySearchTrees } from './binary-search-trees';
import { binaryTrees } from './binary-trees';
import { bits } from './bits';
import { complexity } from './complexity';
import { dpAdvanced } from './dp-advanced';
import { dpFoundations } from './dp-foundations';
import { dpGridsStrings } from './dp-grids-strings';
import { graphTraversal } from './graph-traversal';
import { greedy } from './greedy';
import { hashing } from './hashing';
import { heaps } from './heaps';
import { intervals } from './intervals';
import { linkedLists } from './linked-lists';
import { mathsGeometry } from './maths-geometry';
import { prefixSums } from './prefix-sums';
import { rangeTrees } from './range-trees';
import { recursion } from './recursion';
import { shortestPaths } from './shortest-paths';
import { slidingWindow } from './sliding-window';
import { solvingProblems } from './solving-problems';
import { spanningTrees } from './spanning-trees';
import { stacksQueues } from './stacks-queues';
import { stringAlgorithms } from './string-algorithms';
import { topologicalSort } from './topological-sort';
import { tries } from './tries';
import { twoPointers } from './two-pointers';
import { unionFind } from './union-find';

/** Practice lists in study order. Add a topic here when its guides are written. */
export const practice: TopicPractice[] = [
  solvingProblems,
  complexity,
  arraysStrings,
  hashing,
  twoPointers,
  slidingWindow,
  prefixSums,
  binarySearch,
  stacksQueues,
  linkedLists,
  intervals,
  recursion,
  binaryTrees,
  binarySearchTrees,
  heaps,
  tries,
  backtracking,
  graphTraversal,
  topologicalSort,
  unionFind,
  shortestPaths,
  spanningTrees,
  greedy,
  dpFoundations,
  dpGridsStrings,
  dpAdvanced,
  bits,
  mathsGeometry,
  rangeTrees,
  stringAlgorithms,
  advancedGraphs,
];
