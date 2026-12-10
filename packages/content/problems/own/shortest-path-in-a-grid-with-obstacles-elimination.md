---
number: 1293
title: Shortest Path in a Grid with Obstacles Elimination
difficulty: Hard
pattern: Graphs
summary: 'In a grid, 0 is free and 1 is an obstacle. Walk from the top left to the bottom right in as few steps as possible. You may remove up to `k` obstacles on the way. Return the number of steps, or -1.'
example: { input: 'grid = [[0, 0, 0], [1, 1, 0], [0, 0, 0], [0, 1, 1], [0, 0, 0]], k = 1', output: '6', why: 'Without removing one it would take 10.' }
complexity: 'Aim for `O(m * n * k)` time.'
hints:
  - 'The fewest steps on a grid is a BFS. Why does marking visited squares go wrong here?'
  - 'Arriving at a square with more removals left is better than arriving with fewer. What belongs to the state?'
  - 'Search over (row, column, removals left). When is another visit to a square useless?'
---
## 1. BFS over States

### Intuition

A plain BFS marks squares and never enters one twice. Here that's wrong: the first way to a square may have used up all the removals, and a longer way that still has some left could be the only one that reaches the goal.

So the square alone doesn't describe the situation. Add the number of removals left, and search over `(row, column, left)`. Each step still costs 1, so BFS finds the shortest way among the states.

### Algorithm

1. Start with the state `(0, 0, k)` and 0 steps.
2. For each neighbour, take one off the removals if it's an obstacle. Skip it if none were left.
3. Skip states that have been seen, otherwise mark them and put them into the queue.
4. Return the steps at the first arrival at the goal, or -1 when the queue is empty.

::tabs-start

```python
from collections import deque

class Solution:
    def shortestPath(self, grid: list[list[int]], k: int) -> int:
        rows, columns = len(grid), len(grid[0])
        if k >= rows + columns - 3:
            return rows + columns - 2  # the direct way has too few obstacles to stop us
        queue = deque([(0, 0, k, 0)])
        seen = {(0, 0, k)}
        while queue:
            r, c, left, steps = queue.popleft()
            if (r, c) == (rows - 1, columns - 1):
                return steps
            for nr, nc in ((r, c + 1), (r + 1, c), (r, c - 1), (r - 1, c)):
                if not (0 <= nr < rows and 0 <= nc < columns):
                    continue
                state = (nr, nc, left - grid[nr][nc])
                if state[2] >= 0 and state not in seen:
                    seen.add(state)
                    queue.append((*state, steps + 1))
        return -1
```

```python check
solve = Solution().shortestPath
maze = [[0, 0, 0], [1, 1, 0], [0, 0, 0], [0, 1, 1], [0, 0, 0]]
assert solve(maze, 1) == 6 and solve(maze, 0) == 10
assert solve([[0, 1, 1], [1, 1, 1], [1, 0, 0]], 1) == -1
assert solve([[0]], 1) == 0
assert solve([[0, 1, 0]], 1) == 2
```

```typescript
function shortestPath(grid: number[][], k: number): number {
    const [rows, columns] = [grid.length, grid[0].length];
    if (k >= rows + columns - 3) return rows + columns - 2; // the direct way is open
    const queue = [[0, 0, k, 0]];
    const seen = new Set([`0,0,${k}`]);
    for (const [r, c, left, steps] of queue) {
        if (r === rows - 1 && c === columns - 1) return steps;
        for (const [nr, nc] of [[r, c + 1], [r + 1, c], [r, c - 1], [r - 1, c]]) {
            if (nr < 0 || nr >= rows || nc < 0 || nc >= columns) continue;
            const rest = left - grid[nr][nc];
            const state = `${nr},${nc},${rest}`;
            if (rest < 0 || seen.has(state)) continue;
            seen.add(state);
            queue.push([nr, nc, rest, steps + 1]);
        }
    }
    return -1;
}
```

```typescript check
const maze = [[0, 0, 0], [1, 1, 0], [0, 0, 0], [0, 1, 1], [0, 0, 0]];
assert.equal(shortestPath(maze, 1), 6);
assert.equal(shortestPath(maze, 0), 10);
assert.equal(shortestPath([[0, 1, 1], [1, 1, 1], [1, 0, 0]], 1), -1);
assert.equal(shortestPath([[0]], 1), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m \cdot n \cdot k)$, since there are that many states with four neighbours each
- Space complexity: $O(m \cdot n \cdot k)$

## Common Pitfalls

### Marking only the square

This is the trap the problem was made for. If `seen` holds only `(row, column)`, some inputs return -1 although there's a way.

### The shortcut at the beginning

The direct way has `rows + columns - 2` steps. The start and the goal are free, so at most `rows + columns - 3` obstacles lie on it. With that many removals, nothing can be shorter. It isn't needed for a correct answer, but it helps when `k` is very large.

### Keeping fewer states

You can also store only the **best** number of removals left for each square, and skip a visit that doesn't beat it. BFS arrives in order of steps, so a later visit with no more removals can never be better.
