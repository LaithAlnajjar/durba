## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Breadth-First Search (BFS)** - Core algorithm for finding shortest distances in unweighted graphs/grids
- **Multi-source BFS** - Extending BFS to start from multiple source nodes simultaneously
- **2D Grid Traversal** - Navigating a matrix using 4-directional movement
- **Dynamic Programming** - Alternative approach using two-pass distance propagation

## 1. Brute Force (BFS)

### Intuition

For each water cell, we want to find the distance to the nearest land cell. The simplest approach is to run a separate BFS from each water cell, expanding outward until we hit land. We track the maximum of all these minimum distances. This gives the correct answer but is slow because we repeat similar work for each water cell.

### Algorithm

1. For each water cell (value 0) in the grid, run a BFS to find the nearest land cell.
2. The BFS expands level by level, incrementing the distance at each level.
3. When the BFS reaches a land cell, return that distance.
4. Track the maximum distance found across all water cells.
5. If no water cells exist or no land cells exist, return `-1`.

::tabs-start

```python
class Solution:
    def maxDistance(self, grid: list[list[int]]) -> int:
        N = len(grid)
        direct = [[0, 1], [0, -1], [1, 0], [-1, 0]]

        def bfs(row, col):
            q = deque([(row, col)])
            visit = [[False] * N for _ in range(N)]
            dist, visit[row][col] = 0, True

            while q:
                dist += 1
                for _ in range(len(q)):
                    r, c = q.popleft()
                    for dx, dy in direct:
                        newR, newC = r + dx, c + dy
                        if min(newR, newC) < 0 or max(newR, newC) >= N or visit[newR][newC]:
                            continue
                        if grid[newR][newC] == 1:
                            return dist
                        visit[newR][newC] = True
                        q.append((newR, newC))
            return -1

        res = -1
        for r in range(N):
            for c in range(N):
                if grid[r][c] == 0:
                    res = max(res, bfs(r, c))
                    if res == -1:
                        return res

        return res
```

```java
public class Solution {
    private static final int[][] direct = {{0, 1}, {0, -1}, {1, 0}, {-1, 0}};

    public int maxDistance(int[][] grid) {
        int N = grid.length;
        int res = -1;

        for (int r = 0; r < N; r++) {
            for (int c = 0; c < N; c++) {
                if (grid[r][c] == 0) {
                    res = Math.max(res, bfs(grid, r, c, N));
                    if (res == -1) return res;
                }
            }
        }
        return res;
    }

    private int bfs(int[][] grid, int row, int col, int N) {
        Queue<int[]> q = new LinkedList<>();
        boolean[][] visit = new boolean[N][N];
        q.offer(new int[]{row, col});
        visit[row][col] = true;
        int dist = 0;

        while (!q.isEmpty()) {
            dist++;
            for (int i = q.size(); i > 0; i--) {
                int[] cell = q.poll();
                int r = cell[0], c = cell[1];

                for (int[] d : direct) {
                    int newR = r + d[0], newC = c + d[1];
                    if (newR < 0 || newC < 0 || newR >= N || newC >= N || visit[newR][newC])
                        continue;
                    if (grid[newR][newC] == 1)
                        return dist;

                    visit[newR][newC] = true;
                    q.offer(new int[]{newR, newC});
                }
            }
        }
        return -1;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   * @return {number}
   */
  maxDistance(grid: number[][]): number {
    const N = grid.length;
    const direct = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ];

    const bfs = (row: number, col: number): number => {
      const q = new Queue([[row, col]]);
      const visit: boolean[][] = Array.from({ length: N }, () => Array(N).fill(false));
      visit[row][col] = true;
      let dist = 0;

      while (!q.isEmpty()) {
        dist++;
        for (let i = q.size(); i > 0; i--) {
          const [r, c]: number[] = q.pop();
          for (let d = 0; d < 4; d++) {
            let newR = r + direct[d][0],
              newC = c + direct[d][1];
            if (newR < 0 || newC < 0 || newR >= N || newC >= N || visit[newR][newC]) continue;
            if (grid[newR][newC] === 1) return dist;

            visit[newR][newC] = true;
            q.push([newR, newC]);
          }
        }
      }
      return -1;
    };

    let res = -1;
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (grid[r][c] === 0) {
          res = Math.max(res, bfs(r, c));
          if (res === -1) return res;
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 4)$
- Space complexity: $O(n ^ 2)$

## 2. Multi Source BFS (Overwriting Input)

### Intuition

Instead of searching from each water cell, we can flip the problem: start from all land cells simultaneously and expand outward. This multi-source BFS finds the shortest distance from any land cell to each water cell in a single traversal. The last water cell we reach has the maximum distance. We use the grid itself to store distances, avoiding extra space.

### Algorithm

1. Add all land cells (value 1) to the queue as starting points.
2. Process the queue level by level. For each cell, check its unvisited water neighbors.
3. Mark each water neighbor with its distance from land (current cell's value + 1) and add it to the queue.
4. The value in the last processed cell is the maximum distance.
5. Return max distance minus 1 (since land starts at 1), or `-1` if there's only land or only water.

::tabs-start

```python
class Solution:
    def maxDistance(self, grid: List[List[int]]) -> int:
        N = len(grid)
        q = deque()

        for r in range(N):
            for c in range(N):
                if grid[r][c]:
                    q.append([r, c])

        res = -1
        direct = [[0, 1], [1, 0], [0, -1], [-1, 0]]

        while q:
            r, c = q.popleft()
            res = grid[r][c]

            for dr, dc in direct:
                newR, newC = r + dr, c + dc
                if min(newR, newC) >= 0 and max(newR, newC) < N and grid[newR][newC] == 0:
                    q.append([newR, newC])
                    grid[newR][newC] = grid[r][c] + 1

        return res - 1 if res > 1 else -1
