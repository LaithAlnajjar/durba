## Prerequisites

Before attempting this problem, you should be comfortable with:

- **2D Array (Grid) Traversal** - Iterating through rows and columns of a matrix
- **Breadth First Search (BFS)** - Finding shortest paths in unweighted graphs/grids
- **Multi-Source BFS** - Starting BFS from multiple sources simultaneously for optimal distance calculation
- **Backtracking** - Exploring all paths with state restoration for brute force solutions

## 1. Brute Force (Backtracking) (May Exceed Time Limit)

### Intuition

For every empty cell (`INF`), we try to **find the shortest path to any treasure (`0`)** by exploring all 4 directions using backtracking DFS.

- DFS explores **all possible paths** from the cell until it hits a treasure (distance `0`), a wall (`-1`), or goes out of bounds.
- We use a `visited` grid so the current path doesn't revisit cells (prevents infinite loops in cycles).
- The answer for that cell is the **minimum** distance found among all DFS paths.

This works but is slow because we repeat DFS from many cells and re-explore the same areas again and again.

### Algorithm

1. Let `INF` represent empty rooms that need a distance.
2. For each cell in the grid:
   - If it is `INF`, run `DFS(cell)` to compute the minimum distance to a `0`.
3. `DFS(r, c)`:
   - If out of bounds / wall (`-1`) / already visited → return `INF`.
   - If current cell is a treasure (`0`) → return `0`.
   - Mark `(r, c)` as visited.
   - Try all 4 directions and take:
     - `min(1 + DFS(neighbor))`
   - Unmark `(r, c)` (backtrack).
   - Return the minimum found.
4. Update `grid[r][c]` with the returned minimum distance.

::tabs-start

```python
class Solution:
    def islandsAndTreasure(self, grid: List[List[int]]) -> None:
        ROWS, COLS = len(grid), len(grid[0])
        directions = [(1, 0), (-1, 0), (0, 1), (0, -1)]
        INF = 2147483647
        visit = [[False for _ in range(COLS)] for _ in range(ROWS)]

        def dfs(r, c):
            if (r < 0 or c < 0 or r >= ROWS or
                c >= COLS or grid[r][c] == -1 or
                visit[r][c]):
                return INF
            if grid[r][c] == 0:
                return 0

            visit[r][c] = True
            res = INF
            for dx, dy in directions:
                res = min(res, 1 + dfs(r + dx, c + dy))
            visit[r][c] = False
            return res

        for r in range(ROWS):
            for c in range(COLS):
                if grid[r][c] == INF:
                    grid[r][c] = dfs(r, c)
```

