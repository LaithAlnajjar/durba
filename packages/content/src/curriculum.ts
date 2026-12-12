export interface Topic {
  slug: string;
  title: string;
  summary: string;
  /** Planned chapters. Written ones live in guides/<slug>/. */
  outline: string[];
  /** Arabic name for the topic's street sign. Left out until it has been checked. */
  arabic?: string;
  /** A shorter name for small labels, when the title is long. */
  short?: string;
  /** Slugs of the topics this one builds on directly. */
  needs: string[];
}

export interface Part {
  title: string;
  optional?: boolean;
  topics: Topic[];
}

const SHORT: Record<string, string> = {
  'solving-problems': 'Solving problems',
  complexity: 'Complexity',
  intervals: 'Intervals',
  'binary-search-trees': 'Search trees',
  heaps: 'Heaps',
  'graph-traversal': 'Traversal',
  'spanning-trees': 'Spanning trees',
  'dp-foundations': 'DP: foundations',
  'dp-grids-strings': 'DP: grids, strings',
  'dp-advanced': 'DP: advanced',
  bits: 'Bits',
  'range-trees': 'Range trees',
  'advanced-graphs': 'Advanced graphs',
};

const NEEDS: Record<string, string[]> = {
  complexity: ['solving-problems'],
  'language-toolkit': ['complexity'],
  'arrays-strings': ['language-toolkit'],
  hashing: ['arrays-strings'],
  'two-pointers': ['arrays-strings'],
  'sliding-window': ['two-pointers', 'hashing'],
  'prefix-sums': ['hashing'],
  'binary-search': ['two-pointers'],
  'stacks-queues': ['arrays-strings'],
  'linked-lists': ['two-pointers'],
  intervals: ['prefix-sums'],
  recursion: ['stacks-queues'],
  'binary-trees': ['recursion'],
  'binary-search-trees': ['binary-trees', 'binary-search'],
  heaps: ['binary-trees'],
  tries: ['binary-trees'],
  backtracking: ['recursion'],
  'graph-traversal': ['binary-trees'],
  'topological-sort': ['graph-traversal'],
  'union-find': ['graph-traversal'],
  'shortest-paths': ['graph-traversal', 'heaps'],
  'spanning-trees': ['union-find', 'heaps'],
  greedy: ['intervals'],
  'dp-foundations': ['backtracking'],
  'dp-grids-strings': ['dp-foundations'],
  'dp-advanced': ['dp-grids-strings'],
  bits: ['arrays-strings'],
  'maths-geometry': ['arrays-strings'],
  'range-trees': ['prefix-sums', 'binary-trees'],
  'string-algorithms': ['hashing'],
  'advanced-graphs': ['graph-traversal'],
};

const topic = (
  slug: string,
  title: string,
  summary: string,
  outline: string[],
  arabic?: string,
): Topic => ({
  slug,
  title,
  summary,
  outline,
  arabic,
  short: SHORT[slug],
  needs: NEEDS[slug] ?? [],
});

