/** A word you meet in many guides, with one sentence about it and the guide that explains it. */
export interface Term {
  word: string;
  /** Other ways it is written in the text. The word itself always counts. */
  also?: string[];
  meaning: string;
  /** The chapter that explains it. */
  href: string;
}

export const glossary: Term[] = [
  {
    word: 'adjacency list',
    also: ['adjacency lists'],
    meaning: 'For each node of a graph, the list of its neighbours.',
    href: '/learn/graph-traversal/representing-graphs',
  },
  {
    word: 'amortised',
    meaning:
      'The cost per operation when you spread the total of many operations evenly over them.',
    href: '/learn/complexity/amortised-cost',
  },
  {
    word: 'at least once',
    meaning: 'A message is never lost, but it may be delivered twice.',
    href: '/learn/queues/work-that-can-wait',
  },
  {
    word: 'base case',
    also: ['base cases'],
    meaning: 'The smallest input of a recursive function, answered without another call.',
    href: '/learn/recursion/the-call-stack',
  },
  {
    word: 'bipartite',
    meaning:
      'A graph whose nodes can get two colours so that no edge joins two of the same colour.',
    href: '/learn/graph-traversal/two-colouring',
  },
  {
    word: 'brute force',
    meaning: 'Trying every possibility, without skipping any.',
    href: '/learn/solving-problems/brute-force-then-optimise',
  },
  {
    word: 'call stack',
    meaning: 'The pile of function calls that have started and not finished yet.',
    href: '/learn/recursion/the-call-stack',
  },
  {
    word: 'CDN',
    meaning:
      'Servers all over the world that keep copies of files close to the people who load them.',
    href: '/learn/requests-state/the-path-of-a-request',
  },
  {
    word: 'connected component',
    also: ['connected components'],
    meaning: 'A group of nodes that can all reach each other, and nobody outside.',
    href: '/learn/graph-traversal/components',
  },
  {
    word: 'DAG',
    also: ['DAGs'],
    meaning: 'A graph whose edges have a direction and never lead back in a circle.',
    href: '/learn/topological-sort/kahns-algorithm',
  },
  {
    word: 'dead letter queue',
    meaning: 'Where messages go that failed too often, so that someone can look at them.',
    href: '/learn/queues/work-that-can-wait',
  },
  {
    word: 'deque',
    also: ['deques'],
    meaning: 'A queue where you can add and remove at both ends. Say “deck”.',
    href: '/learn/stacks-queues/queues-and-deques',
  },
  {
    word: 'dummy node',
    also: ['dummy nodes'],
    meaning:
      'An extra node in front of a linked list, so that the first real node is nothing special.',
    href: '/learn/linked-lists/dummy-nodes',
  },
  {
    word: 'exchange argument',
    also: ['exchange arguments'],
    meaning: 'A proof that swapping part of any best answer for your choice never makes it worse.',
    href: '/learn/greedy/exchange-arguments',
  },
  {
    word: 'idempotent',
    meaning: 'Doing it twice has the same effect as doing it once.',
    href: '/learn/queues/doing-it-once',
  },
  {
    word: 'in-degree',
    also: ['in-degrees'],
    meaning: 'The number of edges that point at a node.',
    href: '/learn/topological-sort/kahns-algorithm',
  },
  {
    word: 'invariant',
    also: ['invariants'],
    meaning: 'Something that stays true at every step. It is what makes an algorithm right.',
    href: '/learn/solving-problems/brute-force-then-optimise',
  },
  {
    word: 'lazy deletion',
    meaning:
      'Leaving a removed item where it is, and throwing it away only when it gets in the way.',
    href: '/learn/heaps/how-a-heap-works',
  },
  {
    word: 'memoisation',
    also: ['memoise', 'memoised'],
    meaning: 'Writing down the answer of each call, so that no question is worked out twice.',
    href: '/learn/complexity/recursion-cost',
  },
  {
    word: 'monotonic stack',
    also: ['monotonic stacks'],
    meaning:
      'A stack whose values only fall or only rise, because you remove what breaks the order.',
    href: '/learn/stacks-queues/monotonic-stacks',
  },
  {
    word: 'p99',
    meaning:
      'The time that 99 of 100 requests stay under. It shows the slow ones, which an average hides.',
    href: '/learn/design-goals/goals-in-numbers',
  },
  {
    word: 'pivot',
    meaning:
      'The value that a list is split around: smaller ones to its left, larger ones to its right.',
    href: '/learn/arrays-strings/sorting-and-comparators',
  },
  {
    word: 'prefix sum',
    also: ['prefix sums'],
    meaning: 'The sum of everything up to a position. Two of them give you the sum in between.',
    href: '/learn/prefix-sums/one-dimension',
  },
  {
    word: 'primary key',
    also: ['primary keys'],
    meaning: 'The column that names a row. It is unique and never empty.',
    href: '/learn/data-modelling/rules-the-database-keeps',
  },
  {
    word: 'replica',
    also: ['replicas'],
    meaning: 'A copy of the database that repeats every change and answers reads.',
    href: '/learn/scaling/copies-for-reading',
  },
  {
    word: 'shard',
    also: ['shards'],
    meaning: 'One of several databases that each hold a part of the rows.',
    href: '/learn/scaling/splitting-the-data',
  },
  {
    word: 'spanning tree',
    also: ['spanning trees'],
    meaning: 'Edges that connect every node of a graph without making a loop.',
    href: '/learn/spanning-trees/prim',
  },
  {
    word: 'stateless',
    meaning:
      'A server that keeps nothing between requests, so that any server can answer any of them.',
    href: '/learn/requests-state/where-state-lives',
  },
  {
    word: 'subsequence',
    also: ['subsequences'],
    meaning: 'Items in their original order, where you may leave some out. A subarray has no gaps.',
    href: '/learn/dp-foundations/longest-increasing-subsequence',
  },
  {
    word: 'tabulation',
    meaning:
      'Dynamic programming with a table, filled from the smallest questions up. Also called bottom-up.',
    href: '/learn/dp-foundations/recursion-to-table',
  },
  {
    word: 'transaction',
    also: ['transactions'],
    meaning: 'Several changes to a database that happen together, or not at all.',
    href: '/learn/data-modelling/two-writers-at-once',
  },
  {
    word: 'worst case',
    meaning:
      'The input of a given size that takes the longest. It is what Big O usually describes.',
    href: '/learn/complexity/big-o-from-loops',
  },
];