```java
public class Solution {
    private int[][] directions = {{1, 0}, {-1, 0},
                                  {0, 1}, {0, -1}};
    private int INF = 2147483647;
    private boolean[][] visit;
    private int ROWS, COLS;

    private int dfs(int[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r >= ROWS ||
            c >= COLS || grid[r][c] == -1 || visit[r][c]) {
            return INF;
        }
        if (grid[r][c] == 0) {
            return 0;
        }
        visit[r][c] = true;
        int res = INF;
        for (int[] dir : directions) {
            int cur = dfs(grid, r + dir[0], c + dir[1]);
            if (cur != INF) {
                res = Math.min(res, 1 + cur);
            }
        }
        visit[r][c] = false;
        return res;
    }

    public void islandsAndTreasure(int[][] grid) {
        ROWS = grid.length;
        COLS = grid[0].length;
        visit = new boolean[ROWS][COLS];

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (grid[r][c] == INF) {
                    grid[r][c] = dfs(grid, r, c);
                }
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   * @return {void}
   */
  islandsAndTreasure(grid: number[][]): void {
    let ROWS = grid.length;
    let COLS = grid[0].length;
    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    const INF = 2147483647;
    let visit: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));

    const dfs = (r: number, c: number): number => {
      if (r < 0 || c < 0 || r >= ROWS || c >= COLS || grid[r][c] === -1 || visit[r][c]) {
        return INF;
      }
      if (grid[r][c] === 0) {
        return 0;
      }
      visit[r][c] = true;
      let res = INF;
      for (let [dx, dy] of directions) {
        res = Math.min(res, 1 + dfs(r + dx, c + dy));
      }
      visit[r][c] = false;
      return res;
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === INF) {
          grid[r][c] = dfs(r, c);
        }
      }
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n * 4 ^ {m * n})$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the $grid$.

## 2. Breadth First Search

### Intuition

BFS is perfect for **shortest path in an unweighted grid**.
From one empty cell (`INF`), we expand level-by-level (distance `0`, `1`, `2`, ...). The **first time** we reach a treasure cell (`0`), we are guaranteed that distance is the **minimum steps** needed.

This approach runs a BFS **separately for every `INF` cell**, so it's simpler to think about, but can still be slow because many BFS runs repeat the same work.

### Algorithm

1. Define 4 directions (up, down, left, right) and let `INF` represent empty rooms.
2. For each cell `(r, c)` in the grid:
   - If `grid[r][c] == INF`, run `BFS(r, c)` to find the nearest treasure distance.
   - Replace `grid[r][c]` with that returned distance.
3. `BFS(sr, sc)`:
   - Initialize a queue with `(sr, sc)` and a `visited[ROWS][COLS]`.
   - Set `steps = 0`.
   - While the queue is not empty:
     - Process exactly the current queue size (one BFS "layer").
     - If any popped cell is a treasure (`grid[row][col] == 0`), return `steps`.
     - Otherwise, push valid neighbors (in bounds, not visited, not a wall (`-1`)) into the queue.
     - After finishing the layer, increment `steps`.
   - If BFS ends without finding a treasure, return `INF` (no reachable treasure).

::tabs-start

```python
class Solution:
    def islandsAndTreasure(self, grid: List[List[int]]) -> None:
        ROWS, COLS = len(grid), len(grid[0])
        directions = [(1, 0), (-1, 0), (0, 1), (0, -1)]
        INF = 2147483647

        def bfs(r, c):
            q = deque([(r, c)])
            visit = [[False] * COLS for _ in range(ROWS)]
            visit[r][c] = True
            steps = 0
            while q:
                for _ in range(len(q)):
                    row, col = q.popleft()
                    if grid[row][col] == 0:
                        return steps
                    for dr, dc in directions:
                        nr, nc = row + dr, col + dc
                        if (0 <= nr < ROWS and 0 <= nc < COLS and
                            not visit[nr][nc] and grid[nr][nc] != -1
                        ):
                            visit[nr][nc] = True
                            q.append((nr, nc))
                steps += 1
            return INF

        for r in range(ROWS):
            for c in range(COLS):
                if grid[r][c] == INF:
                    grid[r][c] = bfs(r, c)
```

```java
public class Solution {
    private int[][] directions = {{1, 0}, {-1, 0},
                                  {0, 1}, {0, -1}};
    private int INF = 2147483647;
    private int ROWS, COLS;

    private int bfs(int[][] grid, int r, int c) {
        Queue<int[]> q = new LinkedList<>();
        q.add(new int[]{r, c});
        boolean[][] visit = new boolean[ROWS][COLS];
        visit[r][c] = true;
        int steps = 0;

        while (!q.isEmpty()) {
            int size = q.size();
            for (int i = 0; i < size; i++) {
                int[] curr = q.poll();
                int row = curr[0], col = curr[1];
                if (grid[row][col] == 0) return steps;
                for (int[] dir : directions) {
                    int nr = row + dir[0], nc = col + dir[1];
                    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS &&
                        !visit[nr][nc] && grid[nr][nc] != -1) {
                        visit[nr][nc] = true;
                        q.add(new int[]{nr, nc});
                    }
                }
            }
            steps++;
        }
        return INF;
    }

    public void islandsAndTreasure(int[][] grid) {
        ROWS = grid.length;
        COLS = grid[0].length;

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (grid[r][c] == INF) {
                    grid[r][c] = bfs(grid, r, c);
                }
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   * @return {void}
   */
  islandsAndTreasure(grid: number[][]): void {
    let ROWS = grid.length;
    let COLS = grid[0].length;
    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    const INF = 2147483647;
    let visit: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));

    const bfs = (r: number, c: number): number => {
      const q = new Queue([[r, c]]);
      const visit: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
      visit[r][c] = true;
      let steps = 0;

      while (!q.isEmpty()) {
        let size = q.size();
        for (let i = 0; i < size; i++) {
          const [row, col]: number[] = q.pop();
          if (grid[row][col] === 0) return steps;
          for (let [dr, dc] of directions) {
            const nr = row + dr,
              nc = col + dc;
            if (
              nr >= 0 &&
              nr < ROWS &&
              nc >= 0 &&
              nc < COLS &&
              !visit[nr][nc] &&
              grid[nr][nc] !== -1
            ) {
              visit[nr][nc] = true;
              q.push([nr, nc]);
            }
          }
        }
        steps++;
      }
      return INF;
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === INF) {
          grid[r][c] = bfs(r, c);
        }
      }
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((m * n) ^ 2)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the $grid$.

## 3. Multi Source BFS

### Intuition

Instead of running BFS from **every empty room**, run BFS **once** starting from **all treasures (`0` cells) at the same time**.

