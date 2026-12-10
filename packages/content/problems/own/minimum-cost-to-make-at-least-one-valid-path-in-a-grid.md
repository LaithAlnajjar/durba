---
number: 1368
title: Minimum Cost to Make at Least One Valid Path in a Grid
difficulty: Hard
pattern: Advanced Graphs
summary: 'Each square of a grid has a sign: 1 points right, 2 left, 3 down, 4 up. You start in the top left corner and follow the signs. Changing a sign costs 1, and each can be changed once. What does it cost at least to get to the bottom right corner?'
example: { input: 'grid = [[1, 1, 3], [3, 2, 2], [1, 1, 4]]', output: '0' }
complexity: 'Aim for `O(m · n)` time and space.'
hints:
  - 'From each square you can go in all four directions. What does each of them cost?'
  - 'One direction is free, the other three cost 1. Is plain BFS enough for that?'
  - 'What has to happen with the order of the queue when a step costs nothing?'
---
## 1. Dijkstra

### Intuition

Don't think about changing signs. Think about **walking**. From a square you may go in any direction: where the sign points, it's free, and anywhere else it costs 1, because you'd have to change the sign.

You never walk over a square twice on a cheapest way, so it doesn't matter that a sign can only be changed once.

Now it's a plain shortest-path question with costs of 0 and 1. Dijkstra solves it.

### Algorithm

1. The start costs 0. Put it into a heap.
2. Take the cheapest square. If it's the goal, you're done.
3. For each direction, work out the cost, 0 or 1 more. If it's better than the best known, write it down and push the square.

::tabs-start

```python
from heapq import heappush, heappop

class Solution:
    def minCost(self, grid: List[List[int]]) -> int:
        rows, columns = len(grid), len(grid[0])
        best = {(0, 0): 0}
        heap = [(0, 0, 0)]
        while heap:
            cost, r, c = heappop(heap)
            if (r, c) == (rows - 1, columns - 1):
                return cost
            if cost > best[r, c]:
                continue
            steps = ((r, c + 1), (r, c - 1), (r + 1, c), (r - 1, c))
            for sign, (nr, nc) in enumerate(steps, start=1):
                if not (0 <= nr < rows and 0 <= nc < columns):
                    continue
                new = cost + (grid[r][c] != sign)
                if new < best.get((nr, nc), float("inf")):
                    best[nr, nc] = new
                    heappush(heap, (new, nr, nc))
        return -1
```

```python check
s = Solution()
assert s.minCost([[1, 1, 3], [3, 2, 2], [1, 1, 4]]) == 0
assert s.minCost([[1, 1, 1, 1], [2, 2, 2, 2], [1, 1, 1, 1], [2, 2, 2, 2]]) == 3
assert s.minCost([[1, 2], [4, 3]]) == 1
assert s.minCost([[4]]) == 0
```

```typescript
function minCost(grid: number[][]): number {
    const rows = grid.length, columns = grid[0].length;
    const best = grid.map((row) => row.map(() => Infinity));
    best[0][0] = 0;
    const heap = new Heap<[cost: number, r: number, c: number]>((a, b) => a[0] < b[0]);
    heap.push([0, 0, 0]);
    while (heap.size > 0) {
        const [cost, r, c] = heap.pop()!;
        if (r === rows - 1 && c === columns - 1) return cost;
        if (cost > best[r][c]) continue;
        [[r, c + 1], [r, c - 1], [r + 1, c], [r - 1, c]].forEach(([nr, nc], i) => {
            const next = cost + (grid[r][c] === i + 1 ? 0 : 1);
            if (next >= (best[nr]?.[nc] ?? -1)) return;
            best[nr][nc] = next;
            heap.push([next, nr, nc]);
        });
    }
    return -1;
}
```

```typescript check
assert.equal(minCost([[1, 1, 3], [3, 2, 2], [1, 1, 4]]), 0);
assert.equal(minCost([[1, 1, 1, 1], [2, 2, 2, 2], [1, 1, 1, 1], [2, 2, 2, 2]]), 3);
assert.equal(minCost([[1, 2], [4, 3]]), 1);
assert.equal(minCost([[4]]), 0);
```

