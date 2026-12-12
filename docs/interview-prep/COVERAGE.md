# Guide coverage

Does each topic teach what a strong interview guide must teach? This page answers that without reading all 200 chapters.

## How it works

`packages/content/src/coverage.ts` lists, for every topic, the concepts a strong guide must teach. The lists come from REQUIREMENTS §5.2 and §4.6 and from outside syllabi: Tech Interview Handbook, NeetCode's roadmap, cp-algorithms, the System Design Primer, Hello Interview and Refactoring.Guru. The file names them at the top.

Each concept points at the chapter heading that teaches it, or is marked **missing** (not taught) or **thin** (mentioned, but not enough to rely on). `pnpm test` checks that:

- every topic has a list,
- every heading a concept points at still exists, so a rewrite can't quietly drop a concept,
- the tables below match the lists.

When you add a chapter or close a gap, update `coverage.ts`, then run `UPDATE_COVERAGE=1 pnpm --filter @lt/content test` to rewrite the tables.

What it can't tell you: whether a chapter teaches a concept **well**. It only shows that a heading for it exists. That's what reading, and the "thin" notes, are for.

## What to fix next

Top-down dynamic programming was the gap that started this. It's fixed: [Recursion to table](../../packages/content/guides/dp-foundations/01-recursion-to-table.mdx) now teaches top-down and bottom-up under their own headings, and every later DP chapter shows both or says why not.

The three core gaps the first run found are fixed too:

- **Design patterns**: a new chapter, [Common patterns](../../packages/content/guides/objects/04-common-patterns.mdx), covers observer, factory, builder, state, adapter, command and singleton.
- **Rate limiting**: "Limits for each caller" in [When a part is slow](../../packages/content/guides/operations/02-when-a-part-is-slow.mdx) compares the four ways to count, with a sliding window counter.
- **Load balancers**: [The path of a request](../../packages/content/guides/requests-state/01-the-path-of-a-request.mdx) now says how a server is picked, layer 4 against layer 7, and what happens if the load balancer dies.

No core concept is missing or thin now. The gaps worth your time next, in this order:

1. **Partition labels** (greedy) and **intersection of two lists** (linked lists). Both are well-known problems with a pattern of their own. A short section each.
2. **Geospatial indexes** (data modelling). Needed for "design Uber" or "nearby places". One section.
3. **Unique IDs across shards** and **full-text search** (data modelling). One section each.

The rest is rare in interviews, or already good enough for most rounds.

## Results

<!-- coverage:start -->

363 concepts in 43 topics: 343 taught, 8 thin, 12 missing.

### Gaps, most important first

| Importance | Topic                                         | Concept                                                                             | Gap     | What is missing                                                                                           |
| ---------- | --------------------------------------------- | ----------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------- |
| common     | Linked lists                                  | Intersection of two lists                                                           | missing | Where two lists join: walk both, then switch heads.                                                       |
| common     | Greedy                                        | Partition labels                                                                    | missing | Cut a text where every letter has reached its last place. NeetCode 150.                                   |
| common     | Data modelling                                | Geospatial indexes                                                                  | missing | Geohash, quadtrees or R-trees for "what is near me" (ride sharing, Yelp).                                 |
| common     | Arrays and strings                            | Counting and bucket sort (hashing/counting › The k most frequent items)             | thin    | Used for top-k; never taught as a sort with its own cost.                                                 |
| common     | Shortest paths                                | Rebuilding the path itself (dijkstra › The algorithm)                               | thin    | One sentence; no code that walks back through the parents.                                                |
| common     | Dynamic programming: grids, strings, knapsack | Regular expression matching (two-strings › Patterns with a star)                    | thin    | The two cases for a star are explained, but there is no code and no edge cases.                           |
| common     | Data modelling                                | Full-text search, inverted index (choosing-a-database › What each kind is made for) | thin    | Named as a kind of database; how an inverted index works is not taught.                                   |
| common     | Data modelling                                | Unique ID generation (tables-from-questions › Small choices that bite later)        | thin    | Numbered or random ids in two lines. Not ids made on many shards at once, such as Snowflake.              |
| common     | Designs you can test                          | Threads and locks (two-calls-at-once › It stops at the process)                     | thin    | Taught for one async TypeScript process. Threads, mutexes and deadlock in Java or Python are not covered. |
| rare       | Binary search                                 | Searching over real numbers                                                         | missing | No search with a precision, such as a square root to 6 places.                                            |
| rare       | Binary trees                                  | Morris traversal                                                                    | missing | Traversal in O(1) space by borrowing empty right pointers.                                                |
| rare       | Tries                                         | Binary trie for maximum XOR                                                         | missing | A trie over bits to find the largest XOR of two numbers.                                                  |
| rare       | Shortest paths                                | A* search                                                                           | missing | Dijkstra with a distance guess, for grids and maps.                                                       |
| rare       | Dynamic programming: advanced states          | Digit DP                                                                            | missing | Count numbers up to N with a property, digit by digit with a "still tight" flag.                          |
| rare       | Maths and geometry                            | Counting with combinations (n choose k)                                             | missing | Pascal's triangle, n choose k with a remainder.                                                           |
| rare       | Maths and geometry                            | Random sampling and shuffling                                                       | missing | Reservoir sampling, Fisher-Yates, random pick by weight.                                                  |
| rare       | Capacity and scaling                          | Leader election and quorums                                                         | missing | How a group of servers agrees on one leader, and why writes need a majority.                              |
| rare       | Caching and consistency                       | Bloom filters                                                                       | missing | A small structure that says "surely not there" before a slow lookup.                                      |
| rare       | String algorithms                             | Manacher's algorithm (dp-grids-strings/palindromes › From the middle outwards)      | thin    | Named only. Rarely needed.                                                                                |
| rare       | Queues, retries and idempotency               | Stream processing (work-that-can-wait › Queue or log?)                              | thin    | Logs are introduced, but not windows, aggregation or exactly-once processing.                             |

