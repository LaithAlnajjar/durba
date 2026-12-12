/**
 * What a strong interview guide on each topic must teach, and where ours teaches it.
 *
 * The concept lists were drawn from:
 * - REQUIREMENTS.md §5.2 (algorithms) and §4.6 (system design), in docs/interview-prep.
 * - Tech Interview Handbook, the algorithm topic pages and their "techniques" lists:
 *   https://www.techinterviewhandbook.org/algorithms/study-cheatsheet/
 * - NeetCode's roadmap and the patterns behind the NeetCode 150: https://neetcode.io/roadmap
 * - cp-algorithms, for graphs, strings, range trees and maths: https://cp-algorithms.com/
 * - For system design: the System Design Primer (https://github.com/donnemartin/system-design-primer)
 *   and Hello Interview's core concepts (https://www.hellointerview.com/learn/system-design).
 * - For classes: Refactoring.Guru's catalogue of design patterns (https://refactoring.guru/design-patterns).
 *
 * Importance: `core` comes up often (Blind 75 or NeetCode 150 level), `common` in a fair share of
 * interviews, `rare` in hard rounds or specialist roles.
 *
 * `at` names the chapter that teaches a concept, and usually the heading: `chapter#Heading`, or
 * `topic/chapter#Heading` for a chapter in another topic. The coverage test checks that it exists.
 * A concept marked `missing` has no `at`. One marked `thin` is mentioned there, but not taught well
 * enough to rely on. docs/interview-prep/COVERAGE.md is made from this list.
 */

export type Importance = 'core' | 'common' | 'rare';

export interface Concept {
  name: string;
  importance: Importance;
  at?: string;
  gap?: { kind: 'missing' | 'thin'; note: string };
}

const taught = (name: string, importance: Importance, at: string): Concept => ({
  name,
  importance,
  at,
});
const thin = (name: string, importance: Importance, at: string, note: string): Concept => ({
  name,
  importance,
  at,
  gap: { kind: 'thin', note },
});
const missing = (name: string, importance: Importance, note: string): Concept => ({
  name,
  importance,
  gap: { kind: 'missing', note },
});

