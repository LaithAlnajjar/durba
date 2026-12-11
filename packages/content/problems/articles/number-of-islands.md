## Prerequisites

Before attempting this problem, you should be comfortable with:

- **2D Arrays/Matrices** - Navigating and manipulating grid-based data structures
- **Depth First Search (DFS)** - Recursive traversal to explore all connected components
- **Breadth First Search (BFS)** - Level-by-level traversal using a queue
- **Union-Find (Disjoint Set Union)** - Data structure for efficiently tracking connected components

## 1. Depth First Search

### Intuition

Think of the grid as a map where `'1'` is land and `'0'` is water.  
An **island** is a group of connected land cells (up, down, left, right).  
Whenever we find a land cell that hasn’t been visited, we start a DFS to **sink the entire island** by marking all its connected land as water. Each DFS call corresponds to **one island**.

### Algorithm

1. Iterate through every cell in the grid.
2. When a cell with value `'1'` is found:
   - Increment the island count.
   - Run DFS from that cell.
3. In DFS:
   - If the cell is out of bounds or is `'0'`, return.
   - Mark the current cell as `'0'` (visited).
   - Recursively explore all 4 directions (up, down, left, right).
4. Continue until all cells are processed.
5. Return the total island count.

::tabs-start

```python
class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        directions = [[1, 0], [-1, 0], [0, 1], [0, -1]]
        ROWS, COLS = len(grid), len(grid[0])
        islands = 0

        def dfs(r, c):
            if (r < 0 or c < 0 or r >= ROWS or
                c >= COLS or grid[r][c] == "0"
            ):
                return

            grid[r][c] = "0"
            for dr, dc in directions:
                dfs(r + dr, c + dc)

        for r in range(ROWS):
            for c in range(COLS):
                if grid[r][c] == "1":
                    dfs(r, c)
                    islands += 1

        return islands
```

```java
public class Solution {
    private static final int[][] directions = {{1, 0}, {-1, 0},
                                               {0, 1}, {0, -1}};

    public int numIslands(char[][] grid) {
        int ROWS = grid.length, COLS = grid[0].length;
        int islands = 0;

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (grid[r][c] == '1') {
                    dfs(grid, r, c);
                    islands++;
                }
            }
        }

        return islands;
    }

    private void dfs(char[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r >= grid.length ||
            c >= grid[0].length || grid[r][c] == '0') {
            return;
        }

        grid[r][c] = '0';
        for (int[] dir : directions) {
            dfs(grid, r + dir[0], c + dir[1]);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[][]} grid
   * @return {number}
   */
  numIslands(grid: string[][]): number {
    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    const ROWS = grid.length,
      COLS = grid[0].length;
    let islands = 0;

    const dfs = (r: number, c: number): void => {
      if (r < 0 || c < 0 || r >= ROWS || c >= COLS || grid[r][c] === '0') return;

      grid[r][c] = '0';
      for (const [dr, dc] of directions) {
        dfs(r + dr, c + dc);
      }
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === '1') {
          dfs(r, c);
          islands++;
        }
      }
    }

    return islands;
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

Treat the grid like a map where `'1'` represents land and `'0'` represents water.  
Each **island** is a group of connected land cells.  
When we encounter a land cell, we use **BFS** to visit all connected land cells and mark them as water, ensuring the same island is not counted again.

### Algorithm

1. Traverse every cell in the grid.
2. When a `'1'` (land) cell is found:
   - Increment the island count.
   - Start BFS from that cell.
3. In BFS:
   - Push the starting cell into a queue and mark it as `'0'`.
   - While the queue is not empty:
     - Pop a cell.
     - Explore its 4 neighbors (up, down, left, right).
     - If a neighbor is land, mark it as `'0'` and add it to the queue.
4. Continue scanning the grid.
5. Return the total number of islands.

::tabs-start

```python
class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        directions = [[1, 0], [-1, 0], [0, 1], [0, -1]]
        ROWS, COLS = len(grid), len(grid[0])
        islands = 0

        def bfs(r, c):
            q = deque()
            grid[r][c] = "0"
            q.append((r, c))

            while q:
                row, col = q.popleft()
                for dr, dc in directions:
                    nr, nc = dr + row, dc + col
                    if (nr < 0 or nc < 0 or nr >= ROWS or
                        nc >= COLS or grid[nr][nc] == "0"
                    ):
                        continue
                    q.append((nr, nc))
                    grid[nr][nc] = "0"

        for r in range(ROWS):
            for c in range(COLS):
                if grid[r][c] == "1":
                    bfs(r, c)
                    islands += 1

        return islands
```

```java
public class Solution {
    private static final int[][] directions = {{1, 0}, {-1, 0},
                                               {0, 1}, {0, -1}};

