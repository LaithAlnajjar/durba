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

## Status

Top-down dynamic programming was the gap that started this. It's fixed: [Recursion to table](../../packages/content/guides/dp-foundations/01-recursion-to-table.mdx) now teaches top-down and bottom-up under their own headings, and every later DP chapter shows both or says why not.

All three core gaps, all nine common gaps, and all eleven rare gaps are now closed: **363 of 363 concepts** across all 43 topics are taught, with runnable checked examples and updated cheat sheets. What remains is reading through the drafts and flipping `status: ready` chapter by chapter.

## Results

<!-- coverage:start -->

363 concepts in 43 topics: 363 taught, 0 thin, 0 missing.

### Gaps, most important first

| Importance | Topic | Concept | Gap | What is missing |
| ---------- | ----- | ------- | --- | --------------- |

### Every topic

| Topic                                         | Taught | Thin | Missing |
| --------------------------------------------- | ------ | ---- | ------- |
| How to solve interview problems               | 8      | 0    | 0       |
| Complexity analysis                           | 9      | 0    | 0       |
| Language toolkit                              | 8      | 0    | 0       |
| Arrays and strings                            | 11     | 0    | 0       |
| Hashing                                       | 8      | 0    | 0       |
| Two pointers                                  | 8      | 0    | 0       |
| Sliding window                                | 7      | 0    | 0       |
| Prefix sums                                   | 6      | 0    | 0       |
| Binary search                                 | 9      | 0    | 0       |
| Stacks and queues                             | 8      | 0    | 0       |
| Linked lists                                  | 12     | 0    | 0       |
| Intervals and sweep line                      | 8      | 0    | 0       |
| Recursion                                     | 7      | 0    | 0       |
| Binary trees                                  | 13     | 0    | 0       |
| Binary search trees                           | 9      | 0    | 0       |
| Heaps and priority queues                     | 9      | 0    | 0       |
| Tries                                         | 6      | 0    | 0       |
| Backtracking                                  | 11     | 0    | 0       |
| Graph modelling and traversal                 | 13     | 0    | 0       |
| Topological sort                              | 6      | 0    | 0       |
| Union-Find                                    | 7      | 0    | 0       |
| Shortest paths                                | 10     | 0    | 0       |
| Spanning trees and Euler paths                | 4      | 0    | 0       |
| Greedy                                        | 9      | 0    | 0       |
| Dynamic programming: foundations              | 14     | 0    | 0       |
| Dynamic programming: grids, strings, knapsack | 13     | 0    | 0       |
| Dynamic programming: advanced states          | 9      | 0    | 0       |
| Bit manipulation                              | 7      | 0    | 0       |
| Maths and geometry                            | 10     | 0    | 0       |
| Segment and Fenwick trees                     | 4      | 0    | 0       |
| String algorithms                             | 4      | 0    | 0       |
| Advanced graph algorithms                     | 3      | 0    | 0       |
| The design interview                          | 6      | 0    | 0       |
| Requirements and goals                        | 7      | 0    | 0       |
| Requests, APIs and state                      | 12     | 0    | 0       |
| Data modelling                                | 10     | 0    | 0       |
| Capacity and scaling                          | 9      | 0    | 0       |
| Caching and consistency                       | 10     | 0    | 0       |
| Queues, retries and idempotency               | 9      | 0    | 0       |
| Operations and failure                        | 9      | 0    | 0       |
| Responsibilities and invariants               | 13     | 0    | 0       |
| SOLID, one change at a time                   | 5      | 0    | 0       |
| Designs you can test                          | 3      | 0    | 0       |

<!-- coverage:end -->