### Every topic

| Topic                                         | Taught | Thin | Missing |
| --------------------------------------------- | ------ | ---- | ------- |
| How to solve interview problems               | 8      | 0    | 0       |
| Complexity analysis                           | 9      | 0    | 0       |
| Language toolkit                              | 8      | 0    | 0       |
| Arrays and strings                            | 10     | 1    | 0       |
| Hashing                                       | 8      | 0    | 0       |
| Two pointers                                  | 8      | 0    | 0       |
| Sliding window                                | 7      | 0    | 0       |
| Prefix sums                                   | 6      | 0    | 0       |
| Binary search                                 | 8      | 0    | 1       |
| Stacks and queues                             | 8      | 0    | 0       |
| Linked lists                                  | 11     | 0    | 1       |
| Intervals and sweep line                      | 8      | 0    | 0       |
| Recursion                                     | 7      | 0    | 0       |
| Binary trees                                  | 12     | 0    | 1       |
| Binary search trees                           | 9      | 0    | 0       |
| Heaps and priority queues                     | 9      | 0    | 0       |
| Tries                                         | 5      | 0    | 1       |
| Backtracking                                  | 11     | 0    | 0       |
| Graph modelling and traversal                 | 13     | 0    | 0       |
| Topological sort                              | 6      | 0    | 0       |
| Union-Find                                    | 7      | 0    | 0       |
| Shortest paths                                | 8      | 1    | 1       |
| Spanning trees and Euler paths                | 4      | 0    | 0       |
| Greedy                                        | 8      | 0    | 1       |
| Dynamic programming: foundations              | 14     | 0    | 0       |
| Dynamic programming: grids, strings, knapsack | 12     | 1    | 0       |
| Dynamic programming: advanced states          | 8      | 0    | 1       |
| Bit manipulation                              | 7      | 0    | 0       |
| Maths and geometry                            | 8      | 0    | 2       |
| Segment and Fenwick trees                     | 4      | 0    | 0       |
| String algorithms                             | 3      | 1    | 0       |
| Advanced graph algorithms                     | 3      | 0    | 0       |
| The design interview                          | 6      | 0    | 0       |
| Requirements and goals                        | 7      | 0    | 0       |
| Requests, APIs and state                      | 12     | 0    | 0       |
| Data modelling                                | 7      | 2    | 1       |
| Capacity and scaling                          | 8      | 0    | 1       |
| Caching and consistency                       | 9      | 0    | 1       |
| Queues, retries and idempotency               | 8      | 1    | 0       |
| Operations and failure                        | 9      | 0    | 0       |
| Responsibilities and invariants               | 13     | 0    | 0       |
| SOLID, one change at a time                   | 5      | 0    | 0       |
| Designs you can test                          | 2      | 1    | 0       |

<!-- coverage:end -->