/** Algorithms, in study order: each topic only relies on topics above it. */
export const curriculum: Part[] = [
  {
    title: 'Toolkit',
    topics: [
      topic(
        'solving-problems',
        'How to solve interview problems',
        'A repeatable path from prompt to tested code.',
        ['Clarify and work examples', 'Brute force, then optimise', 'Code, test and talk'],
      ),
      topic('complexity', 'Complexity analysis', 'Estimate cost before you write code.', [
        'Big-O from loops',
        'Amortised cost',
        'Recursion cost',
        'Reading the constraints',
      ]),
      topic(
        'language-toolkit',
        'Language toolkit',
        'What Python, TypeScript and Java give you, and what it costs.',
        ['Python', 'TypeScript', 'Java'],
      ),
    ],
  },
  {
    title: 'Linear structures',
    topics: [
      topic(
        'arrays-strings',
        'Arrays and strings',
        'Contiguous memory, in-place edits, sorting and matrices.',
        ['Dynamic arrays', 'Building strings', 'Sorting and comparators', 'Matrix manipulation'],
      ),
      topic(
        'hashing',
        'Hashing',
        'Trade memory for instant lookup.',
        ['How a hash map finds things', 'Counting', 'Grouping by a key', 'Composite keys'],
        'التجزئة',
      ),
      topic('two-pointers', 'Two pointers', 'Use order to discard work from both sides.', [
        'Opposite ends',
        'Read and write pointers',
        'Partitioning',
        'k-sum',
      ]),
      topic('sliding-window', 'Sliding window', 'Keep a running answer for a moving range.', [
        'Fixed windows',
        'Variable windows',
        'Counting with at most K',
      ]),
      topic('prefix-sums', 'Prefix sums', 'Answer range questions with subtraction.', [
        'One dimension',
        'Prefix sums with a hash map',
        'Two dimensions',
        'Difference arrays',
      ]),
      topic('binary-search', 'Binary search', 'Halve the search space using a yes/no test.', [
        'The classic search',
        'Finding boundaries',
        'Rotated arrays',
        'Searching on the answer',
      ]),
      topic('stacks-queues', 'Stacks and queues', 'Control which item is handled next.', [
        'Stacks',
        'Queues and deques',
        'Monotonic stacks',
        'Monotonic deques',
      ]),
      topic(
        'linked-lists',
        'Linked lists',
        'Rewire pointers without losing the rest of the list.',
        ['Dummy nodes', 'Reversal', 'Fast and slow pointers', 'Merging', 'LRU cache'],
      ),
      topic('intervals', 'Intervals and sweep line', 'Sort ranges, then process them in order.', [
        'Merge and insert',
        'Counting overlaps',
        'Sweep events',
      ]),
    ],
  },
  {
    title: 'Recursion and trees',
    topics: [
      topic('recursion', 'Recursion', 'Trust the smaller answer.', [
        'The call stack',
        'Divide and conquer',
        'From recursion to memoisation',
      ]),
      topic('binary-trees', 'Binary trees', 'Decide what flows down and what flows up.', [
        'Depth-first orders',
        'Level order',
        'Top-down and bottom-up',
        'Paths',
        'Lowest common ancestor',
        'Building and serialising',
      ]),
      topic('binary-search-trees', 'Binary search trees', 'Use sorted order inside a tree.', [
        'The ordering rule',
        'Validation',
        'k-th smallest',
        'Insert and delete',
      ]),
      topic('heaps', 'Heaps and priority queues', 'Always know the smallest or largest item.', [
        'How a heap works',
        'Top K',
        'Merging k lists',
        'Two heaps',
        'Scheduling',
      ]),
      topic('tries', 'Tries', 'Share prefixes between words.', [
        'Insert and search',
        'Wildcards',
        'Tries on a grid',
      ]),
      topic('backtracking', 'Backtracking', 'Choose, explore, undo.', [
        'Subsets',
        'Combinations',
        'Permutations',
        'Handling duplicates',
        'Boards and pruning',
      ]),
    ],
  },
  {
    title: 'Graphs',
    topics: [
      topic(
        'graph-traversal',
        'Graph modelling and traversal',
        'See the graph in the problem, then walk it once.',
        [
          'Representing graphs',
          'BFS and DFS',
          'Components',
          'Cycles',
          'Two-colouring',
          'Grids as graphs',
          'Many starting points',
          'State as a node',
        ],
      ),
      topic('topological-sort', 'Topological sort', 'Order work that has dependencies.', [
        "Kahn's algorithm",
        'DFS order',
        'Dynamic programming on DAGs',
      ]),
      topic('union-find', 'Union-Find', 'Merge groups and test membership quickly.', [
        'Find and union',
        'Compression and rank',
        'Redundant edges',
      ]),
      topic('shortest-paths', 'Shortest paths', 'Pick the algorithm from the edge weights.', [
        '0-1 BFS',
        'Dijkstra',
        'Bellman-Ford and limited stops',
      ]),
      topic(
        'spanning-trees',
        'Spanning trees and Euler paths',
        'Connect everything cheaply, or use every edge once.',
        ['Prim', 'Kruskal', 'Eulerian paths'],
      ),
    ],
  },
  {
    title: 'Optimisation',
    topics: [
      topic('greedy', 'Greedy', 'Prove that the local choice is safe.', [
        'Exchange arguments',
        'Interval choices',
        'Jump games',
        'Running totals',
      ]),
      topic(
        'dp-foundations',
        'Dynamic programming: foundations',
        'Name the state, then reuse its answers.',
        [
          'Recursion to table',
          'Designing the state',
          'One-dimensional problems',
          'Longest increasing subsequence',
        ],
      ),
      topic(
        'dp-grids-strings',
        'Dynamic programming: grids, strings, knapsack',
        'Two things change, so the table gets two axes.',
        ['Grids', 'Two strings', 'Palindromes', 'Knapsack'],
      ),
      topic('dp-advanced', 'Dynamic programming: advanced states', 'States beyond a position.', [
        'State machines',
        'Intervals',
        'Trees',
        'Bitmasks',
      ]),
    ],
  },
  {
    title: 'Maths and bits',
    topics: [
      topic('bits', 'Bit manipulation', 'Treat a number as a row of switches.', [
        'XOR',
        'Masks',
        'Counting bits',
        'Addition without plus',
      ]),
      topic(
        'maths-geometry',
        'Maths and geometry',
        'The small set of maths that keeps coming up.',
        ['GCD and remainders', 'Fast powers', 'Digits', 'Basic geometry'],
      ),
    ],
  },
  {
    title: 'Advanced',
    optional: true,
    topics: [
      topic('range-trees', 'Segment and Fenwick trees', 'Range queries that survive updates.', [
        'Fenwick trees',
        'Segment trees',
      ]),
      topic('string-algorithms', 'String algorithms', 'Match patterns without starting over.', [
        'KMP',
        'Z function',
        'Rolling hash',
      ]),
      topic('advanced-graphs', 'Advanced graph algorithms', 'Find the weak points of a graph.', [
        'Strongly connected components',
        'Bridges',
      ]),
    ],
  },
];