::tabs-end

In TypeScript, a square outside the grid has no best value. The `-1` makes sure that nothing is ever better than it, so such squares are skipped.

### Time & Space Complexity

- Time complexity: $O(m \cdot n \cdot \log(m \cdot n))$
- Space complexity: $O(m \cdot n)$

## 2. 0-1 BFS

### Intuition

With only two costs, you don't need a heap. First go **everywhere that's free** from where you are. Only when there's nothing free left, pay 1 and go on from the squares you get to.

Keep two lists: the squares you can reach at the current cost, and those that cost 1 more. When the first is empty, swap them and raise the cost. Mark a square when you **take it out**, so the cheapest visit is the one that counts.

### Algorithm

1. `now` holds the start, `later` is empty, the cost is 0.
2. Take a square from `now`. Skip it if it's marked, otherwise mark it. If it's the goal, return the cost.
3. Where the sign points, add the neighbour to `now`. The other three go into `later`.
4. When `now` is empty, go on with `later`, at a cost of 1 more.

::tabs-start

```python
class Solution:
    def minCost(self, grid: List[List[int]]) -> int:
        rows, columns = len(grid), len(grid[0])
        seen = set()
        now, cost = [(0, 0)], 0
        while now:
            later = []
            while now:
                r, c = now.pop()
                if (r, c) in seen or not (0 <= r < rows and 0 <= c < columns):
                    continue
                if (r, c) == (rows - 1, columns - 1):
                    return cost
                seen.add((r, c))
                steps = ((r, c + 1), (r, c - 1), (r + 1, c), (r - 1, c))
                for sign, step in enumerate(steps, start=1):
                    (now if grid[r][c] == sign else later).append(step)
            now, cost = later, cost + 1
        return -1
```

```python check
s = Solution()
assert s.minCost([[1, 1, 3], [3, 2, 2], [1, 1, 4]]) == 0
assert s.minCost([[1, 1, 1, 1], [2, 2, 2, 2], [1, 1, 1, 1], [2, 2, 2, 2]]) == 3
assert s.minCost([[1, 2], [4, 3]]) == 1
assert s.minCost([[4]]) == 0
```

```typescript
function minCost(grid: number[][]): number {
    const rows = grid.length, columns = grid[0].length;
    const seen = grid.map((row) => row.map(() => false));
    let now = [[0, 0]];
    for (let cost = 0; now.length > 0; cost++) {
        const later: number[][] = [];
        while (now.length > 0) {
            const [r, c] = now.pop()!;
            if (seen[r]?.[c] !== false) continue;
            if (r === rows - 1 && c === columns - 1) return cost;
            seen[r][c] = true;
            [[r, c + 1], [r, c - 1], [r + 1, c], [r - 1, c]].forEach((step, i) => {
                (grid[r][c] === i + 1 ? now : later).push(step);
            });
        }
        now = later;
    }
    return -1;
}
```

```typescript check
assert.equal(minCost([[1, 1, 3], [3, 2, 2], [1, 1, 4]]), 0);
assert.equal(minCost([[1, 1, 1, 1], [2, 2, 2, 2], [1, 1, 1, 1], [2, 2, 2, 2]]), 3);
assert.equal(minCost([[1, 2], [4, 3]]), 1);
assert.equal(minCost([[4]]), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m \cdot n)$, because each square is worked through once and adds four entries
- Space complexity: $O(m \cdot n)$

## Common Pitfalls

### Trying out changed signs

With a copy of the grid for each change, the number of cases explodes. The cost sits on the **step**, not on the grid.

### The order of the signs

1 is right, 2 is left, 3 is down and 4 is up. Write the four steps in exactly that order. Then the sign is the position in the list, plus 1.

### Marking too early

If you mark a square when you put it into `later`, a free way that reaches it a moment later is thrown away.