```

```java
public class Solution {
    private static final int[][] direct = {{0, 1}, {0, -1}, {1, 0}, {-1, 0}};

    public int maxDistance(int[][] grid) {
        int N = grid.length;
        Queue<int[]> q = new LinkedList<>();
        for (int r = 0; r < N; r++) {
            for (int c = 0; c < N; c++) {
                if (grid[r][c] == 1) {
                    q.offer(new int[]{r, c});
                }
            }
        }

        int res = -1;
        while (!q.isEmpty()) {
            int[] cell = q.poll();
            int r = cell[0], c = cell[1];
            res = grid[r][c];
            for (int d = 0; d < 4; d++) {
                int newR = r + direct[d][0], newC = c + direct[d][1];
                if (newR >= 0 && newC >= 0 && newR < N && newC < N && grid[newR][newC] == 0) {
                    q.offer(new int[]{newR, newC});
                    grid[newR][newC] = grid[r][c] + 1;
                }
            }
        }
        return res > 1 ? res - 1 : -1;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   * @return {number}
   */
  maxDistance(grid: number[][]): number {
    const N = grid.length;
    const q = new Queue();
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (grid[r][c] === 1) {
          q.push([r, c]);
        }
      }
    }

    let res = -1;
    const direct = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ];
    while (!q.isEmpty()) {
      const [r, c]: number[] = q.pop();
      res = grid[r][c];
      for (let d = 0; d < 4; d++) {
        let newR = r + direct[d][0],
          newC = c + direct[d][1];
        if (newR >= 0 && newC >= 0 && newR < N && newC < N && grid[newR][newC] === 0) {
          q.push([newR, newC]);
          grid[newR][newC] = grid[r][c] + 1;
        }
      }
    }
    return res > 1 ? res - 1 : -1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n ^ 2)$

## 3. Multi Source BFS

### Intuition

This is similar to the previous approach but uses a separate visited array instead of modifying the input grid. We still start BFS from all land cells at once and expand outward. The number of BFS levels we complete before the queue empties tells us the maximum distance from any water cell to its nearest land.

### Algorithm

1. Create a visited array and a queue. Mark all land cells as visited and add them to the queue.
2. Track the number of BFS levels processed (starting at 0).
3. Process the queue level by level. For each cell, add unvisited neighbors to the queue and mark them visited.
4. Increment the level counter after each complete level.
5. Return `level - 1` as the answer, or `-1` if there's only land or only water.

::tabs-start

```python
class Solution:
    def maxDistance(self, grid: List[List[int]]) -> int:
        N = len(grid)
        direct = [0, 1, 0, -1, 0]
        visit = [[False] * N for _ in range(N)]
        q = deque()

        for r in range(N):
            for c in range(N):
                if grid[r][c] == 1:
                    visit[r][c] = True
                    q.append((r, c))

        res = 0
        while q:
            res += 1
            for _ in range(len(q)):
                r, c = q.popleft()
                for d in range(4):
                    newR, newC = r + direct[d], c + direct[d + 1]
                    if 0 <= newR < N and 0 <= newC < N and not visit[newR][newC]:
                        q.append((newR, newC))
                        visit[newR][newC] = True

        return res - 1 if res > 1 else -1
```