export const coverage: Record<string, Concept[]> = {
  'solving-problems': [
    taught(
      'Clarifying questions',
      'core',
      'clarify-and-work-examples#Ask questions that change the code',
    ),
    taught(
      'Examples and edge cases by hand',
      'core',
      'clarify-and-work-examples#Work an example by hand',
    ),
    taught('Brute force first', 'core', 'brute-force-then-optimise#The slow solution comes first'),
    taught('Finding the wasted work', 'core', 'brute-force-then-optimise#Find the wasted work'),
    taught('Getting unstuck', 'common', 'brute-force-then-optimise#If you are still stuck'),
    taught('Talking while coding', 'core', 'code-test-and-talk#Talk about why, not what'),
    taught('Testing and dry runs', 'core', 'code-test-and-talk#Test it before they do'),
    taught('Managing the time', 'common', 'code-test-and-talk#Where the time goes'),
  ],
  complexity: [
    taught('Big-O from loops', 'core', 'big-o-from-loops#Four shapes to recognise'),
    taught('Logarithms from halving', 'core', 'big-o-from-loops#Halving: the logarithm'),
    taught('Hidden costs of built-ins', 'common', "big-o-from-loops#Loops you can't see"),
    taught('Space complexity', 'core', 'big-o-from-loops#Memory counts too'),
    taught('Best, worst and average case', 'common', 'big-o-from-loops#Best, worst and average'),
    taught('Amortised cost', 'core', 'amortised-cost#Add it all up'),
    taught('Cost of recursion, call trees', 'core', 'recursion-cost#Two calls: draw the tree'),
    taught('Divide and conquer cost', 'common', 'recursion-cost#Splitting in half'),
    taught('Constraints to target complexity', 'core', 'reading-the-constraints#Use it to choose'),
  ],
  'language-toolkit': [
    taught('Python collections and heapq', 'core', 'python#Dictionaries, sets and counters'),
    taught('Python deque', 'core', 'python#Queues: `deque`'),
    taught('Sorting with a key or comparator', 'core', 'python#Sorting by your own rule'),
    taught('TypeScript gaps: no heap, no deque', 'core', 'typescript#A heap'),
    taught('TypeScript sort pitfall', 'core', 'typescript#Sorting needs a compare function'),
    taught('Numbers and overflow', 'common', 'typescript#Numbers'),
    taught('Java collections', 'common', 'java#Stacks, queues and heaps'),
    taught(
      'Recursion depth limits',
      'common',
      'dp-foundations/recursion-to-table#How deep can the recursion go?',
    ),
  ],
  'arrays-strings': [
    taught('Dynamic arrays and their costs', 'core', 'dynamic-arrays#What it costs'),
    taught('In-place edits', 'core', 'dynamic-arrays#Editing in place'),
    taught('String building cost', 'core', 'building-strings#The cost of `+=`'),
    taught('Letter counts as an array', 'common', 'building-strings#Letters as numbers'),
    taught(
      'Encoding a list as one string',
      'common',
      'building-strings#Packing a list into one string',
    ),
    taught(
      'Merge sort and quick sort',
      'core',
      'sorting-and-comparators#How computers sort: merge sort',
    ),
    taught('Custom comparators', 'core', 'sorting-and-comparators#Sorting by your own rule'),
    taught(
      'Rotate and transpose a matrix',
      'core',
      'matrix-manipulation#Turn it: two easy steps instead of one hard one',
    ),
    taught('Spiral order', 'core', 'matrix-manipulation#Walk around it: four walls'),
    taught('Maximum subarray (Kadane)', 'core', 'greedy/running-totals#Is the past worth keeping?'),
    thin(
      'Counting and bucket sort',
      'common',
      'hashing/counting#The k most frequent items',
      'Used for top-k; never taught as a sort with its own cost.',
    ),
  ],
  hashing: [
    taught('How a hash map works and costs', 'core', 'how-a-hash-map-finds-things#What it costs'),
    taught(
      'Seen set and complement lookup',
      'core',
      'how-a-hash-map-finds-things#Pattern 2: have I seen what I need?',
    ),
    taught(
      'Longest consecutive run with a set',
      'common',
      'how-a-hash-map-finds-things#Pattern 3: ask a set where to start',
    ),
    taught('Counting', 'core', 'counting#The pattern'),
    taught('Top k frequent', 'core', 'counting#The k most frequent items'),
    taught('Canonical keys for grouping', 'core', 'grouping-by-a-key#The canonical key'),
    taught('Composite keys', 'common', 'composite-keys#Combining values'),
    taught(
      'Hashing pitfalls per language',
      'common',
      'how-a-hash-map-finds-things#Where the languages differ',
    ),
  ],
  'two-pointers': [
    taught(
      'Opposite ends on sorted input',
      'core',
      'opposite-ends#The idea: one look, many answers',
    ),
    taught('Palindrome checks', 'core', 'opposite-ends#Palindromes'),
    taught(
      'Container with most water',
      'core',
      'opposite-ends#The container that holds the most water',
    ),
    taught('Trapping rain water', 'core', 'opposite-ends#Rain between the roofs'),
    taught(
      'Read and write pointers',
      'core',
      'read-and-write-pointers#Two pointers, one direction',
    ),
    taught(
      'Two sorted lists at once',
      'common',
      'read-and-write-pointers#Two lists, one pointer each',
    ),
    taught('Partitioning, Dutch flag', 'common', 'partitioning#Three zones'),
    taught('3-sum and k-sum without duplicates', 'core', 'k-sum#No group twice'),
  ],
  'sliding-window': [
    taught('Fixed windows', 'core', 'fixed-windows#One in, one out'),
    taught('Variable windows', 'core', 'variable-windows#Grow on the right, repair on the left'),
    taught('Window with counts (anagrams)', 'core', 'fixed-windows#Finding a rearranged word'),
    taught('Window with a budget', 'core', 'variable-windows#A window with a budget'),
    taught('Minimum window substring', 'core', 'variable-windows#The hardest of the family'),
    taught('At most K, exactly K counting', 'common', 'counting-with-at-most-k#Exactly K'),
    taught('Sliding window maximum', 'common', 'stacks-queues/monotonic-deques#Who can still win?'),
  ],
  'prefix-sums': [
    taught('One-dimensional prefix sums', 'core', 'one-dimension#Build the meter'),
    taught('Product except self', 'core', 'one-dimension#Everything except me'),
    taught(
      'Subarray sum equals k with a map',
      'core',
      'prefix-sums-with-a-hash-map#Two sum in disguise',
    ),
    taught(
      'Remainders and divisibility',
      'common',
      'prefix-sums-with-a-hash-map#Stretches divisible by a number',
    ),
    taught('Two-dimensional prefix sums', 'common', 'two-dimensions#Building the table'),
    taught(
      'Difference arrays, range updates',
      'common',
      'difference-arrays#Mark the changes, then walk once',
    ),
  ],
  'binary-search': [
    taught(
      'Classic search with exact bounds',
      'core',
      'the-classic-search#Three lines that have to fit together',
    ),
    taught('Lower and upper bound', 'core', 'finding-boundaries#The template'),
    taught('First and last position', 'core', 'finding-boundaries#First and last position'),
    taught('Rotated arrays', 'core', 'rotated-arrays#Finding a target'),
    taught(
      'Peak finding by direction',
      'common',
      "rotated-arrays#Order isn't needed, only a direction",
    ),
    taught('Search on the answer', 'core', 'searching-on-the-answer#Guess and check'),
    taught(
      'A sorted matrix as a list',
      'common',
      "the-classic-search#A grid that's secretly a list",
    ),
    taught('Median of two sorted arrays', 'common', 'searching-on-the-answer#Searching for a cut'),
    missing(
      'Searching over real numbers',
      'rare',
      'No search with a precision, such as a square root to 6 places.',
    ),
  ],
  'stacks-queues': [
    taught('Stack basics, matching brackets', 'core', 'stacks#A pile with one rule'),
    taught('Min stack', 'core', 'stacks#Remembering while you go down'),
    taught('Evaluating expressions', 'common', 'stacks#Calculating with a stack'),
    taught('Queues, deques and ring buffers', 'common', 'queues-and-deques#Go round in a circle'),
    taught('Queue from two stacks', 'common', 'queues-and-deques#A queue made of two stacks'),
    taught('Monotonic stack, next greater', 'core', 'monotonic-stacks#Four questions, one loop'),
    taught('Largest rectangle in a histogram', 'core', 'monotonic-stacks#The largest rectangle'),
    taught('Monotonic deque', 'common', 'monotonic-deques#Who can still win?'),
  ],
  'linked-lists': [
    taught('Dummy nodes', 'core', 'dummy-nodes#The dummy'),
    taught('Remove the n-th from the end', 'core', 'dummy-nodes#The n-th node from the end'),
    taught('Reversal, also in parts and in groups', 'core', 'reversal#Three fingers'),
    taught('Middle and cycle detection', 'core', 'fast-and-slow-pointers#Does it loop?'),
    taught('Start of the cycle', 'common', 'fast-and-slow-pointers#Where does the loop begin?'),
    taught('Find the duplicate number', 'common', 'fast-and-slow-pointers#A list in disguise'),
    taught('Merge two and k lists', 'core', 'merging#A tail to attach to'),
    taught('Reorder list', 'common', 'merging#Putting the pieces together'),
    taught('Add two numbers', 'common', 'merging#Adding two numbers'),
    taught('LRU cache', 'core', 'lru-cache#Both ways'),
    taught(
      'Copy a list with random pointers',
      'common',
      'lru-cache#Copying a list with extra arrows',
    ),
    missing(
      'Intersection of two lists',
      'common',
      'Where two lists join: walk both, then switch heads.',
    ),
  ],
  intervals: [
    taught('Overlap test', 'core', 'merge-and-insert#Do two intervals overlap?'),
    taught('Merge intervals', 'core', 'merge-and-insert#Merging'),
    taught('Insert an interval', 'core', 'merge-and-insert#Inserting one'),
    taught('Can attend all meetings', 'core', 'counting-overlaps#Can I attend all of them?'),
    taught(
      'Fewest removals, non-overlapping',
      'core',
      "counting-overlaps#What's the least I have to give up?",
    ),
    taught('Meeting rooms needed', 'core', 'sweep-events#Walking through time'),
    taught('Interval list intersections', 'common', 'sweep-events#The same idea with two lists'),
    taught('Sweep line with events', 'common', 'sweep-events#Events that carry more'),
  ],
  recursion: [
    taught('Call stack and base cases', 'core', 'the-call-stack#Three questions'),
    taught('Recursion or a loop', 'common', 'the-call-stack#Recursion or a loop?'),
    taught(
      'Divide and conquer, merge sort',
      'core',
      'divide-and-conquer#Sort the halves, then merge',
    ),
    taught('Fast powers', 'common', 'divide-and-conquer#Fast powers'),
    taught('Memoisation', 'core', 'from-recursion-to-memoisation#Three lines to add'),
    taught('Designing the memo key', 'core', 'from-recursion-to-memoisation#What is the question?'),
    taught('Depth limits', 'common', 'from-recursion-to-memoisation#The depth stays'),
  ],
  'binary-trees': [
    taught('Depth-first orders', 'core', 'depth-first-orders#One walk, three moments'),
    taught('Iterative traversal', 'core', 'depth-first-orders#Without recursion'),
    taught('Level order', 'core', 'level-order#One level at a time'),
    taught('Right side view, columns', 'common', 'level-order#Columns'),
    taught('Passing down and returning up', 'core', 'top-down-and-bottom-up#How to decide'),
    taught(
      'Height, diameter, balance',
      'core',
      "top-down-and-bottom-up#What you return isn't always the answer",
    ),
    taught('Path sums and maximum path', 'core', 'paths#Between any two nodes'),
    taught('Lowest common ancestor', 'core', 'lowest-common-ancestor#Ask both sides'),
    taught('Build from two traversals', 'core', 'building-and-serialising#From two orders'),
    taught('Serialise and deserialise', 'core', 'building-and-serialising#Writing down the gaps'),
    taught('Subtree and same tree', 'common', 'building-and-serialising#A subtree as a key'),
    taught('Invert and flatten', 'common', 'building-and-serialising#Changing the shape in place'),
    missing(
      'Morris traversal',
      'rare',
      'Traversal in O(1) space by borrowing empty right pointers.',
    ),
  ],
  'binary-search-trees': [
    taught('The ordering rule and search', 'core', 'the-ordering-rule#Searching'),
    taught('Lowest common ancestor in a BST', 'core', 'the-ordering-rule#Skipping whole sides'),
    taught('Floor, ceiling, nearest value', 'common', 'the-ordering-rule#The nearest value'),
    taught(
      'Sorted list to balanced tree',
      'common',
      'the-ordering-rule#From a sorted list to a balanced tree',
    ),
    taught('Validate a BST', 'core', 'validation#Limits from above'),
    taught('k-th smallest', 'core', 'k-th-smallest#Stopping early'),
    taught('BST iterator', 'common', 'k-th-smallest#A walk you can pause'),
    taught('Insert and delete', 'common', 'insert-and-delete#Removing a value'),
    taught(
      'Balance and sorted containers',
      'common',
      'insert-and-delete#What happens to the shape?',
    ),
  ],
  heaps: [
    taught('How a heap works, heapify in O(n)', 'core', 'how-a-heap-works#From a list to a heap'),
    taught('Lazy deletion', 'common', 'how-a-heap-works#Removing something from the middle'),
    taught('Top k', 'core', 'top-k#The weakest on top'),
    taught('Quickselect', 'common', 'top-k#Quickselect: find one place without sorting'),
    taught('Merge k sorted lists', 'core', 'merging-k-lists#A heap of fronts'),
    taught(
      'k-th in a sorted matrix',
      'common',
      'merging-k-lists#Sorted lists that nobody wrote down',
    ),
    taught('Two heaps for a median', 'core', 'two-heaps#Two halves'),
    taught('Task scheduling', 'core', 'scheduling#Tasks that need a rest'),
    taught('Servers and meeting rooms over time', 'common', 'scheduling#Several machines'),
  ],
  tries: [
    taught('Insert, search and prefix', 'core', 'insert-and-search#Sharing the beginning'),
    taught('Wildcard search', 'core', 'wildcards#One walk becomes several'),
    taught('Word search on a grid', 'core', 'tries-on-a-grid#Turn it around'),
    taught('Suggestions while typing', 'common', 'insert-and-search#Suggestions while you type'),
    taught('Word break with a trie', 'common', 'insert-and-search#Cutting a text into words'),
    missing(
      'Binary trie for maximum XOR',
      'rare',
      'A trie over bits to find the largest XOR of two numbers.',
    ),
  ],
  backtracking: [
    taught('Choose, explore, undo', 'core', 'subsets#Choose, explore, undo'),
    taught('Subsets', 'core', 'subsets#A tree of decisions'),
    taught('Combinations and combination sum', 'core', 'combinations#Can I use it again?'),
    taught('Permutations', 'core', "permutations#What's different from combinations"),
    taught('Handling duplicates', 'core', 'handling-duplicates#Where do the doubles come from?'),
    taught('Generating with rules (parentheses)', 'common', 'permutations#Building with rules'),
    taught('Palindrome partitioning', 'common', 'combinations#Cutting a text into pieces'),
    taught('Word search on a board', 'core', 'boards-and-pruning#Walking on a board'),
    taught('N-Queens and Sudoku', 'common', 'boards-and-pruning#Placing pieces'),
    taught('Pruning', 'core', "boards-and-pruning#Cutting what can't work"),
    taught('Cost of backtracking', 'core', 'subsets#What it costs'),
  ],
  'graph-traversal': [
    taught('Adjacency lists and matrices', 'core', 'representing-graphs#Storing it'),
    taught('Spotting a hidden graph', 'core', 'representing-graphs#Graphs nobody calls graphs'),
    taught('BFS and DFS', 'core', 'bfs-and-dfs#Which one?'),
    taught('Clone a graph', 'common', 'bfs-and-dfs#Copying a graph'),
    taught('Connected components, islands', 'core', 'components#One walk finds one group'),
    taught('Cycles, undirected and directed', 'core', 'cycles#With arrows'),
    taught('Bipartite check', 'common', 'two-colouring#What makes it fail?'),
    taught('Grids as graphs', 'core', 'grids-as-graphs#Writing it well'),
    taught(
      'Shortest path in a grid with BFS',
      'core',
      'grids-as-graphs#The shortest way through a grid',
    ),
    taught(
      'Iterative DFS when recursion is too deep',
      'common',
      'grids-as-graphs#When the recursion gets too deep',
    ),
    taught('Multi-source BFS', 'core', 'many-starting-points#Put them all into the queue'),
    taught('State-space BFS', 'common', 'state-as-a-node#How to find the state'),
    taught('Bidirectional BFS', 'rare', 'state-as-a-node#From both ends'),
  ],
  'topological-sort': [
    taught("Kahn's algorithm", 'core', 'kahns-algorithm#Count what each one waits for'),
    taught('Detecting a cycle while sorting', 'core', "kahns-algorithm#Why it's right"),
    taught('Finding the edges (alien dictionary)', 'core', 'kahns-algorithm#Finding the arrows'),
    taught('DFS finishing order', 'core', 'dfs-order#When you leave'),
    taught(
      'Dynamic programming on a DAG',
      'common',
      'dynamic-programming-on-dags#One node at a time',
    ),
    taught(
      'Longest increasing path in a grid',
      'common',
      'dynamic-programming-on-dags#Recursion finds the order for you',
    ),
  ],
  'union-find': [
    taught('Find and union', 'core', 'find-and-union#Join the roots, not the people'),
    taught('Counting groups', 'core', 'find-and-union#Count the groups'),
    taught(
      'Things that are not numbers (accounts)',
      'common',
      "find-and-union#When the things aren't numbers",
    ),
    taught(
      'Path compression and union by rank',
      'core',
      'compression-and-rank#The version to remember',
    ),
    taught(
      'Extra facts per group, weighted',
      'common',
      'compression-and-rank#Extra facts about a group',
    ),
    taught('Redundant connection, valid tree', 'core', 'redundant-edges#Is it a tree?'),
    taught('Processing in reverse', 'rare', 'redundant-edges#Open the graph step by step'),
  ],
  'shortest-paths': [
    taught('0-1 BFS', 'common', '0-1-bfs#Let it go to the front'),
    taught('Dijkstra', 'core', 'dijkstra#The algorithm'),
    taught(
      'Why Dijkstra needs no negative costs',
      'core',
      'dijkstra#Why is the nearest one final?',
    ),
    taught('Stale heap entries', 'core', 'dijkstra#Old entries in the heap'),
    taught(
      'Paths that are not sums (minimum effort)',
      'common',
      "dijkstra#The cost of a way doesn't have to be a sum",
    ),
    taught(
      'Limited stops (cheapest flights)',
      'core',
      'bellman-ford-and-limited-stops#One more flight per round',
    ),
    taught(
      'Bellman-Ford and negative cycles',
      'common',
      'bellman-ford-and-limited-stops#Without a limit: Bellman-Ford',
    ),
    taught(
      'All pairs (Floyd-Warshall)',
      'common',
      'bellman-ford-and-limited-stops#Every pair at once',
    ),
    thin(
      'Rebuilding the path itself',
      'common',
      'dijkstra#The algorithm',
      'One sentence; no code that walks back through the parents.',
    ),
    missing('A* search', 'rare', 'Dijkstra with a distance guess, for grids and maps.'),
  ],
  'spanning-trees': [
    taught("Prim's algorithm", 'common', 'prim#Grow from one village'),
    taught("Kruskal's algorithm", 'common', "kruskal#Why it's right"),
    taught('Prim or Kruskal', 'common', 'kruskal#Prim or Kruskal?'),
    taught(
      'Eulerian path (Hierholzer)',
      'common',
      "eulerian-paths#Write it down when you're stuck",
    ),
  ],
  greedy: [
    taught(
      'Exchange argument proofs',
      'core',
      'exchange-arguments#The reason: swap without losing',
    ),
    taught(
      'Sorting by a cost rule',
      'common',
      'exchange-arguments#Sort by what a choice costs you',
    ),
    taught('Interval choices', 'core', 'interval-choices#A piece has to reach that far'),
    taught('Hand of straights', 'common', 'interval-choices#The smallest card has no choice'),
    taught('Jump game I and II', 'core', 'jump-games#Ask how far you can get, not how'),
    taught('Gas station', 'core', 'running-totals#Around the lake'),
    taught('Kadane', 'core', 'running-totals#Is the past worth keeping?'),
    taught('Two passes (candy)', 'common', 'running-totals#Two rules, two walks'),
    missing(
      'Partition labels',
      'common',
      'Cut a text where every letter has reached its last place. NeetCode 150.',
    ),
  ],
  'dp-foundations': [
    taught('Recursion to memo to table', 'core', 'recursion-to-table#Ask about the end'),
    taught(
      'Top-down: recursion with a memo',
      'core',
      'recursion-to-table#Top-down: recursion with a memo',
    ),
    taught('Bottom-up: the table', 'core', 'recursion-to-table#Bottom-up: turn it round'),
    taught('Converting between the two', 'core', 'recursion-to-table#From one to the other'),
    taught('Choosing top-down or bottom-up', 'core', 'recursion-to-table#Top-down or bottom-up?'),
    taught('Space optimisation', 'core', 'recursion-to-table#Keep only what you need'),
    taught('State design', 'core', 'designing-the-state#A state is what you need to know'),
    taught('House robber family', 'core', 'designing-the-state#Make it fit'),
    taught('Coin change', 'core', 'one-dimensional-problems#Any coin could be the last'),
    taught('Word break', 'core', 'one-dimensional-problems#Which beginnings work?'),
    taught(
      'Decode ways, counting',
      'core',
      'one-dimensional-problems#Counting instead of choosing',
    ),
    taught('Maximum product subarray', 'common', 'one-dimensional-problems#Keep the worst as well'),
    taught(
      'LIS in O(n²) and O(n log n)',
      'core',
      'longest-increasing-subsequence#Faster: which ends are worth keeping?',
    ),
    taught(
      'Rebuilding the chosen items',
      'common',
      'longest-increasing-subsequence#Who could stand just before me?',
    ),
  ],
  'dp-grids-strings': [
    taught('Unique paths in a grid', 'core', 'grids#The last step'),
    taught('Minimum path sum', 'core', 'grids#The cheapest way'),
    taught('Maximal square', 'common', 'grids#Squares of ones'),
    taught('Longest common subsequence', 'core', 'two-strings#A position in each'),
    taught('Edit distance', 'core', 'two-strings#Three kinds of edits'),
    taught('Distinct subsequences', 'common', 'two-strings#Count instead of choose'),
    taught('Interleaving strings', 'common', 'two-strings#Two positions tell you a third'),
    thin(
      'Regular expression matching',
      'common',
      'two-strings#Patterns with a star',
      'The two cases for a star are explained, but there is no code and no edge cases.',
    ),
    taught('Palindromes from the centre', 'core', 'palindromes#From the middle outwards'),
    taught('Longest palindromic subsequence', 'common', 'palindromes#With gaps allowed'),
    taught('0/1 knapsack, subset sum', 'core', 'knapsack#One row, filled backwards'),
    taught('Partition and target sum', 'core', 'knapsack#Bags in disguise'),
    taught(
      'Unbounded knapsack, coin change II',
      'core',
      'knapsack#What does the outer loop count?',
    ),
  ],
  'dp-advanced': [
    taught(
      'Stock problems as state machines',
      'core',
      'state-machines#Which situations are there?',
    ),
    taught('At most k transactions', 'common', 'state-machines#Changing the rules'),
    taught('Interval DP (burst balloons)', 'common', "intervals#When splitting isn't clean"),
    taught('Two-player games', 'common', 'intervals#Only the ends can be taken'),
    taught('Tree DP (robber III, cameras)', 'common', 'trees#How many situations?'),
    taught('Rerooting', 'rare', 'trees#An answer for every node'),
    taught('Bitmask DP', 'rare', 'bitmasks#The table'),
    taught('Travelling salesman', 'rare', 'bitmasks#When you also have to know where you are'),
    missing(
      'Digit DP',
      'rare',
      'Count numbers up to N with a property, digit by digit with a "still tight" flag.',
    ),
  ],
  bits: [
    taught('XOR tricks (single number, missing)', 'core', 'xor#The missing number'),
    taught('Shifts and masks', 'core', 'masks#The four moves'),
    taught('Reverse bits, one bit at a time', 'common', 'masks#Through all the bits'),
    taught("Negative numbers, two's complement", 'common', 'masks#What about negative numbers?'),
    taught('Counting bits, lowest set bit', 'core', 'counting-bits#Remove the lowest 1'),
    taught('Counting bits for all n', 'common', 'counting-bits#For every number up to n'),
    taught('Adding without plus', 'common', 'addition-without-plus#All the places at once'),
  ],
  'maths-geometry': [
    taught('GCD and LCM', 'common', 'gcd-and-remainders#Take away what fits'),
    taught('Modular arithmetic', 'common', 'gcd-and-remainders#Remainders are like a clock'),
    taught('Primes and the sieve', 'common', 'gcd-and-remainders#Primes'),
    taught('Fast power, also with a remainder', 'core', 'fast-powers#With a remainder'),
    taught('Integer square root', 'common', 'fast-powers#Finding a root'),
    taught('Digits and overflow', 'common', 'digits#Too large'),
    taught('Happy numbers and cycles in numbers', 'common', 'digits#Numbers in a loop'),
    taught('Geometry: lines, turns, rectangles', 'common', 'basic-geometry#Left or right?'),
    missing(
      'Counting with combinations (n choose k)',
      'rare',
      "Pascal's triangle, n choose k with a remainder.",
    ),
    missing(
      'Random sampling and shuffling',
      'rare',
      'Reservoir sampling, Fisher-Yates, random pick by weight.',
    ),
  ],
  'range-trees': [
    taught('Fenwick tree', 'rare', 'fenwick-trees#The whole code'),
    taught('Segment tree', 'rare', 'segment-trees#A tree over the list'),
    taught('Range updates, lazy propagation', 'rare', 'segment-trees#Changing a whole range'),
    taught('Which one to use', 'rare', 'segment-trees#Which one do you need?'),
  ],
  'string-algorithms': [
    taught('KMP', 'rare', 'kmp#The table of lengths'),
    taught('Z function', 'rare', "z-function#Don't compare twice"),
    taught('Rolling hash (Rabin-Karp)', 'rare', 'rolling-hash#A text as a number'),
    thin(
      "Manacher's algorithm",
      'rare',
      'dp-grids-strings/palindromes#From the middle outwards',
      'Named only. Rarely needed.',
    ),
  ],
  'advanced-graphs': [
    taught(
      'Strongly connected components',
      'rare',
      'strongly-connected-components#Two searches are enough',
    ),
    taught('Bridges', 'rare', 'bridges#Two numbers'),
    taught('Articulation points', 'rare', 'bridges#Places instead of edges'),
  ],

  'design-interview': [
    taught('What interviewers judge', 'core', "what-they-want-to-see#What you're judged on"),
    taught(
      'Trade-offs said out loud',
      'core',
      'what-they-want-to-see#The sentence that does the work',
    ),
    taught(
      'A time plan for system design',
      'core',
      'forty-minutes-for-a-system#Scope: six minutes',
    ),
    taught(
      'Going deep where it matters',
      'core',
      'forty-minutes-for-a-system#Go deep: eleven minutes',
    ),
    taught(
      'A time plan for class design',
      'core',
      'thirty-five-minutes-for-classes#Scope: write calls, not words',
    ),
    taught('Self-assessment', 'common', 'forty-minutes-for-a-system#Judge yourself'),
  ],
  'design-goals': [
    taught('Functional requirements', 'core', 'find-out-what-matters#What it does: find the verbs'),
    taught(
      'Non-functional requirements',
      'core',
      'find-out-what-matters#How well: ask about what hurts',
    ),
    taught(
      'Latency percentiles and availability',
      'core',
      'goals-in-numbers#Up, and how much down you can afford',
    ),
    taught('Durability', 'common', 'goals-in-numbers#Never lost'),
    taught('SLI, SLO and SLA', 'common', "goals-in-numbers#Three words you'll hear"),
    taught(
      'Back-of-the-envelope numbers',
      'core',
      'rough-numbers#From people to requests per second',
    ),
    taught('Storage estimates', 'core', 'rough-numbers#Space'),
  ],
  'requests-state': [
    taught('DNS, TCP and TLS on the way', 'common', 'the-path-of-a-request#Getting connected'),
    taught(
      'Load balancers: picking a server',
      'core',
      'the-path-of-a-request#How it picks a server',
    ),
    taught(
      'Layer 4 and layer 7, API gateways',
      'common',
      'the-path-of-a-request#Layer 4 or layer 7',
    ),
    taught('Health checks and draining', 'common', 'the-path-of-a-request#Through the front door'),
    taught('API design: resources and verbs', 'core', 'design-the-api#Things and verbs'),
    taught('Errors and status codes', 'common', 'design-the-api#Say what went wrong'),
    taught('Pagination', 'core', 'design-the-api#Long lists, page by page'),
    taught('Versioning', 'common', 'design-the-api#Change it without breaking it'),
    taught(
      'Stateless servers, sessions and tokens',
      'core',
      'where-state-lives#Who is this? Two ways to remember',
    ),
    taught(
      'Object storage and signed uploads',
      'core',
      'where-state-lives#Big files take another way',
    ),
    taught(
      'Polling, long polling, WebSockets, SSE',
      'core',
      'when-the-server-has-news#Keep the line open',
    ),
    taught(
      'Routing messages to the right server',
      'common',
      'when-the-server-has-news#Which server has Ben?',
    ),
  ],
  'data-modelling': [
    taught('Tables and relationships', 'core', 'tables-from-questions#How things belong together'),
    taught('Normalise or denormalise', 'core', 'tables-from-questions#Store it, or work it out?'),
    taught('Constraints', 'common', 'rules-the-database-keeps#Five kinds'),
    taught('Indexes and column order', 'core', 'indexes#The order of columns'),
    taught('Transactions and concurrent writers', 'core', 'two-writers-at-once#Which one?'),
    taught('SQL or NoSQL', 'core', 'choosing-a-database#What each kind is made for'),
    taught('Row or column stores', 'rare', 'choosing-a-database#Row or column?'),
    thin(
      'Full-text search, inverted index',
      'common',
      'choosing-a-database#What each kind is made for',
      'Named as a kind of database; how an inverted index works is not taught.',
    ),
    missing(
      'Geospatial indexes',
      'common',
      'Geohash, quadtrees or R-trees for "what is near me" (ride sharing, Yelp).',
    ),
    thin(
      'Unique ID generation',
      'common',
      'tables-from-questions#Small choices that bite later',
      'Numbered or random ids in two lines. Not ids made on many shards at once, such as Snowflake.',
    ),
  ],
  scaling: [
    taught('Find the bottleneck', 'core', 'what-runs-out-first#Five things that run out'),
    taught('Vertical and horizontal scaling', 'core', 'what-runs-out-first#Up or out'),
    taught('Read replicas and lag', 'core', 'copies-for-reading#A little behind'),
    taught('Failover', 'common', 'copies-for-reading#When the primary dies'),
    taught(
      'CAP and network partitions',
      'core',
      "copies-for-reading#When the copies can't talk to each other",
    ),
    taught('Sharding and the shard key', 'core', 'splitting-the-data#The key decides everything'),
    taught('Consistent hashing', 'core', 'splitting-the-data#From the key to the shard'),
    taught('Hot keys', 'common', 'splitting-the-data#One key is too hot'),
    missing(
      'Leader election and quorums',
      'rare',
      'How a group of servers agrees on one leader, and why writes need a majority.',
    ),
  ],
  caching: [
    taught('Cache-aside and hit rate', 'core', 'what-a-cache-buys#Look, ask, keep'),
    taught(
      'Where to cache (CDN, app, database)',
      'core',
      'what-a-cache-buys#Many places to keep it',
    ),
    taught('Eviction (LRU)', 'core', 'what-a-cache-buys#Full is normal'),
    taught(
      'TTLs and invalidation',
      'core',
      'keeping-it-fresh-enough#Throw it away when something changes',
    ),
    taught('Write-through and write-back', 'common', 'keeping-it-fresh-enough#Other ways to write'),
    taught(
      'Consistency levels',
      'common',
      'keeping-it-fresh-enough#How consistent does it have to be?',
    ),
    taught(
      'Stampedes and thundering herds',
      'common',
      'when-everyone-misses-at-once#Let one do the work',
    ),
    taught(
      'Caching misses (negative caching)',
      'common',
      "when-everyone-misses-at-once#Asking for what isn't there",
    ),
    taught('Fan-out on write or on read (feeds)', 'core', 'prepared-in-advance#Which one? Count'),
    missing(
      'Bloom filters',
      'rare',
      'A small structure that says "surely not there" before a slow lookup.',
    ),
  ],
  queues: [
    taught('Message queues for slow work', 'core', 'work-that-can-wait#Write it down, do it later'),
    taught('Dead-letter queues', 'common', 'work-that-can-wait#The one that always fails'),
    taught('Ordering', 'common', 'work-that-can-wait#In order?'),
    taught('Queue or log (Kafka)', 'common', 'work-that-can-wait#Queue or log?'),
    taught(
      'Timeouts and retries with backoff',
      'core',
      'retries-without-harm#Wait longer each time',
    ),
    taught('Idempotency keys', 'core', 'doing-it-once#Give the wish a name'),
    taught('Outbox pattern', 'common', 'saved-but-never-sent#Write both into one place'),
    taught(
      'Sagas across services',
      'common',
      'saved-but-never-sent#Longer stories: several steps, several services',
    ),
    thin(
      'Stream processing',
      'rare',
      'work-that-can-wait#Queue or log?',
      'Logs are introduced, but not windows, aggregation or exactly-once processing.',
    ),
  ],
  operations: [
    taught('Metrics, logs and traces', 'core', 'know-before-your-users-do#Three kinds of traces'),
    taught(
      'Alerting on what users feel',
      'common',
      "know-before-your-users-do#What's worth waking someone",
    ),
    taught('Timeouts', 'core', "when-a-part-is-slow#Don't wait for long"),
    taught('Circuit breakers', 'common', "when-a-part-is-slow#Don't ask what won't answer"),
    taught('Bulkheads', 'common', "when-a-part-is-slow#Don't let one use up everything"),
    taught('Load shedding', 'common', 'when-a-part-is-slow#Say no early'),
    taught('Rate limiting algorithms', 'core', 'when-a-part-is-slow#Limits for each caller'),
    taught(
      'Redundancy across zones',
      'common',
      'when-a-part-is-slow#Two of everything, in different places',
    ),
    taught('Incident debugging', 'common', 'finding-the-cause#Then narrow it down'),
  ],
  objects: [
    taught('Finding objects and responsibilities', 'core', 'find-the-objects#Follow the knowledge'),
    taught('Tell, don’t ask', 'common', "find-the-objects#Ask, don't dig"),
    taught('Encapsulation and invariants', 'core', 'keep-the-rules-inside#One door'),
    taught('States that cannot exist', 'common', "keep-the-rules-inside#States that can't exist"),
    taught(
      'Composition over inheritance',
      'core',
      'build-from-parts#Why inheritance ties so tightly',
    ),
    taught('Strategy and decorator', 'core', 'build-from-parts#Behaviour as a part'),
    taught('Observer', 'core', 'common-patterns#Observer: tell whoever is listening'),
    taught('Factory', 'core', 'common-patterns#Factory: one place that decides which class'),
    taught(
      'Builder, or an options object',
      'common',
      'common-patterns#Builder: many settings, most of them optional',
    ),
    taught(
      'State pattern',
      'core',
      "common-patterns#State: what's allowed depends on where you are",
    ),
    taught('Adapter', 'common', 'common-patterns#Adapter: make a foreign shape fit'),
    taught('Command and undo', 'common', 'common-patterns#Command: an action as an object'),
    taught(
      'Singleton, and passing one in instead',
      'common',
      'common-patterns#Singleton: exactly one, and why to be careful',
    ),
  ],
  solid: [
    taught('Single responsibility', 'core', 'one-reason-to-change#Split along the reasons'),
    taught('Open and closed', 'core', 'add-without-editing#The opening'),
    taught('Liskov substitution', 'common', 'promises-a-subtype-keeps#Can it stand in?'),
    taught(
      'Interface segregation',
      'common',
      'promises-a-subtype-keeps#Interface segregation: smaller promises',
    ),
    taught('Dependency inversion', 'core', 'depend-on-what-you-need#Turn the arrow round'),
  ],
  'testing-designs': [
    taught(
      'Injecting time and randomness',
      'core',
      'time-and-chance-come-from-outside#Make them visible',
    ),
    taught('Race conditions in async code', 'common', 'two-calls-at-once#The gap is at `await`'),
    thin(
      'Threads and locks',
      'common',
      'two-calls-at-once#It stops at the process',
      'Taught for one async TypeScript process. Threads, mutexes and deadlock in Java or Python are not covered.',
    ),
  ],
};