/** System design, in study order. It has its own page and is not on the roadmap. */
export const systemDesign: Part[] = [
  {
    title: 'The interview',
    topics: [
      topic('design-interview', 'The design interview', 'What you are asked for, and when.', [
        'What they want to see',
        'Forty minutes for a system',
        'Thirty-five minutes for classes',
      ]),
    ],
  },
  {
    title: 'Designing systems',
    topics: [
      topic(
        'design-goals',
        'Requirements and goals',
        'Turn one vague sentence into something you can design for.',
        ['Find out what matters', 'Goals in numbers', 'Rough numbers'],
      ),
      topic(
        'requests-state',
        'Requests, APIs and state',
        'What happens between a tap and an answer, and who remembers what.',
        [
          'The path of a request',
          'Design the API',
          'Where state lives',
          'When the server has news',
        ],
      ),
      topic(
        'data-modelling',
        'Data modelling',
        'Tables that answer your questions and stay true.',
        [
          'Tables from questions',
          'Rules the database keeps',
          'Indexes',
          'Two writers at once',
          'Choosing a database',
        ],
      ),
      topic('scaling', 'Capacity and scaling', 'Find what runs out first, and add more of that.', [
        'What runs out first',
        'Copies for reading',
        'Splitting the data',
      ]),
      topic('caching', 'Caching and consistency', 'Answer faster, and know how wrong you may be.', [
        'What a cache buys',
        'Keeping it fresh enough',
        'When everyone misses at once',
        'Prepared in advance',
      ]),
      topic('queues', 'Queues, retries and idempotency', 'Do it later, and do it once.', [
        'Work that can wait',
        'Retries without harm',
        'Doing it once',
        'Saved but never sent',
      ]),
      topic('operations', 'Operations and failure', 'Notice what breaks, and break less.', [
        'Know before your users do',
        'When a part is slow',
        'Finding the cause',
      ]),
    ],
  },
  {
    title: 'Designing classes',
    topics: [
      topic(
        'objects',
        'Responsibilities and invariants',
        'Who knows what, and what must stay true.',
        ['Find the objects', 'Keep the rules inside', 'Build from parts', 'Common patterns'],
      ),
      topic('solid', 'SOLID, one change at a time', 'Five rules, each seen through a change.', [
        'One reason to change',
        'Add without editing',
        'Promises a subtype keeps',
        'Depend on what you need',
      ]),
      topic(
        'testing-designs',
        'Designs you can test',
        'Code that can be checked without waiting.',
        ['Time and chance come from outside', 'Two calls at once'],
      ),
    ],
  },
];

const topicsOf = (parts: Part[]): Topic[] => parts.flatMap((part) => part.topics);

/** The topics of both tracks. */
export const topics: Topic[] = [...topicsOf(curriculum), ...topicsOf(systemDesign)];

export function findTopic(slug: string): Topic | undefined {
  return topics.find((t) => t.slug === slug);
}

/** The page a topic is listed on. */
export const trackOf = (slug: string): 'algorithms' | 'design' =>
  topicsOf(systemDesign).some((t) => t.slug === slug) ? 'design' : 'algorithms';