```java
public class Solution {
    public int maxDistance(int[][] grid) {
        int N = grid.length;
        int[] direct = {0, 1, 0, -1, 0};
        boolean[][] visit = new boolean[N][N];
        Queue<int[]> q = new LinkedList<>();
        for (int r = 0; r < N; r++) {
            for (int c = 0; c < N; c++) {
                if (grid[r][c] == 1) {
                    visit[r][c] = true;
                    q.offer(new int[]{r, c});
                }
            }
        }

        int res = 0;
        while (!q.isEmpty()) {
            res++;
            for (int i = q.size(); i > 0; i--) {
                int[] cur = q.poll();
                int r = cur[0], c = cur[1];
                for (int d = 0; d < 4; d++) {
                    int newR = r + direct[d], newC = c + direct[d + 1];
                    if (newR >= 0 && newC >= 0 && newR < N && newC < N && !visit[newR][newC]) {
                        q.offer(new int[]{newR, newC});
                        visit[newR][newC] = true;
                    }
                }
            }
        }
        return res > 1 ? res - 1 : -1;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   * @return {number}
   */
  maxDistance(grid: number[][]): number {
    const N = grid.length;
    const direct = [0, 1, 0, -1, 0];
    const visit: boolean[][] = Array.from({ length: N }, () => Array(N).fill(false));
    const q = new Queue();
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (grid[r][c] === 1) {
          visit[r][c] = true;
          q.push([r, c]);
        }
      }
    }

    let res = 0;
    while (!q.isEmpty()) {
      res++;
      for (let i = q.size(); i > 0; i--) {
        const [r, c]: number[] = q.pop();
        for (let d = 0; d < 4; d++) {
          let newR = r + direct[d],
            newC = c + direct[d + 1];
          if (newR >= 0 && newC >= 0 && newR < N && newC < N && !visit[newR][newC]) {
            q.push([newR, newC]);
            visit[newR][newC] = true;
          }
        }
      }
    }
    return res > 1 ? res - 1 : -1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n ^ 2)$

## 4. Dynamic Programming (Overwriting the Input)

### Intuition

Distance to the nearest land can propagate from multiple directions. If we make two passes, one from top-left to bottom-right and another from bottom-right to top-left, we cover all four directions. In the first pass, each cell gets the minimum distance considering paths from above and left. In the second pass, we also consider paths from below and right. The maximum value after both passes is our answer.

### Algorithm

1. In the forward pass (top-left to bottom-right), for each water cell, set its value to the minimum of its top and left neighbors plus 1.
2. In the backward pass (bottom-right to top-left), update each water cell with the minimum of its current value and (bottom or right neighbor + 1).
3. Track the maximum value seen during the backward pass.
4. Return `max - 1` if valid, otherwise `-1`.

::tabs-start

```python
class Solution:
    def maxDistance(self, grid: List[List[int]]) -> int:
        N, INF = len(grid), 10**6

        for r in range(N):
            for c in range(N):
                if grid[r][c] == 1:
                    continue
                grid[r][c] = INF
                if r > 0:
                    grid[r][c] = min(grid[r][c], grid[r - 1][c] + 1)
                if c > 0:
                    grid[r][c] = min(grid[r][c], grid[r][c - 1] + 1)

        res = 0
        for r in range(N - 1, -1, -1):
            for c in range(N - 1, -1, -1):
                if grid[r][c] == 1:
                    continue
                if r < N - 1:
                    grid[r][c] = min(grid[r][c], grid[r + 1][c] + 1)
                if c < N - 1:
                    grid[r][c] = min(grid[r][c], grid[r][c + 1] + 1)
                res = max(res, grid[r][c])

        return res - 1 if res < INF else -1
```

```java
public class Solution {
    public int maxDistance(int[][] grid) {
        int N = grid.length, INF = 1000000;

        for (int r = 0; r < N; r++) {
            for (int c = 0; c < N; c++) {
                if (grid[r][c] == 1) continue;
                grid[r][c] = INF;
                if (r > 0) grid[r][c] = Math.min(grid[r][c], grid[r - 1][c] + 1);
                if (c > 0) grid[r][c] = Math.min(grid[r][c], grid[r][c - 1] + 1);
            }
        }

        int res = 0;
        for (int r = N - 1; r >= 0; r--) {
            for (int c = N - 1; c >= 0; c--) {
                if (grid[r][c] == 1) continue;
                if (r < N - 1) grid[r][c] = Math.min(grid[r][c], grid[r + 1][c] + 1);
                if (c < N - 1) grid[r][c] = Math.min(grid[r][c], grid[r][c + 1] + 1);
                res = Math.max(res, grid[r][c]);
            }
        }

        return res < INF ? res - 1 : -1;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   * @return {number}
   */
  maxDistance(grid: number[][]): number {
    const N = grid.length,
      INF = 1000000;

    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (grid[r][c] === 1) continue;
        grid[r][c] = INF;
        if (r > 0) grid[r][c] = Math.min(grid[r][c], grid[r - 1][c] + 1);
        if (c > 0) grid[r][c] = Math.min(grid[r][c], grid[r][c - 1] + 1);
      }
    }

    let res = 0;
    for (let r = N - 1; r >= 0; r--) {
      for (let c = N - 1; c >= 0; c--) {
        if (grid[r][c] === 1) continue;
        if (r < N - 1) grid[r][c] = Math.min(grid[r][c], grid[r + 1][c] + 1);
        if (c < N - 1) grid[r][c] = Math.min(grid[r][c], grid[r][c + 1] + 1);
        res = Math.max(res, grid[r][c]);
      }
    }

