## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Depth First Search (DFS)** - Used to recursively explore all connected land cells in an island
- **Breadth First Search (BFS)** - An alternative traversal using a queue to explore islands level by level
- **Graph Traversal on Grids** - Treating 2D grids as graphs where adjacent cells are connected
- **Union-Find (Disjoint Set Union)** - An advanced technique for grouping connected components efficiently

## 1. Depth First Search

### Intuition

An island is a group of connected `1`s.
To find the **maximum area**, we explore each island fully and count how many cells it contains.

Depth First Search (`dfs`) helps us:

- Start from a land cell
- Visit all connected land cells (up, down, left, right)
- Count the size of that island
- Keep track of the largest size seen

We mark cells as visited so we don't count the same cell twice.

### Algorithm

1. Initialize a visited set to track already counted cells.
2. For each cell in the grid:
   - If it is land (`1`) and not visited, run `dfs` from it.
3. `dfs`:
   - Stop if out of bounds, water (`0`), or already visited.
   - Mark the cell as visited.
   - Return `1 + area from all 4 neighbors`.
4. After each `dfs` call, update the maximum area.
5. Return the maximum area found.

::tabs-start

```python
class Solution:
    def maxAreaOfIsland(self, grid: List[List[int]]) -> int:
        ROWS, COLS = len(grid), len(grid[0])
        visit = set()

        def dfs(r, c):
            if (r < 0 or r == ROWS or c < 0 or
                c == COLS or grid[r][c] == 0 or
                (r, c) in visit
            ):
                return 0
            visit.add((r, c))
            return (1 + dfs(r + 1, c) +
                        dfs(r - 1, c) +
                        dfs(r, c + 1) +
                        dfs(r, c - 1))

        area = 0
        for r in range(ROWS):
            for c in range(COLS):
                area = max(area, dfs(r, c))
        return area
```

```java
public class Solution {
    private static final int[][] directions = {{1, 0}, {-1, 0},
                                               {0, 1}, {0, -1}};

    public int maxAreaOfIsland(int[][] grid) {
        int ROWS = grid.length, COLS = grid[0].length;
        int area = 0;

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (grid[r][c] == 1) {
                    area = Math.max(area, dfs(grid, r, c));
                }
            }
        }

        return area;
    }

    private int dfs(int[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r >= grid.length ||
            c >= grid[0].length || grid[r][c] == 0) {
            return 0;
        }

        grid[r][c] = 0;
        int res = 1;
        for (int[] dir : directions) {
            res += dfs(grid, r + dir[0], c + dir[1]);
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   * @return {number}
   */
  maxAreaOfIsland(grid: number[][]): number {
    const directions: number[][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    const ROWS = grid.length,
      COLS = grid[0].length;

    const dfs = (r: number, c: number): number => {
      if (r < 0 || c < 0 || r >= ROWS || c >= COLS || grid[r][c] === 0) return 0;

      grid[r][c] = 0;
      let res = 1;
      for (const [dr, dc] of directions) {
        res += dfs(r + dr, c + dc);
      }
      return res;
    };

    let area = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === 1) {
          area = Math.max(area, dfs(r, c));
        }
      }
    }

    return area;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the $grid$.

## 2. Breadth First Search

### Intuition

An island is a group of connected `1`s.
To find the **maximum area**, we explore each island completely and count how many cells it has.

Using **Breadth First Search (`bfs`)**:

- Start from a land cell (`1`)
- Visit all connected land cells level by level
- Count each visited cell as part of the island
- Mark cells as `0` to avoid revisiting
- Track the largest island size found

### Algorithm

1. Iterate through every cell in the grid.
2. When a land cell (`1`) is found:
   - Start `bfs` from that cell.
   - Mark it as visited by setting it to `0`.
   - Initialize area count to `1`.
3. During `bfs`:
   - Pop a cell from the queue.
   - Check its 4 neighbors (up, down, left, right).
   - If a neighbor is valid land (`1`), add it to the queue, mark it `0`, and increase area.
4. After `bfs` completes, update the maximum area.
5. Continue scanning the grid.
6. Return the maximum area found.

::tabs-start

```python
class Solution:
    def maxAreaOfIsland(self, grid: List[List[int]]) -> int:
        directions = [[1, 0], [-1, 0], [0, 1], [0, -1]]
        ROWS, COLS = len(grid), len(grid[0])
        area = 0

        def bfs(r, c):
            q = deque()
            grid[r][c] = 0
            q.append((r, c))
            res = 1

            while q:
                row, col = q.popleft()
                for dr, dc in directions:
                    nr, nc = dr + row, dc + col
                    if (nr < 0 or nc < 0 or nr >= ROWS or
                        nc >= COLS or grid[nr][nc] == 0
                    ):
                        continue
                    q.append((nr, nc))
                    grid[nr][nc] = 0
                    res += 1
            return res

        for r in range(ROWS):
            for c in range(COLS):
                if grid[r][c] == 1:
                    area = max(area, bfs(r, c))

        return area