    public int numIslands(char[][] grid) {
        int ROWS = grid.length, COLS = grid[0].length;
        int islands = 0;

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (grid[r][c] == '1') {
                    bfs(grid, r, c);
                    islands++;
                }
            }
        }

        return islands;
    }

    private void bfs(char[][] grid, int r, int c) {
        Queue<int[]> q = new LinkedList<>();
        grid[r][c] = '0';
        q.add(new int[]{r, c});

        while (!q.isEmpty()) {
            int[] node = q.poll();
            int row = node[0], col = node[1];

            for (int[] dir : directions) {
                int nr = row + dir[0], nc = col + dir[1];
                if (nr >= 0 && nc >= 0 && nr < grid.length &&
                    nc < grid[0].length && grid[nr][nc] == '1') {
                    q.add(new int[]{nr, nc});
                    grid[nr][nc] = '0';
                }
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[][]} grid
   * @return {number}
   */
  numIslands(grid: string[][]): number {
    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    const ROWS = grid.length,
      COLS = grid[0].length;
    let islands = 0;

    const bfs = (r: number, c: number): void => {
      const q = new Queue();
      q.push([r, c]);
      grid[r][c] = '0';

      while (!q.isEmpty()) {
        const [row, col]: number[] = q.pop();
        for (const [dr, dc] of directions) {
          const nr = row + dr,
            nc = col + dc;
          if (nr >= 0 && nc >= 0 && nr < ROWS && nc < COLS && grid[nr][nc] === '1') {
            q.push([nr, nc]);
            grid[nr][nc] = '0';
          }
        }
      }
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === '1') {
          bfs(r, c);
          islands++;
        }
      }
    }

    return islands;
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

Think of every land cell (`'1'`) as its own separate island initially.  
When two land cells are adjacent (up, down, left, right), they actually belong to the **same island**, so we should **merge** them.

**Disjoint Set Union (Union-Find)** helps us:

- Quickly connect adjacent land cells
- Avoid counting the same island multiple times

Each successful merge reduces the total island count by 1.

### Algorithm

1. Treat each cell as a node and map `(row, col)` to a unique index.
2. Initialize DSU for all cells.
3. Traverse the grid:
   - If a cell is land (`'1'`), increment island count.
   - Check its 4 neighbors.
   - If a neighbor is also land:
     - Union the two cells.
     - If a union actually happens, decrement island count.
4. After processing all cells, the remaining count is the number of islands.
5. Return the island count.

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

class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        ROWS, COLS = len(grid), len(grid[0])
        dsu = DSU(ROWS * COLS)

        def index(r, c):
            return r * COLS + c

        directions = [(1, 0), (-1, 0), (0, 1), (0, -1)]
        islands = 0

        for r in range(ROWS):
            for c in range(COLS):
                if grid[r][c] == '1':
                    islands += 1
                    for dr, dc in directions:
                        nr, nc = r + dr, c + dc
                        if (nr < 0 or nc < 0 or nr >= ROWS or
                            nc >= COLS or grid[nr][nc] == "0"
                        ):
                            continue

                        if dsu.union(index(r, c), index(nr, nc)):
                            islands -= 1

        return islands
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
}

public class Solution {
    public int numIslands(char[][] grid) {
        int ROWS = grid.length;
        int COLS = grid[0].length;
        DSU dsu = new DSU(ROWS * COLS);

        int[][] directions = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
        int islands = 0;

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (grid[r][c] == '1') {
                    islands++;
                    for (int[] d : directions) {
                        int nr = r + d[0];
                        int nc = c + d[1];
                        if (nr >= 0 && nc >= 0 && nr < ROWS &&
                            nc < COLS && grid[nr][nc] == '1') {
                            if (dsu.union(r * COLS + c, nr * COLS + nc)) {
                                islands--;
                            }
                        }
                    }
                }
            }
        }

        return islands;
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
}

class Solution {
  /**
   * @param {character[][]} grid
   * @return {number}
   */
  numIslands(grid: string[][]): number {
    const ROWS = grid.length;
    const COLS = grid[0].length;
    const dsu = new DSU(ROWS * COLS);

    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    let islands = 0;

    const index = (r: number, c: number): number => r * COLS + c;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === '1') {
          islands++;
          for (let [dr, dc] of directions) {
            let nr = r + dr,
              nc = c + dc;
            if (nr >= 0 && nc >= 0 && nr < ROWS && nc < COLS && grid[nr][nc] === '1') {
              if (dsu.union(index(r, c), index(nr, nc))) {
                islands--;
              }
            }
          }
        }
      }
    }

    return islands;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the $grid$.

## Common Pitfalls

### Not Marking Cells as Visited

When exploring an island, you must mark cells as visited (either by changing them to `'0'` or using a visited set). Forgetting this causes infinite loops as the DFS/BFS keeps revisiting the same cells.

```python
# Wrong: doesn't mark visited, infinite loop
if grid[r][c] == '1':
    dfs(r + 1, c)
# Correct: mark as visited
if grid[r][c] == '1':
    grid[r][c] = '0'  # or visited.add((r, c))
    dfs(r + 1, c)
```

### Counting Every Land Cell Instead of Islands

Each island should be counted once when you first encounter it. A common mistake is incrementing the count for every `'1'` cell rather than only incrementing when starting a new DFS/BFS traversal.

### Incorrect Boundary Checks

Always verify that row and column indices are within bounds before accessing the grid. Off-by-one errors or missing boundary checks cause index out of bounds errors.

```python
# Wrong: checks after access
if grid[nr][nc] == '1' and 0 <= nr < rows:
# Correct: check bounds first
if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == '1':
```

### Diagonal Connections

This problem only considers horizontal and vertical connections (4-directional). Including diagonal neighbors incorrectly merges separate islands and undercounts the total.
