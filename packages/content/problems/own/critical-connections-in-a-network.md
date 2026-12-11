---
number: 1192
title: Critical Connections in a Network
difficulty: Hard
pattern: Advanced Graphs
summary: 'Servers are connected by cables, and each can reach all the others. Return all the cables whose failure would cut some server off.'
example: { input: 'n = 4, connections = [[0, 1], [1, 2], [2, 0], [1, 3]]', output: '[[1, 3]]' }
complexity: 'Aim for `O(n + m)` time, with up to 100,000 servers and cables.'
hints:
  - 'When can a cable fail without any harm?'
  - 'A cable on a circle is safe. How does a depth-first search notice a circle?'
  - 'Note for each server when you got there, and the earliest one that can be reached from below in another way.'
---
## 1. Leave Out Each Cable

### Intuition

Take the question literally. Leave out one cable, and check with a search whether all servers can still be reached. Do that for each cable.

### Algorithm

1. For each cable, search from server 0 without using it.
2. If the search doesn't find all the servers, the cable is critical.

::tabs-start

```python
class Solution:
    def criticalConnections(self, n: int, connections: List[List[int]]) -> List[List[int]]:
        graph = [[] for _ in range(n)]
        for i, (a, b) in enumerate(connections):
            graph[a].append((b, i))
            graph[b].append((a, i))

        def still_connected(without: int) -> bool:
            seen, stack = {0}, [0]
            while stack:
                for other, cable in graph[stack.pop()]:
                    if cable != without and other not in seen:
                        seen.add(other)
                        stack.append(other)
            return len(seen) == n

        return [c for i, c in enumerate(connections) if not still_connected(i)]
```

```python check
s = Solution()
assert s.criticalConnections(4, [[0, 1], [1, 2], [2, 0], [1, 3]]) == [[1, 3]]
assert s.criticalConnections(2, [[0, 1]]) == [[0, 1]]
```

```typescript
function criticalConnections(n: number, connections: number[][]): number[][] {
    const graph: [number, number][][] = Array.from({ length: n }, () => []);
    connections.forEach(([a, b], i) => {
        graph[a].push([b, i]);
        graph[b].push([a, i]);
    });

    function stillConnected(without: number): boolean {
        const seen = new Set([0]);
        for (const server of seen) {
            for (const [other, cable] of graph[server]) if (cable !== without) seen.add(other);
        }
        return seen.size === n;
    }

    return connections.filter((_, i) => !stillConnected(i));
}
```

```typescript check
assert.deepEqual(criticalConnections(4, [[0, 1], [1, 2], [2, 0], [1, 3]]), [[1, 3]]);
assert.deepEqual(criticalConnections(2, [[0, 1]]), [[0, 1]]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m \cdot (n + m))$, too slow for the largest inputs
- Space complexity: $O(n + m)$

## 2. How Far Back Can You Get?

### Intuition

A cable is safe exactly if it lies on a circle. Search depth-first, and give each server the time at which you got there. When you see a cable to a server you've visited earlier, you've found a circle.

For each server, keep `low`: the earliest time that can be reached from it or from anything below, without the cable you came by.

Come back from `other` to `server`. If `low[other]` is **later** than `time[server]`, nobody below gets back up in another way. So this cable is critical.

### Algorithm

1. Visit the servers depth-first. Set `time` and `low` to the clock.
2. For each neighbour except the parent: if it's been visited, lower `low` to its time. Otherwise, visit it, and lower `low` to its `low`.
3. After coming back, compare `low[other]` with `time[server]`.

::tabs-start

```python
import sys

class Solution:
    def criticalConnections(self, n: int, connections: List[List[int]]) -> List[List[int]]:
        sys.setrecursionlimit(max(sys.getrecursionlimit(), 2 * n + 100))
        graph = [[] for _ in range(n)]
        for a, b in connections:
            graph[a].append(b)
            graph[b].append(a)

        time = [-1] * n
        low = [0] * n
        clock = 0
        critical = []

        def visit(server: int, parent: int) -> None:
            nonlocal clock
            time[server] = low[server] = clock
            clock += 1
            for other in graph[server]:
                if other == parent:
                    continue
                if time[other] >= 0:
                    low[server] = min(low[server], time[other])
                else:
                    visit(other, server)
                    low[server] = min(low[server], low[other])
                    if low[other] > time[server]:
                        critical.append([server, other])

        visit(0, -1)
        return critical
```

```python check
import random
s = Solution()
assert s.criticalConnections(4, [[0, 1], [1, 2], [2, 0], [1, 3]]) == [[1, 3]]
assert s.criticalConnections(2, [[0, 1]]) == [[0, 1]]
def connected(n, edges):
    seen, stack = {0}, [0]
    while stack:
        x = stack.pop()
        for a, b in edges:
            for u, v in ((a, b), (b, a)):
                if u == x and v not in seen:
                    seen.add(v); stack.append(v)
    return len(seen) == n
for _ in range(80):
    n = 6
    edges = {(random.randrange(i), i) for i in range(1, n)}
    for _ in range(random.randint(0, 3)):
        a, b = sorted(random.sample(range(n), 2))
        edges.add((a, b))
    edges = [list(e) for e in edges]
    slow = sorted(e for e in edges if not connected(n, [x for x in edges if x != e]))
    assert sorted(sorted(c) for c in s.criticalConnections(n, edges)) == slow
```

```typescript
function criticalConnections(n: number, connections: number[][]): number[][] {
    const graph: number[][] = Array.from({ length: n }, () => []);
    for (const [a, b] of connections) {
        graph[a].push(b);
        graph[b].push(a);
    }

    const time = new Array<number>(n).fill(-1);
    const low = new Array<number>(n).fill(0);
    let clock = 0;
    const critical: number[][] = [];

    function visit(server: number, parent: number): void {
        time[server] = low[server] = clock++;
        for (const other of graph[server]) {
            if (other === parent) continue;
            if (time[other] >= 0) {
                low[server] = Math.min(low[server], time[other]);
            } else {
                visit(other, server);
                low[server] = Math.min(low[server], low[other]);
                if (low[other] > time[server]) critical.push([server, other]);
            }
        }
    }

    visit(0, -1);
    return critical;
}
```

```typescript check
assert.deepEqual(criticalConnections(4, [[0, 1], [1, 2], [2, 0], [1, 3]]), [[1, 3]]);
assert.deepEqual(criticalConnections(2, [[0, 1]]), [[0, 1]]);
assert.deepEqual(criticalConnections(3, [[0, 1], [1, 2], [2, 0]]), []);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(n + m)$

## Common Pitfalls

### Not skipping the parent

Then each server can get straight back up over the cable you came by, and no cable is ever critical.

### `>=` instead of `>`

If something below gets back exactly **to** `server`, there's a circle through it. Then the cable is safe.

### Very long chains

With 100,000 servers in a row, the recursion goes 100,000 calls deep. In Python, raise the limit. In an interview, mention it.