    return res < INF ? res - 1 : -1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(1)$ extra space.

## 5. Dynamic Programming

### Intuition

This approach is identical to the previous one but uses a separate DP array instead of modifying the input. We pad the array with an extra row and column on each side (filled with infinity) to avoid boundary checks. Land cells get distance 0, and water cells accumulate distances from their neighbors across two passes.

### Algorithm

1. Create a DP array of size `(n+2) x (n+2)`, initialized with infinity.
2. In the forward pass, set land cells to 0. For water cells, take the minimum of top and left neighbors plus 1.
3. In the backward pass, update water cells with the minimum of current value and (bottom or right neighbor + 1).
4. Track the maximum distance during the backward pass.
5. Return the maximum if it's less than infinity, otherwise `-1`.

::tabs-start

```python
class Solution:
    def maxDistance(self, grid: List[List[int]]) -> int:
        N = len(grid)
        res, INF = -1, 10**6
        dp = [[INF] * (N + 2) for _ in range(N + 2)]

        for r in range(1, N + 1):
            for c in range(1, N + 1):
                if grid[r - 1][c - 1] == 1:
                    dp[r][c] = 0
                else:
                    dp[r][c] = min(dp[r - 1][c], dp[r][c - 1]) + 1

        for r in range(N, 0, -1):
            for c in range(N, 0, -1):
                if grid[r - 1][c - 1] == 0:
                    dp[r][c] = min(dp[r][c], min(dp[r + 1][c], dp[r][c + 1]) + 1)
                    res = max(res, dp[r][c])

        return res if res < INF else -1
```

```java
public class Solution {
    public int maxDistance(int[][] grid) {
        int N = grid.length;
        int INF = 1000000;
        int[][] dp = new int[N + 2][N + 2];
        for (int[] row : dp) {
            Arrays.fill(row, INF);
        }

        for (int r = 1; r <= N; r++) {
            for (int c = 1; c <= N; c++) {
                if (grid[r - 1][c - 1] == 1) {
                    dp[r][c] = 0;
                } else {
                    dp[r][c] = Math.min(dp[r - 1][c], dp[r][c - 1]) + 1;
                }
            }
        }

        int res = -1;
        for (int r = N; r > 0; r--) {
            for (int c = N; c > 0; c--) {
                if (grid[r - 1][c - 1] == 0) {
                    dp[r][c] = Math.min(dp[r][c], Math.min(dp[r + 1][c], dp[r][c + 1]) + 1);
                    res = Math.max(res, dp[r][c]);
                }
            }
        }
        return res < INF ? res : -1;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   * @return {number}
   */
  maxDistance(grid: number[][]): number {
    const N = grid.length;
    const INF = 1000000;
    let res = -1;
    let dp: number[][] = Array.from({ length: N + 2 }, () => Array(N + 2).fill(INF));

    for (let r = 1; r <= N; r++) {
      for (let c = 1; c <= N; c++) {
        if (grid[r - 1][c - 1] === 1) {
          dp[r][c] = 0;
        } else {
          dp[r][c] = Math.min(dp[r - 1][c], dp[r][c - 1]) + 1;
        }
      }
    }

    for (let r = N; r > 0; r--) {
      for (let c = N; c > 0; c--) {
        if (grid[r - 1][c - 1] === 0) {
          dp[r][c] = Math.min(dp[r][c], Math.min(dp[r + 1][c], dp[r][c + 1]) + 1);
          res = Math.max(res, dp[r][c]);
        }
      }
    }
    return res < INF ? res : -1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n ^ 2)$

## Common Pitfalls

### Not Handling Edge Cases (All Land or All Water)

The problem requires returning -1 if the grid contains only land cells or only water cells. Forgetting this check leads to incorrect results or infinite loops.

```python
# Wrong: doesn't check if there's no water or no land
# BFS from land will never find water, or vice versa
```

### Starting BFS from Water Instead of Land

For multi-source BFS, the sources should be all land cells (value 1), not water cells. Starting from water cells would require running separate BFS from each water cell, which is O(n^4) instead of O(n^2).

```python
# Wrong: starting from water cells
for r in range(N):
    for c in range(N):
        if grid[r][c] == 0:  # Should be == 1
            queue.append((r, c))
```

### Off-by-One Error in Distance Calculation

When using multi-source BFS, land cells start with distance 0 (or 1 in some implementations). A common mistake is mishandling the initial distance, leading to results that are off by one.

```python
# Wrong: land cells marked as 1, so final answer needs adjustment
grid[newR][newC] = grid[r][c] + 1
return res  # Should be res - 1 if land started at 1
```
