## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Depth First Search (DFS)** - Recursive traversal to explore connected components and paths in grids
- **Breadth First Search (BFS)** - Level-by-level traversal as an alternative approach for grid exploration
- **2D Matrix/Grid Traversal** - Moving in four directions and tracking visited cells
- **Multi-source Search** - Starting BFS/DFS from multiple boundary cells simultaneously

## 1. Brute Force (Backtracking) (Time Limit Exceeded)

### Intuition

For each cell, we try to see **where water can flow** if it starts there.

Rule: water can flow from a cell to a neighbor only if the neighbor’s height is **<= current height** (downhill or flat).

So for every (r, c):

- Run DFS exploring all paths that keep going to **same or lower** heights.
- If during DFS we ever step **out of the grid**:
  - Out of **top/left** boundary ⇒ it can reach the **Pacific**.
  - Out of **bottom/right** boundary ⇒ it can reach the **Atlantic**.
- If both oceans are reachable, include (r, c) in the answer.

To avoid infinite loops, we temporarily mark the current cell as **visited** (here by setting it to `inf`) while exploring, then restore it after backtracking.

### Algorithm

1. For each cell `(r, c)`:
   - Set `pacific = false`, `atlantic = false`.
   - `DFS(r, c, prevVal = +∞)`.
2. `DFS(r, c, prevVal)`:
   - If `r < 0` or `c < 0`: set `pacific = true`, return.
   - If `r == ROWS` or `c == COLS`: set `atlantic = true`, return.
   - If `heights[r][c] > prevVal`: return (can't flow uphill).
   - Mark cell as visited (temporary), explore 4 neighbors with `prevVal = currentHeight`.
   - If both oceans found, you can stop early.
   - Restore the cell value (backtrack).
3. If after `DFS` both flags are `true`, add `(r, c)` to result.
4. Return result list.

::tabs-start

```python
class Solution:
    def pacificAtlantic(self, heights: List[List[int]]) -> List[List[int]]:
        ROWS, COLS = len(heights), len(heights[0])
        directions = [(1, 0), (-1, 0), (0, 1), (0, -1)]

        pacific = atlantic = False

        def dfs(r, c, prevVal):
            nonlocal pacific, atlantic
            if r < 0 or c < 0:
                pacific = True
                return
            if r >= ROWS or c >= COLS:
                atlantic = True
                return
            if heights[r][c] > prevVal:
                return

            tmp = heights[r][c]
            heights[r][c] = float('inf')
            for dx, dy in directions:
                dfs(r + dx, c + dy, tmp)
                if pacific and atlantic:
                    break
            heights[r][c] = tmp

        res = []
        for r in range(ROWS):
            for c in range(COLS):
                pacific = False
                atlantic = False
                dfs(r, c, float('inf'))
                if pacific and atlantic:
                    res.append([r, c])
        return res
```

```java
public class Solution {
    int ROWS, COLS;
    boolean pacific, atlantic;
    int[][] directions = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        ROWS = heights.length;
        COLS = heights[0].length;
        List<List<Integer>> res = new ArrayList<>();

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                pacific = false;
                atlantic = false;
                dfs(heights, r, c, Integer.MAX_VALUE);
                if (pacific && atlantic) {
                    res.add(Arrays.asList(r, c));
                }
            }
        }
        return res;
    }

    private void dfs(int[][] heights, int r, int c, int prevVal) {
        if (r < 0 || c < 0) {
            pacific = true;
            return;
        }
        if (r >= ROWS || c >= COLS) {
            atlantic = true;
            return;
        }
        if (heights[r][c] > prevVal) {
            return;
        }

        int tmp = heights[r][c];
        heights[r][c] = Integer.MAX_VALUE;
        for (int[] dir : directions) {
            dfs(heights, r + dir[0], c + dir[1], tmp);
            if (pacific && atlantic) {
                break;
            }
        }
        heights[r][c] = tmp;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} heights
   * @return {number[][]}
   */
  pacificAtlantic(heights: number[][]): number[][] {
    let ROWS = heights.length,
      COLS = heights[0].length;
    let directions: number[][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    let pacific = false,
      atlantic = false;

    const dfs = (r: number, c: number, prevVal: number): void => {
      if (r < 0 || c < 0) {
        pacific = true;
        return;
      }
      if (r >= ROWS || c >= COLS) {
        atlantic = true;
        return;
      }
      if (heights[r][c] > prevVal) {
        return;
      }

      let tmp = heights[r][c];
      heights[r][c] = Infinity;
      for (let [dx, dy] of directions) {
        dfs(r + dx, c + dy, tmp);
        if (pacific && atlantic) {
          break;
        }
      }
      heights[r][c] = tmp;
    };

    let res: number[][] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        pacific = false;
        atlantic = false;
        dfs(r, c, Infinity);
        if (pacific && atlantic) {
          res.push([r, c]);
        }
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n * 4 ^ {m * n})$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns.

## 2. Depth First Search

### Intuition

Instead of starting DFS from every cell (slow), we reverse the thinking:

A cell can reach an ocean **if water can flow from that cell to the ocean** (downhill/flat).
Reverse it: start from the **ocean borders** and move **uphill/flat** (to neighbors with height >= current).
If you can climb from the ocean to a cell, then that cell can flow down to that ocean.

So we do 2 DFS runs:

- From all **Pacific border** cells (top row + left column) → mark all reachable cells in `pac`
- From all **Atlantic border** cells (bottom row + right column) → mark all reachable cells in `atl`

Answer = cells that are in **both** sets.

### Algorithm

1. Create two visited sets: `pac`, `atl`.
2. `DFS` rule (reverse flow):
   - From cell `(r, c)`, you may go to a neighbor `(nr, nc)` only if
     `heights[nr][nc] >= heights[r][c]` (uphill or same).
3. Run `DFS` from every Pacific border cell, fill `pac`.
4. Run `DFS` from every Atlantic border cell, fill `atl`.
5. For every cell in the grid, if it's in both `pac` and `atl`, add it to result.
6. Return result.

::tabs-start

```python
class Solution:
    def pacificAtlantic(self, heights: List[List[int]]) -> List[List[int]]:
        ROWS, COLS = len(heights), len(heights[0])
        pac, atl = set(), set()

        def dfs(r, c, visit, prevHeight):
            if ((r, c) in visit or
                r < 0 or c < 0 or
                r == ROWS or c == COLS or
                heights[r][c] < prevHeight
            ):
                return
            visit.add((r, c))
            dfs(r + 1, c, visit, heights[r][c])
            dfs(r - 1, c, visit, heights[r][c])
            dfs(r, c + 1, visit, heights[r][c])
            dfs(r, c - 1, visit, heights[r][c])

        for c in range(COLS):
            dfs(0, c, pac, heights[0][c])
            dfs(ROWS - 1, c, atl, heights[ROWS - 1][c])

        for r in range(ROWS):
            dfs(r, 0, pac, heights[r][0])
            dfs(r, COLS - 1, atl, heights[r][COLS - 1])

        res = []
        for r in range(ROWS):
            for c in range(COLS):
                if (r, c) in pac and (r, c) in atl:
                    res.append([r, c])
        return res
```

```java
public class Solution {
    private int[][] directions = {{1, 0}, {-1, 0},
                                  {0, 1}, {0, -1}};
    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        int ROWS = heights.length, COLS = heights[0].length;
        boolean[][] pac = new boolean[ROWS][COLS];
        boolean[][] atl = new boolean[ROWS][COLS];

        for (int c = 0; c < COLS; c++) {
            dfs(0, c, pac, heights);
            dfs(ROWS - 1, c, atl, heights);
        }
        for (int r = 0; r < ROWS; r++) {
            dfs(r, 0, pac, heights);
            dfs(r, COLS - 1, atl, heights);
        }

        List<List<Integer>> res = new ArrayList<>();
        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (pac[r][c] && atl[r][c]) {
                    res.add(Arrays.asList(r, c));
                }
            }
        }
        return res;
    }

    private void dfs(int r, int c, boolean[][] ocean, int[][] heights) {
        ocean[r][c] = true;
        for (int[] d : directions) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nr < heights.length &&
                nc >= 0 && nc < heights[0].length &&
                !ocean[nr][nc] && heights[nr][nc] >= heights[r][c]) {
                dfs(nr, nc, ocean, heights);
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} heights
   * @return {number[][]}
   */
  pacificAtlantic(heights: number[][]): number[][] {
    let ROWS = heights.length,
      COLS = heights[0].length;
    let pac: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    let atl: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));

    const dfs = (r: number, c: number, ocean: boolean[][]): void => {
      ocean[r][c] = true;
      let directions: number[][] = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      for (let [dr, dc] of directions) {
        let nr = r + dr,
          nc = c + dc;
        if (
          nr >= 0 &&
          nr < ROWS &&
          nc >= 0 &&
          nc < COLS &&
          !ocean[nr][nc] &&
          heights[nr][nc] >= heights[r][c]
        ) {
          dfs(nr, nc, ocean);
        }
      }
    };

    for (let c = 0; c < COLS; c++) {
      dfs(0, c, pac);
      dfs(ROWS - 1, c, atl);
    }
    for (let r = 0; r < ROWS; r++) {
      dfs(r, 0, pac);
      dfs(r, COLS - 1, atl);
    }

    let res: number[][] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (pac[r][c] && atl[r][c]) {
          res.push([r, c]);
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns.

## 3. Breadth First Search

### Intuition

Do the same “reverse flow” idea, but with BFS.

A cell can flow to an ocean if you can start from the ocean border and move _backwards_ into the grid using the rule:

- from (r, c) you can go to neighbor (nr, nc) if `heights[nr][nc] >= heights[r][c]`
  (because in the real direction water would flow from higher/equal down to (r, c)).

So:

- Multi-source BFS from all Pacific border cells marks `pac[r][c] = True`
- Multi-source BFS from all Atlantic border cells marks `atl[r][c] = True`
  Cells that are `True` in both are the answer.

### Algorithm

1. Create two boolean grids `pac` and `atl` (same size as `heights`), all `false`.
2. Build two source lists:
   - `pacificSources`: all cells on top row + left column
   - `atlanticSources`: all cells on bottom row + right column
3. Run `BFS(sources, oceanGrid)`:
   - Initialize queue with all sources.
   - While queue not empty:
     - pop `(r, c)`, mark `oceanGrid[r][c] = true`
     - for each neighbor `(nr, nc)` in 4 directions:
       - if inside grid AND not visited in `oceanGrid` AND `heights[nr][nc] >= heights[r][c]`,
         push `(nr, nc)` into queue.
4. Run `BFS` for Pacific → fill `pac`.
5. Run `BFS` for Atlantic → fill `atl`.
6. Iterate all cells; if `pac[r][c]` and `atl[r][c]` are both `true`, add `[r, c]` to result.
7. Return result.

::tabs-start

```python
class Solution:
    def pacificAtlantic(self, heights: List[List[int]]) -> List[List[int]]:
        ROWS, COLS = len(heights), len(heights[0])
        directions = [(1, 0), (-1, 0), (0, 1), (0, -1)]
        pac = [[False] * COLS for _ in range(ROWS)]
        atl = [[False] * COLS for _ in range(ROWS)]

        def bfs(source, ocean):
            q = deque(source)
            while q:
                r, c = q.popleft()
                ocean[r][c] = True
                for dr, dc in directions:
                    nr, nc = r + dr, c + dc
                    if (0 <= nr < ROWS and 0 <= nc < COLS and
                        not ocean[nr][nc] and
                        heights[nr][nc] >= heights[r][c]
                    ):
                        q.append((nr, nc))

        pacific = []
        atlantic = []
        for c in range(COLS):
            pacific.append((0, c))
            atlantic.append((ROWS - 1, c))

        for r in range(ROWS):
            pacific.append((r, 0))
            atlantic.append((r, COLS - 1))

        bfs(pacific, pac)
        bfs(atlantic, atl)

        res = []
        for r in range(ROWS):
            for c in range(COLS):
                if pac[r][c] and atl[r][c]:
                    res.append([r, c])
        return res
```

```java
public class Solution {
    private int[][] directions = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    public List<List<Integer>> pacificAtlantic(int[][] heights) {
        int ROWS = heights.length, COLS = heights[0].length;
        boolean[][] pac = new boolean[ROWS][COLS];
        boolean[][] atl = new boolean[ROWS][COLS];

        Queue<int[]> pacQueue = new LinkedList<>();
        Queue<int[]> atlQueue = new LinkedList<>();

        for (int c = 0; c < COLS; c++) {
            pacQueue.add(new int[]{0, c});
            atlQueue.add(new int[]{ROWS - 1, c});
        }
        for (int r = 0; r < ROWS; r++) {
            pacQueue.add(new int[]{r, 0});
            atlQueue.add(new int[]{r, COLS - 1});
        }

        bfs(pacQueue, pac, heights);
        bfs(atlQueue, atl, heights);

        List<List<Integer>> res = new ArrayList<>();
        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (pac[r][c] && atl[r][c]) {
                    res.add(Arrays.asList(r, c));
                }
            }
        }
        return res;
    }

    private void bfs(Queue<int[]> q, boolean[][] ocean, int[][] heights) {
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int r = cur[0], c = cur[1];
            ocean[r][c] = true;
            for (int[] d : directions) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nr < heights.length && nc >= 0 &&
                    nc < heights[0].length && !ocean[nr][nc] &&
                    heights[nr][nc] >= heights[r][c]) {
                    q.add(new int[]{nr, nc});
                }
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} heights
   * @return {number[][]}
   */
  pacificAtlantic(heights: number[][]): number[][] {
    let ROWS = heights.length,
      COLS = heights[0].length;
    let directions: number[][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    let pac: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    let atl: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));

    let pacQueue = new Queue();
    let atlQueue = new Queue();
    for (let c = 0; c < COLS; c++) {
      pacQueue.push([0, c]);
      atlQueue.push([ROWS - 1, c]);
    }
    for (let r = 0; r < ROWS; r++) {
      pacQueue.push([r, 0]);
      atlQueue.push([r, COLS - 1]);
    }

    const bfs = (queue: any, ocean: boolean[][], heights: number[][]): void => {
      while (!queue.isEmpty()) {
        let [r, c]: number[] = queue.pop();
        ocean[r][c] = true;
        for (let [dr, dc] of directions) {
          let nr = r + dr,
            nc = c + dc;
          if (
            nr >= 0 &&
            nr < ROWS &&
            nc >= 0 &&
            nc < COLS &&
            !ocean[nr][nc] &&
            heights[nr][nc] >= heights[r][c]
          ) {
            queue.push([nr, nc]);
          }
        }
      }
    };
    bfs(pacQueue, pac, heights);
    bfs(atlQueue, atl, heights);

    let res: number[][] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (pac[r][c] && atl[r][c]) {
          res.push([r, c]);
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns.

## Common Pitfalls

### Using the Wrong Flow Direction Comparison

When starting from ocean borders and moving inward, the comparison must check if the neighbor height is greater than or equal to the current height (water flows uphill in reverse). Using the normal downhill comparison (`neighbor <= current`) gives incorrect reachability since the logic is reversed.

### Running Separate DFS/BFS for Each Cell

A brute force approach that runs a full traversal from every cell to check ocean reachability leads to O((m\*n)^2) time complexity or worse. The efficient approach is to run only two traversals total: one multi-source search from all Pacific border cells and one from all Atlantic border cells.

### Not Properly Handling Edge and Corner Cells

Edge cells border one ocean while corner cells border both oceans. A common bug is forgetting that cells on the top row and left column touch the Pacific, while cells on the bottom row and right column touch the Atlantic. Missing any border initialization causes incomplete reachability sets.