```

```java
public class Solution {
    private static final int[][] directions = {{1, 0}, {-1, 0},
                                               {0, 1}, {0, -1}};

    public int maxAreaOfIsland(int[][] grid) {
        int ROWS = grid.length, COLS = grid[0].length;
        int area = 0;

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (grid[r][c] == 1) {
                    area = Math.max(area, bfs(grid, r, c));
                }
            }
        }

        return area;
    }

    private int bfs(int[][] grid, int r, int c) {
        Queue<int[]> q = new LinkedList<>();
        grid[r][c] = 0;
        q.add(new int[]{r, c});
        int res = 1;

        while (!q.isEmpty()) {
            int[] node = q.poll();
            int row = node[0], col = node[1];

            for (int[] dir : directions) {
                int nr = row + dir[0], nc = col + dir[1];
                if (nr >= 0 && nc >= 0 && nr < grid.length &&
                    nc < grid[0].length && grid[nr][nc] == 1) {
                    q.add(new int[]{nr, nc});
                    grid[nr][nc] = 0;
                    res++;
                }
            }
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   * @return {number}
   */
  maxAreaOfIsland(grid: number[][]): number {
    const directions: number[][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    const ROWS = grid.length,
      COLS = grid[0].length;
    let area = 0;

    const bfs = (r: number, c: number): number => {
      const q = new Queue();
      q.push([r, c]);
      grid[r][c] = 0;
      let res = 1;

      while (!q.isEmpty()) {
        const [row, col]: number[] = q.pop();
        for (const [dr, dc] of directions) {
          const nr = row + dr,
            nc = col + dc;
          if (nr >= 0 && nc >= 0 && nr < ROWS && nc < COLS && grid[nr][nc] === 1) {
            q.push([nr, nc]);
            grid[nr][nc] = 0;
            res++;
          }
        }
      }
      return res;
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === 1) {
          area = Math.max(area, bfs(r, c));
        }
      }
    }

    return area;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the $grid$.

## 3. Disjoint Set Union

### Intuition

Think of each land cell (`1`) as a node in a graph.  
If two land cells are adjacent (up, down, left, right), they belong to the **same island**.

Using **Disjoint Set Union (Union-Find)**:

- Each land cell starts as its own component
- When two neighboring land cells are found, we **union** them
- The size of a connected component represents the **area of that island**
- Track the maximum component size

This approach is useful when you want to group connected components efficiently.

### Algorithm

1. Treat each cell as a unique node using `index = r * COLS + c`.
2. Initialize DSU with `ROWS * COLS` elements.
3. Traverse the grid:
   - If the current cell is land (`1`):
     - Check its `4` neighbors.
     - If a neighbor is also land, union the two cells.
4. After unions, for each land cell:
   - Find the size of its connected component.
   - Update the maximum area.
5. Return the maximum area found.

::tabs-start

```python
class DSU:
    def __init__(self, n):
        self.Parent = list(range(n + 1))
        self.Size = [1] * (n + 1)

    def find(self, node):
        if self.Parent[node] != node:
            self.Parent[node] = self.find(self.Parent[node])
        return self.Parent[node]

    def union(self, u, v):
        pu = self.find(u)
        pv = self.find(v)
        if pu == pv:
            return False
        if self.Size[pu] >= self.Size[pv]:
            self.Size[pu] += self.Size[pv]
            self.Parent[pv] = pu
        else:
            self.Size[pv] += self.Size[pu]
            self.Parent[pu] = pv
        return True

    def getSize(self, node):
        par = self.find(node)
        return self.Size[par]

class Solution:
    def maxAreaOfIsland(self, grid: List[List[int]]) -> int:
        ROWS, COLS = len(grid), len(grid[0])
        dsu = DSU(ROWS * COLS)

        def index(r, c):
            return r * COLS + c

        directions = [(1, 0), (-1, 0), (0, 1), (0, -1)]
        area = 0

        for r in range(ROWS):
            for c in range(COLS):
                if grid[r][c] == 1:
                    for dr, dc in directions:
                        nr, nc = r + dr, c + dc
                        if (nr < 0 or nc < 0 or nr >= ROWS or
                            nc >= COLS or grid[nr][nc] == 0
                        ):
                            continue

                        dsu.union(index(r, c), index(nr, nc))

                    area = max(area, dsu.getSize(index(r, c)))

        return area
```

```java
class DSU {
    private int[] Parent, Size;

    public DSU(int n) {
        Parent = new int[n + 1];
        Size = new int[n + 1];
        for (int i = 0; i <= n; i++) {
            Parent[i] = i;
            Size[i] = 1;
        }
    }

    public int find(int node) {
        if (node != Parent[node]) {
            Parent[node] = find(Parent[node]);
        }
        return Parent[node];
    }

    public boolean union(int u, int v) {
        int pu = find(u);
        int pv = find(v);
        if (pu == pv) return false;
        if (Size[pu] >= Size[pv]) {
            Size[pu] += Size[pv];
            Parent[pv] = pu;
        } else {
            Size[pv] += Size[pu];
            Parent[pu] = pv;
        }
        return true;
    }

    public int getSize(int node) {
        return Size[find(node)];
    }
}

public class Solution {
    public int maxAreaOfIsland(int[][] grid) {
        int ROWS = grid.length;
        int COLS = grid[0].length;
        DSU dsu = new DSU(ROWS * COLS);

        int[][] directions = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        int area = 0;

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (grid[r][c] == 1) {
                    for (int[] d : directions) {
                        int nr = r + d[0];
                        int nc = c + d[1];
                        if (nr >= 0 && nc >= 0 && nr < ROWS &&
                            nc < COLS && grid[nr][nc] == 1) {
                            dsu.union(r * COLS + c, nr * COLS + nc);
                        }
                    }
                    area = Math.max(area, dsu.getSize(r * COLS + c));
                }
            }
        }

        return area;
    }
}
```

```typescript
class DSU {
  private Parent: number[];
  private Size: number[];

  constructor(n: number) {
    this.Parent = Array(n + 1)
      .fill(0)
      .map((_, i) => i);
    this.Size = Array(n + 1).fill(1);
  }

  /**
   * @param {number} node
   * @return {number}
   */
  find(node: number): number {
    if (this.Parent[node] !== node) {
      this.Parent[node] = this.find(this.Parent[node]);
    }
    return this.Parent[node];
  }

  /**
   * @param {number} u
   * @param {number} v
   * @return {boolean}
   */
  union(u: number, v: number): boolean {
    let pu = this.find(u);
    let pv = this.find(v);
    if (pu === pv) return false;
    if (this.Size[pu] >= this.Size[pv]) {
      this.Size[pu] += this.Size[pv];
      this.Parent[pv] = pu;
    } else {
      this.Size[pv] += this.Size[pu];
      this.Parent[pu] = pv;
    }
    return true;
  }

  /**
   * @param {number} node
   * @return {number}
   */
  getSize(node: number): number {
    return this.Size[this.find(node)];
  }
}

class Solution {
  /**
   * @param {number[][]} grid
   * @return {number}
   */
  maxAreaOfIsland(grid: number[][]): number {
    const ROWS = grid.length;
    const COLS = grid[0].length;
    const dsu = new DSU(ROWS * COLS);

    const directions: number[][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    let area = 0;

    const index = (r: number, c: number): number => r * COLS + c;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === 1) {
          for (let [dr, dc] of directions) {
            let nr = r + dr,
              nc = c + dc;
            if (nr >= 0 && nc >= 0 && nr < ROWS && nc < COLS && grid[nr][nc] === 1) {
              dsu.union(index(r, c), index(nr, nc));
            }
          }
          area = Math.max(area, dsu.getSize(index(r, c)));
        }
      }
    }

    return area;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the $grid$.

## Common Pitfalls

### Forgetting to Mark Cells as Visited

A common mistake is not marking cells as visited before or immediately after processing them. This leads to infinite recursion in DFS or infinite loops in BFS, as the same cell gets added to the queue or call stack repeatedly. Always mark a cell as visited (either by using a separate visited set or by modifying the grid value to `0`) before exploring its neighbors.

### Incorrect Boundary Checks

Failing to properly check grid boundaries before accessing `grid[r][c]` causes index-out-of-bounds errors. The order of conditions matters: always check `r >= 0 && r < ROWS && c >= 0 && c < COLS` before checking `grid[r][c]`. Short-circuit evaluation prevents the array access when indices are invalid.

### Counting Area Incorrectly in BFS

In BFS, a subtle bug occurs when you increment the area count at the wrong time. The area should be incremented when a cell is added to the queue and marked as visited, not when it is dequeued. If you increment when dequeuing, you may count the same cell multiple times if it gets added to the queue from different neighbors before being processed.
