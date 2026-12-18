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
    word: 'articulation point',
    also: ['articulation points'],
    meaning: 'A node whose removal splits a connected graph into separate parts.',
    href: '/learn/advanced-graphs/bridges',
  },
  {
    word: 'at least once',
    meaning: 'A message is never lost, but it may be delivered twice.',
    href: '/learn/queues/work-that-can-wait',
  },
  {
    word: 'backtracking',
    meaning: 'Building a solution step by step, undoing each choice before trying the next.',
    href: '/learn/backtracking/subsets',
  },
  {
    word: 'base case',
    also: ['base cases'],
    meaning: 'The smallest input of a recursive function, answered without another call.',
    href: '/learn/recursion/the-call-stack',
  },
  {
    word: 'binary search',
    meaning: 'Halving the search range each step using a sorted order or a yes/no boundary.',
    href: '/learn/binary-search/the-classic-search',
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
    word: 'cache-aside',
    meaning: 'Check the cache first; on a miss, read from the database and store a copy.',
    href: '/learn/caching/what-a-cache-buys',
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
    word: 'circuit breaker',
    also: ['circuit breakers'],
    meaning:
      'A guard that stops calling a failing service for a while instead of waiting on timeouts.',
    href: '/learn/operations/when-a-part-is-slow',
  },
  {
    word: 'connected component',
    also: ['connected components'],
    meaning: 'A group of nodes that can all reach each other, and nobody outside.',
    href: '/learn/graph-traversal/components',
  },
  {
    word: 'consistent hashing',
    meaning: 'Placing keys and servers on a ring so adding or removing a server moves few keys.',
    href: '/learn/scaling/splitting-the-data',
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
    word: 'dynamic programming',
    meaning: 'Solving overlapping smaller questions once each and storing their answers.',
    href: '/learn/dp-foundations/recursion-to-table',
  },
  {
    word: 'exchange argument',
    also: ['exchange arguments'],
    meaning: 'A proof that swapping part of any best answer for your choice never makes it worse.',
    href: '/learn/greedy/exchange-arguments',
  },
  {
    word: 'fan-out',
    meaning: 'Delivering one update to many readers, either when it is written or when it is read.',
    href: '/learn/caching/prepared-in-advance',
  },
  {
    word: 'Fenwick tree',
    also: ['Fenwick trees'],
    meaning:
      'An array of power-of-two block sums that answers prefix sums and updates in O(log n).',
    href: '/learn/range-trees/fenwick-trees',
  },
  {
    word: 'greedy',
    meaning: 'Taking the locally best choice at each step without looking back.',
    href: '/learn/greedy/exchange-arguments',
  },
  {
    word: 'hash map',
    also: ['hash maps'],
    meaning: 'A table that maps keys to values in O(1) average time using a hash of each key.',
    href: '/learn/hashing/how-a-hash-map-finds-things',
  },
  {
    word: 'heap',
    also: ['heaps', 'min-heap', 'max-heap'],
    meaning:
      'A complete binary tree in a list that always keeps the smallest or largest item on top.',
    href: '/learn/heaps/how-a-heap-works',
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
    word: 'index',
    also: ['indexes'],
    meaning:
      'A sorted lookup structure on one or more database columns so queries avoid full scans.',
    href: '/learn/data-modelling/indexes',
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
    word: 'lazy propagation',
    meaning:
      'Recording a range update on a segment tree node and pushing it to children only when needed.',
    href: '/learn/range-trees/segment-trees',
  },
  {
    word: 'load balancer',
    also: ['load balancers'],
    meaning: 'A front door that spreads incoming requests across healthy servers.',
    href: '/learn/requests-state/the-path-of-a-request',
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
    word: 'mutex',
    also: ['mutexes'],
    meaning: 'A lock that lets only one thread or task enter a critical section at a time.',
    href: '/learn/testing-designs/two-calls-at-once',
  },
  {
    word: 'outbox',
    meaning:
      'A table written in the same database transaction as the change so an event is never lost.',
    href: '/learn/queues/saved-but-never-sent',
  },
  {
    word: 'p99',
    meaning:
      'The time that 99 of 100 requests stay under. It shows the slow ones, which an average hides.',
    href: '/learn/design-goals/goals-in-numbers',
  },
  {
    word: 'path compression',
    meaning:
      'Pointing visited nodes directly toward their root during Union-Find lookups to keep trees flat.',
    href: '/learn/union-find/compression-and-rank',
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
    word: 'pruning',
    meaning: 'Stopping a search branch early as soon as it can no longer lead to a valid answer.',
    href: '/learn/backtracking/combinations',
  },
  {
    word: 'race condition',
    also: ['race conditions'],
    meaning: 'A bug whose outcome depends on the exact timing of overlapping threads or requests.',
    href: '/learn/testing-designs/two-calls-at-once',
  },
  {
    word: 'rate limiter',
    also: ['rate limit', 'rate limiters'],
    meaning: 'A cap on how many requests one caller may send in a time window.',
    href: '/learn/operations/when-a-part-is-slow',
  },
  {
    word: 'replica',
    also: ['replicas'],
    meaning: 'A copy of the database that repeats every change and answers reads.',
    href: '/learn/scaling/copies-for-reading',
  },
  {
    word: 'segment tree',
    also: ['segment trees'],
    meaning: 'A binary tree of range summaries that answers range queries and updates in O(log n).',
    href: '/learn/range-trees/segment-trees',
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
    word: 'strongly connected component',
    also: ['strongly connected components'],
    meaning: 'A maximal group of nodes in a directed graph where every node can reach every other.',
    href: '/learn/advanced-graphs/strongly-connected-components',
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
    word: 'topological sort',
    also: ['topological order'],
    meaning: 'Ordering the nodes of a DAG so every arrow points forward.',
    href: '/learn/topological-sort/kahns-algorithm',
  },
  {
    word: 'transaction',
    also: ['transactions'],
    meaning: 'Several changes to a database that happen together, or not at all.',
    href: '/learn/data-modelling/two-writers-at-once',
  },
  {
    word: 'trie',
    also: ['tries'],
    meaning: 'A tree where words share nodes along their common prefixes, one letter per edge.',
    href: '/learn/tries/insert-and-search',
  },
  {
    word: 'TTL',
    also: ['TTLs'],
    meaning: 'Time to live: how long a cached entry stays valid before it expires on its own.',
    href: '/learn/caching/keeping-it-fresh-enough',
  },
  {
    word: 'two pointers',
    meaning: 'Two indices moving across a sequence so each position is visited at most once.',
    href: '/learn/two-pointers/opposite-ends',
  },
  {
    word: 'Union-Find',
    also: ['disjoint set'],
    meaning: 'A structure that tracks connected groups and merges them in practically O(1) time.',
    href: '/learn/union-find/find-and-union',
  },
  {
    word: 'worst case',
    meaning:
      'The input of a given size that takes the longest. It is what Big O usually describes.',
    href: '/learn/complexity/big-o-from-loops',
  },
  {
    word: 'write-through',
    meaning: 'Writing every change to both the cache and the database together.',
    href: '/learn/caching/keeping-it-fresh-enough',
  },
];
