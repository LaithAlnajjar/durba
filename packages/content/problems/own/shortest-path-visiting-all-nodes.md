---
number: 847
title: Shortest Path Visiting All Nodes
difficulty: Hard
pattern: Graphs
summary: 'In a connected graph, `graph[i]` lists the neighbours of node `i`. Start anywhere, and use nodes and edges as often as you like. Return the fewest steps after which every node has been visited.'
example: { input: 'graph = [[1, 2, 3], [0], [0], [0]]', output: '4', why: 'For example 1, 0, 2, 0, 3.' }
complexity: 'There are at most 12 nodes. Aim for `O(2ⁿ · n²)` time.'
hints:
  - 'You may come back to a node. So when is a visit really the same as an earlier one?'
  - 'What counts is where you are and which nodes you have seen. How many such states are there?'
  - 'Every step costs 1. Which search finds the fewest steps?'
---
## 1. BFS Over Places and Sets

### Intuition

In a normal search, you never go to a node twice. Here, you sometimes have to: in a star, you pass through the middle again and again. So "this node was visited" isn't the right thing to remember.

When is it useless to be somewhere again? When you've been at the **same node with the same set of seen nodes** before. Then nothing has changed, and you've only lost time.

So a state is a pair: where I am, and what I've seen. With `n` nodes, there are $2^n \cdot n$ of them. For 12 nodes, that's about 49,000.

Every step costs 1, so BFS finds the shortest way through these states. The set is stored as a number, with one bit per node.

Because you may start anywhere, put **all** the nodes into the queue at the beginning.

### Algorithm

1. Put every node into the queue, each with a set that only contains itself.
2. Take a state out. If its set contains all the nodes, return the number of steps.
3. Otherwise, go to each neighbour and add it to the set. Put the state into the queue if it's new.

::tabs-start

```python
class Solution:
    def shortestPathLength(self, graph: List[List[int]]) -> int:
        everything = (1 << len(graph)) - 1
        states = [(node, 1 << node) for node in range(len(graph))]
        known = set(states)
        steps = 0
        while True:
            after = []
            for node, seen in states:
                if seen == everything:
                    return steps
                for to in graph[node]:
                    state = (to, seen | (1 << to))
                    if state not in known:
                        known.add(state)
                        after.append(state)
            states = after
            steps += 1
```

```python check
s = Solution()
assert s.shortestPathLength([[1, 2, 3], [0], [0], [0]]) == 4
assert s.shortestPathLength([[1], [0, 2, 4], [1, 3, 4], [2], [1, 2]]) == 4
assert s.shortestPathLength([[]]) == 0
```

```typescript
function shortestPathLength(graph: number[][]): number {
    const n = graph.length;
    const everything = (1 << n) - 1;
    const known = Array.from({ length: n }, () => new Array<boolean>(1 << n).fill(false));
    let states = graph.map((_, node) => [node, 1 << node]);
    for (const [node, seen] of states) known[node][seen] = true;

    for (let steps = 0; ; steps++) {
        const after: number[][] = [];
        for (const [node, seen] of states) {
            if (seen === everything) return steps;
            for (const to of graph[node]) {
                const next = seen | (1 << to);
                if (known[to][next]) continue;
                known[to][next] = true;
                after.push([to, next]);
            }
        }
        states = after;
    }
}
```

```typescript check
assert.equal(shortestPathLength([[1, 2, 3], [0], [0], [0]]), 4);
assert.equal(shortestPathLength([[1], [0, 2, 4], [1, 3, 4], [2], [1, 2]]), 4);
assert.equal(shortestPathLength([[]]), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2^n \cdot n^2)$. There are $2^n \cdot n$ states with up to $n$ neighbours each
- Space complexity: $O(2^n \cdot n)$

## 2. Distances First, Then a Table Over Sets

### Intuition

You can also separate the two difficulties. First find the shortest distance between **every two nodes**, with one BFS from each. After that, passing through a node again is no longer a concern: it's hidden inside the distances.

What's left is the question in which order to visit the nodes **for the first time**. That's the postman's problem: `best[seen][last]` is the shortest way that has seen this set and stands at `last`.

It's more code, but it also works when the edges have different lengths.

### Algorithm

1. Find all the distances.
2. Each set with a single node costs 0.
3. Go through the sets by counting up. From each state, go to each node that isn't in it yet.
4. Return the smallest value for the set with everything.

::tabs-start

```python
from collections import deque

class Solution:
    def shortestPathLength(self, graph: List[List[int]]) -> int:
        n = len(graph)

        def distances(start: int) -> List[int]:
            steps = [-1] * n
            steps[start] = 0
            queue = deque([start])
            while queue:
                node = queue.popleft()
                for to in graph[node]:
                    if steps[to] < 0:
                        steps[to] = steps[node] + 1
                        queue.append(to)
            return steps

        distance = [distances(node) for node in range(n)]
        best = [[float("inf")] * n for _ in range(1 << n)]
        for node in range(n):
            best[1 << node][node] = 0
        for seen in range(1 << n):
            for last in range(n):
                for to in range(n):
                    if not seen & (1 << to):
                        after = seen | (1 << to)
                        best[after][to] = min(best[after][to], best[seen][last] + distance[last][to])
        return min(best[-1])
```

```python check
s = Solution()
assert s.shortestPathLength([[1, 2, 3], [0], [0], [0]]) == 4
assert s.shortestPathLength([[1], [0, 2, 4], [1, 3, 4], [2], [1, 2]]) == 4
assert s.shortestPathLength([[]]) == 0
```

```typescript
function shortestPathLength(graph: number[][]): number {
    const n = graph.length;
    const distance = graph.map((_, start) => {
        const steps = new Array<number>(n).fill(-1);
        steps[start] = 0;
        const queue = [start];
        for (const node of queue) {
            for (const to of graph[node]) {
                if (steps[to] >= 0) continue;
                steps[to] = steps[node] + 1;
                queue.push(to);
            }
        }
        return steps;
    });

    const best = Array.from({ length: 1 << n }, () => new Array<number>(n).fill(Infinity));
    for (let node = 0; node < n; node++) best[1 << node][node] = 0;
    for (let seen = 0; seen < 1 << n; seen++) {
        for (let last = 0; last < n; last++) {
            for (let to = 0; to < n; to++) {
                if (seen & (1 << to)) continue;
                const after = seen | (1 << to);
                best[after][to] = Math.min(best[after][to], best[seen][last] + distance[last][to]);
            }
        }
    }
    return Math.min(...best[(1 << n) - 1]);
}
```

```typescript check
assert.equal(shortestPathLength([[1, 2, 3], [0], [0], [0]]), 4);
assert.equal(shortestPathLength([[1], [0, 2, 4], [1, 3, 4], [2], [1, 2]]), 4);
assert.equal(shortestPathLength([[]]), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2^n \cdot n^2)$
- Space complexity: $O(2^n \cdot n)$

## Common Pitfalls

### Remembering only the nodes

Then the search can never come back through the middle of a star, and finds no way at all.

### Starting from node 0 only

The best start may be elsewhere. In the star, it's one of the outer nodes. Put all of them in the queue, not one after the other in separate searches.

### A single node

It's seen from the beginning. The answer is 0, so check the set before making a step.
