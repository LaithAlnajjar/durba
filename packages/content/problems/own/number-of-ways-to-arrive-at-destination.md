---
number: 1976
title: Number of Ways to Arrive at Destination
difficulty: Medium
pattern: Advanced Graphs
summary: 'Crossings from `0` to `n - 1` are joined by roads that take some time. In how many ways can you get from `0` to `n - 1` in the shortest possible time? Return the number modulo `10⁹ + 7`.'
example: { input: 'n = 4, roads = [[0, 1, 1], [0, 2, 2], [1, 3, 2], [2, 3, 1], [0, 3, 4]]', output: '2', why: 'The shortest time is 3, by way of 1 or by way of 2.' }
complexity: 'Aim for `O(e log n)` time for `e` roads.'
hints:
  - 'Find the shortest times first. Which algorithm?'
  - 'Every shortest way to a crossing comes over one of its neighbours. When does such a neighbour count?'
  - 'What should happen to the count when you find a way that is better? And one that is exactly as good?'
---
## 1. Dijkstra With a Count

### Intuition

Dijkstra keeps the best time for each crossing. Keep one more number: **in how many ways** that time can be reached.

When you take crossing `node` from the heap and look at a road to `other`, there are three cases:

- The way through here is **better**. All the ways known so far are too slow. Forget them: the count of `other` becomes the count of `node`.
- It's **exactly as good**. These are further ways. Add the count of `node`.
- It's worse. Ignore it.

**Why is the count of `node` complete at this moment?** A shortest way to `node` comes over a neighbour that's closer to the start, since every road takes some time. All closer crossings have come out of the heap before, so each has already added its count.

### Algorithm

1. Best time 0 and count 1 for the start, infinity and 0 for the others.
2. Run Dijkstra. On a better time, take over the count and push. On an equal time, add the count and don't push.
3. Return the count of the last crossing.

::tabs-start

```python
from heapq import heappush, heappop

class Solution:
    def countPaths(self, n: int, roads: List[List[int]]) -> int:
        graph = [[] for _ in range(n)]
        for a, b, time in roads:
            graph[a].append((b, time))
            graph[b].append((a, time))

        best = [float("inf")] * n
        ways = [0] * n
        best[0], ways[0] = 0, 1
        heap = [(0, 0)]
        while heap:
            time, node = heappop(heap)
            if time > best[node]:
                continue
            for other, extra in graph[node]:
                new = time + extra
                if new < best[other]:
                    best[other] = new
                    ways[other] = ways[node]
                    heappush(heap, (new, other))
                elif new == best[other]:
                    ways[other] = (ways[other] + ways[node]) % (10**9 + 7)
        return ways[n - 1]
```

```python check
s = Solution()
assert s.countPaths(4, [[0, 1, 1], [0, 2, 2], [1, 3, 2], [2, 3, 1], [0, 3, 4]]) == 2
assert s.countPaths(7, [[0, 6, 7], [0, 1, 2], [1, 2, 3], [1, 3, 3], [6, 3, 3], [3, 5, 1], [6, 5, 1], [2, 5, 1], [0, 4, 5], [4, 6, 2]]) == 4
assert s.countPaths(2, [[1, 0, 10]]) == 1
assert s.countPaths(1, []) == 1
```

```typescript
function countPaths(n: number, roads: number[][]): number {
    const graph: [number, number][][] = Array.from({ length: n }, () => []);
    for (const [a, b, time] of roads) {
        graph[a].push([b, time]);
        graph[b].push([a, time]);
    }

    const best: number[] = new Array(n).fill(Infinity);
    const ways: number[] = new Array(n).fill(0);
    best[0] = 0;
    ways[0] = 1;
    const heap = new Heap<[number, number]>((a, b) => a[0] < b[0]);
    heap.push([0, 0]);
    while (heap.size > 0) {
        const [time, node] = heap.pop()!;
        if (time > best[node]) continue;
        for (const [other, extra] of graph[node]) {
            const next = time + extra;
            if (next < best[other]) {
                best[other] = next;
                ways[other] = ways[node];
                heap.push([next, other]);
            } else if (next === best[other]) {
                ways[other] = (ways[other] + ways[node]) % (10 ** 9 + 7);
            }
        }
    }
    return ways[n - 1];
}
```

```typescript check
assert.equal(countPaths(4, [[0, 1, 1], [0, 2, 2], [1, 3, 2], [2, 3, 1], [0, 3, 4]]), 2);
assert.equal(
    countPaths(7, [[0, 6, 7], [0, 1, 2], [1, 2, 3], [1, 3, 3], [6, 3, 3], [3, 5, 1], [6, 5, 1], [2, 5, 1], [0, 4, 5], [4, 6, 2]]),
    4,
);
assert.equal(countPaths(2, [[1, 0, 10]]), 1);
assert.equal(countPaths(1, []), 1);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(e \log n)$ for $e$ roads
- Space complexity: $O(n + e)$

## Common Pitfalls

### Pushing when the time is equal

Push only when the time gets **better**. If you also push on an equal time, the same crossing is in the heap twice with the same time. Both entries pass the check, so it hands on its count twice, and the answer is too large.

### Adding when the time is better

A better time makes all the earlier ways worthless. The count is replaced, not added to.

### Roads that take no time

The proof needs every road to take at least a little. With roads of time 0, two crossings could be equally far, and one could pass on its count before it's complete. The problem rules this out.