Why this works:

- BFS spreads out in "waves" of distance `0`, `1`, `2`, ...
- If we start the queue with **all treasures**, the first time the wave reaches an empty cell, it must be from the **closest treasure** (because BFS guarantees the first visit is the shortest distance in an unweighted grid).
  So each cell gets filled with its minimum distance to **any** treasure.

This avoids repeated work and is the optimal approach.

### Algorithm

1. Put all treasure cells (`grid[r][c] == 0`) into a queue.
2. Mark them visited. Walls (`-1`) are never added.
3. Set `dist = 0`.
4. While the queue is not empty:
   - Process all nodes currently in the queue (this is one BFS level = distance `dist`).
   - For each cell popped:
     - Set `grid[r][c] = dist` (distance to nearest treasure).
     - Try its 4 neighbors:
       - If in bounds, not a wall, and not visited -> mark visited and push to queue.
   - After finishing the level, do `dist += 1`.
5. After BFS ends, every reachable empty room has been updated with its shortest distance; unreachable rooms remain `INF`.

::tabs-start

```python
class Solution:
    def islandsAndTreasure(self, grid: List[List[int]]) -> None:
        ROWS, COLS = len(grid), len(grid[0])
        visit = set()
        q = deque()

        def addCell(r, c):
            if (min(r, c) < 0 or r == ROWS or c == COLS or
                (r, c) in visit or grid[r][c] == -1
            ):
                return
            visit.add((r, c))
            q.append([r, c])

        for r in range(ROWS):
            for c in range(COLS):
                if grid[r][c] == 0:
                    q.append([r, c])
                    visit.add((r, c))

        dist = 0
        while q:
            for i in range(len(q)):
                r, c = q.popleft()
                grid[r][c] = dist
                addCell(r + 1, c)
                addCell(r - 1, c)
                addCell(r, c + 1)
                addCell(r, c - 1)
            dist += 1
```

```java
public class Solution {
    public void islandsAndTreasure(int[][] grid) {
        Queue<int[]> q = new LinkedList<>();
        int m = grid.length;
        int n = grid[0].length;
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                if (grid[i][j] == 0) {
                    q.add(new int[] { i, j });
                }
            }
        }
        if (q.size() == 0) return;

        int[][] dirs = { { -1, 0 }, { 0, -1 },
                         { 1, 0 }, { 0, 1 } };
        while (!q.isEmpty()) {
            int[] node = q.poll();
            int row = node[0];
            int col = node[1];
            for (int[] dir : dirs) {
                int r = row + dir[0];
                int c = col + dir[1];
                if (r >= m || c >= n || r < 0 ||
                    c < 0 || grid[r][c] != Integer.MAX_VALUE) {
                    continue;
                }
                q.add(new int[] { r, c });

                grid[r][c] = grid[row][col] + 1;
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   */
  islandsAndTreasure(grid: number[][]): void {
    let ROWS = grid.length;
    let COLS = grid[0].length;
    let visit = new Set<string>();
    let q = new Queue();

    /**
     * @param {number} r
     * @param {number} c
     */
    function addCell(r: number, c: number): void {
      if (
        Math.min(r, c) < 0 ||
        r === ROWS ||
        c === COLS ||
        visit.has(r + ',' + c) ||
        grid[r][c] === -1
      ) {
        return;
      }
      visit.add(r + ',' + c);
      q.push([r, c]);
    }

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === 0) {
          q.push([r, c]);
          visit.add(r + ',' + c);
        }
      }
    }

    let dist = 0;
    while (!q.isEmpty()) {
      for (let i = q.size(); i > 0; i--) {
        let [r, c]: number[] = q.pop();
        grid[r][c] = dist;
        addCell(r + 1, c);
        addCell(r - 1, c);
        addCell(r, c + 1);
        addCell(r, c - 1);
      }
      dist += 1;
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the $grid$.

## Common Pitfalls

### Starting BFS from Empty Rooms Instead of Treasures

A common mistake is to run BFS from each empty room to find the nearest treasure, resulting in O((m\*n)^2) time complexity. The optimal approach is multi-source BFS starting from all treasures simultaneously, which processes each cell exactly once.

### Not Distinguishing Walls from Unvisited Cells

Walls are represented by `-1` and should never be added to the queue or updated. Confusing the wall value with the infinity value (`2147483647`) for empty rooms can cause incorrect distance calculations or infinite loops.

### Updating Distance Before Adding to Queue

In BFS, the distance should be updated when a cell is first discovered (added to the queue), not when it is processed (removed from the queue). Updating too late can result in cells being added to the queue multiple times with different distances, leading to incorrect results and inefficiency.
