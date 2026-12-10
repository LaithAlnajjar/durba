---
number: 1334
title: Find the City With the Smallest Number of Neighbors at a Threshold Distance
difficulty: Medium
pattern: Advanced Graphs
summary: 'Cities are joined by roads with lengths. For each city, count the others you can reach within a given distance, possibly through other cities. Return the city with the smallest count. If several have it, return the one with the largest number.'
example: { input: 'n = 4, edges = [[0, 1, 3], [1, 2, 1], [1, 3, 4], [2, 3, 1]], distanceThreshold = 4', output: '3', why: 'City 0 reaches 1 and 2, and so does city 3. Both have two, so the larger number wins.' }
complexity: '`n` is at most 100, so `O(n³)` is fine.'
hints:
  - 'You need the shortest distance between **every** pair of cities. The limit on `n` is a clue.'
  - 'Start with the direct roads. Then allow ways through city 0, then also through city 1, and so on.'
  - 'With each new city `via`, ask for every pair: is it shorter to go through `via`?'
---
## 1. Every distance at once (Floyd-Warshall)

### Intuition

The question needs the shortest distance between every pair. You could run Dijkstra from each city. With at most 100 cities there is a method with far less code.

Build the distances by allowing more and more cities as stops on the way. At first no stops are allowed, so only direct roads count. Then allow city 0 as a stop, then 0 and 1, and so on.

When city `via` is added, the best way from `a` to `b` either doesn't use it, and the old value stays, or it passes through it once. Then it consists of the best way from `a` to `via` and from `via` to `b`, and both only use cities that were allowed before. So

$$dist[a][b] = \min(dist[a][b],\ dist[a][via] + dist[via][b])$$

After the last city, every way is allowed, and the table holds the true distances.

### Algorithm

1. Fill a table with the direct roads, 0 from each city to itself, and infinity elsewhere.
2. For each city `via`, and then for each pair `a` and `b`, apply the formula.
3. Count for each city. With `<=` in the comparison, a later city with the same count wins.

::tabs-start

```python
class Solution:
    def findTheCity(self, n: int, edges: list[list[int]], distanceThreshold: int) -> int:
        dist = [[float("inf")] * n for _ in range(n)]
        for city in range(n):
            dist[city][city] = 0
        for a, b, length in edges:
            dist[a][b] = dist[b][a] = length

        for via in range(n):
            for a in range(n):
                for b in range(n):
                    dist[a][b] = min(dist[a][b], dist[a][via] + dist[via][b])

        best, fewest = -1, n
        for city in range(n):
            reachable = sum(d <= distanceThreshold for d in dist[city]) - 1
            if reachable <= fewest:
                best, fewest = city, reachable
        return best
```

```python check
import random
from itertools import permutations

def slow(n, edges, limit):
    length = {}
    for a, b, d in edges:
        length[a, b] = length[b, a] = d

    def reaches(a, b):
        others = [c for c in range(n) if c not in (a, b)]
        for size in range(len(others) + 1):
            for stops in permutations(others, size):
                way = [a, *stops, b]
                if sum(length.get(step, 999) for step in zip(way, way[1:])) <= limit:
                    return True
        return False

    counts = [sum(reaches(a, b) for b in range(n) if b != a) for a in range(n)]
    return max(c for c in range(n) if counts[c] == min(counts))

assert Solution().findTheCity(4, [[0, 1, 3], [1, 2, 1], [1, 3, 4], [2, 3, 1]], 4) == 3
random.seed(1)
for _ in range(100):
    n = random.randint(2, 5)
    edges = [
        [a, b, random.randint(1, 6)] for a in range(n) for b in range(a + 1, n) if random.random() < 0.6
    ]
    limit = random.randint(1, 10)
    assert Solution().findTheCity(n, edges, limit) == slow(n, edges, limit)
```

```typescript
function findTheCity(n: number, edges: number[][], distanceThreshold: number): number {
  const dist = Array.from({ length: n }, (_, a) =>
    Array.from({ length: n }, (_, b) => (a === b ? 0 : Number.POSITIVE_INFINITY)),
  );
  for (const [a, b, length] of edges) {
    dist[a][b] = length;
    dist[b][a] = length;
  }

  for (let via = 0; via < n; via++) {
    for (let a = 0; a < n; a++) {
      for (let b = 0; b < n; b++) {
        dist[a][b] = Math.min(dist[a][b], dist[a][via] + dist[via][b]);
      }
    }
  }

  let best = -1;
  let fewest = n;
  for (let city = 0; city < n; city++) {
    const reachable = dist[city].filter((d) => d <= distanceThreshold).length - 1;
    if (reachable <= fewest) {
      best = city;
      fewest = reachable;
    }
  }
  return best;
}
```

```typescript check
assert.equal(findTheCity(4, [[0, 1, 3], [1, 2, 1], [1, 3, 4], [2, 3, 1]], 4), 3);
assert.equal(
  findTheCity(5, [[0, 1, 2], [0, 4, 8], [1, 2, 3], [1, 4, 2], [2, 3, 1], [3, 4, 1]], 2),
  0,
);
assert.equal(findTheCity(2, [], 5), 1);
```

::tabs-end

### Complexity

- Time: $O(n^3)$, one million steps for 100 cities.
- Space: $O(n^2)$ for the table.

## Common Pitfalls

### The order of the loops

`via` has to be the outer loop. With `a` and `b` outside, each pair looks at every stop only once, at a time when most distances aren't finished.

### Counting the city itself

The distance from a city to itself is 0, which is always within the limit. Taking 1 off changes every count equally, so here it doesn't alter the answer. It matters as soon as someone asks for the count.
