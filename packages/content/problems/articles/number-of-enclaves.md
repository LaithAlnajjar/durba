## Prerequisites

Before attempting this problem, you should be comfortable with:

- **2D Grid Traversal** - Understanding how to navigate through a matrix using row/column indices and direction vectors
- **Depth First Search (DFS)** - Recursive exploration of connected components in a graph or grid
- **Breadth First Search (BFS)** - Iterative level-by-level exploration using a queue
- **Union-Find (Disjoint Set Union)** - Data structure for efficiently tracking and merging connected components with path compression and union by rank

## 1. Depth First Search

### Intuition

An enclave is a land cell that cannot reach the grid boundary by walking only on land. Any land cell connected to the boundary can eventually "walk off" the grid, so it is not an enclave. Our strategy is to count total land cells, then subtract those connected to the boundary. We find boundary-connected land by starting `dfs` from every land cell on the boundary and counting all reachable land cells.

### Algorithm

1. Iterate through the grid, counting total land cells.
2. For each land cell on the boundary (first/last row or first/last column), run `dfs` to count all connected land cells.
3. The `dfs` marks cells as visited and returns the count of land cells in that component.
4. Subtract the boundary-connected land count from total land to get enclaves.

::tabs-start

```python
class Solution:
    def numEnclaves(self, grid: List[List[int]]) -> int:
        ROWS, COLS = len(grid), len(grid[0])
        direct = [[0, 1], [0, -1], [1, 0], [-1, 0]]

        # Return num of land cells
        def dfs(r, c):
            if (r < 0 or c < 0 or
                r == ROWS or c == COLS or
                not grid[r][c] or (r, c) in visit):
                return 0
            visit.add((r, c))
            res = 1
            for dr, dc in direct:
                res += dfs(r + dr, c + dc)
            return res

        visit = set()
        land, borderLand = 0, 0
        for r in range(ROWS):
            for c in range(COLS):
                land += grid[r][c]
                if (grid[r][c] and (r, c) not in visit and
                    (c in [0, COLS - 1] or r in [0, ROWS - 1])):
                    borderLand += dfs(r, c)

        return land - borderLand
```

```java
public class Solution {
    private int ROWS, COLS;
    private boolean[][] visit;
    private int[][] direct = {{0, 1}, {0, -1}, {1, 0}, {-1, 0}};

    public int numEnclaves(int[][] grid) {
        this.ROWS = grid.length;
        this.COLS = grid[0].length;
        this.visit = new boolean[ROWS][COLS];

        int land = 0, borderLand = 0;
        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                land += grid[r][c];
                if (grid[r][c] == 1 && !visit[r][c] &&
                    (r == 0 || r == ROWS - 1 || c == 0 || c == COLS - 1)) {
                    borderLand += dfs(r, c, grid);
                }
            }
        }
        return land - borderLand;
    }

    private int dfs(int r, int c, int[][] grid) {
        if (r < 0 || c < 0 || r == ROWS || c == COLS ||
            grid[r][c] == 0 || visit[r][c]) {
            return 0;
        }
        visit[r][c] = true;
        int res = 1;
        for (int[] d : direct) {
            res += dfs(r + d[0], c + d[1], grid);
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
  numEnclaves(grid: number[][]): number {
    const ROWS = grid.length,
      COLS = grid[0].length;
    const visit: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const direct = [0, 1, 0, -1, 0];

    const dfs = (r: number, c: number): number => {
      if (r < 0 || c < 0 || r === ROWS || c === COLS || grid[r][c] === 0 || visit[r][c]) {
        return 0;
      }
      visit[r][c] = true;
      let res = 1;
      for (let d = 0; d < 4; d++) {
        res += dfs(r + direct[d], c + direct[d + 1]);
      }
      return res;
    };

    let land = 0,
      borderLand = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        land += grid[r][c];
        if (
          grid[r][c] === 1 &&
          !visit[r][c] &&
          (r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1)
        ) {
          borderLand += dfs(r, c);
        }
      }
    }
    return land - borderLand;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the given grid.

## 2. Breadth First Search

### Intuition

`bfs` offers an iterative approach to the same problem. Instead of recursive `dfs`, we use a queue to explore boundary-connected land cells. We first add all boundary land cells to the queue, then process them level by level, marking visited cells. After `bfs` completes, we have counted all land that can reach the boundary. The remaining land cells are enclaves.

### Algorithm

1. Count total land cells while iterating through the grid.
2. Add all boundary land cells to a queue and mark them visited.
3. Process the queue: for each cell, increment boundary land count and add unvisited land neighbors to the queue.
4. Return total land minus boundary-connected land.

::tabs-start

```python
class Solution:
    def numEnclaves(self, grid: list[list[int]]) -> int:
        ROWS, COLS = len(grid), len(grid[0])
        direct = [[0, 1], [0, -1], [1, 0], [-1, 0]]
        visit = [[False] * COLS for _ in range(ROWS)]
        q = deque()

        land, borderLand = 0, 0
        for r in range(ROWS):
            for c in range(COLS):
                land += grid[r][c]
                if (grid[r][c] == 1 and
                    (r in [0, ROWS - 1] or c in [0, COLS - 1])
                ):
                    q.append((r, c))
                    visit[r][c] = True

        while q:
            r, c = q.popleft()
            borderLand += 1
            for dr, dc in direct:
                nr, nc = r + dr, c + dc
                if (0 <= nr < ROWS and 0 <= nc < COLS and
                    grid[nr][nc] == 1 and not visit[nr][nc]
                ):
                    q.append((nr, nc))
                    visit[nr][nc] = True

        return land - borderLand
```

```java
public class Solution {
    public int numEnclaves(int[][] grid) {
        int ROWS = grid.length, COLS = grid[0].length;
        int[][] direct = {{0, 1}, {0, -1}, {1, 0}, {-1, 0}};
        boolean[][] visit = new boolean[ROWS][COLS];
        Queue<int[]> q = new LinkedList<>();

        int land = 0, borderLand = 0;
        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                land += grid[r][c];
                if (grid[r][c] == 1 && (r == 0 || r == ROWS - 1 ||
                    c == 0 || c == COLS - 1)) {
                    q.offer(new int[]{r, c});
                    visit[r][c] = true;
                }
            }
        }

        while (!q.isEmpty()) {
            int[] cell = q.poll();
            int r = cell[0], c = cell[1];
            borderLand++;

            for (int[] d : direct) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nc >= 0 && nr < ROWS && nc < COLS &&
                    grid[nr][nc] == 1 && !visit[nr][nc]) {
                    q.offer(new int[]{nr, nc});
                    visit[nr][nc] = true;
                }
            }
        }

        return land - borderLand;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} grid
   * @return {number}
   */
  numEnclaves(grid: number[][]): number {
    const ROWS = grid.length,
      COLS = grid[0].length;
    const direct = [0, 1, 0, -1, 0];
    const visit: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const q = new Queue();

    let land = 0,
      borderLand = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        land += grid[r][c];
        if (grid[r][c] === 1 && (r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1)) {
          q.push([r, c]);
          visit[r][c] = true;
        }
      }
    }

    while (!q.isEmpty()) {
      let [r, c]: number[] = q.pop();
      borderLand++;
      for (let d = 0; d < 4; d++) {
        let nr = r + direct[d],
          nc = c + direct[d + 1];
        if (nr >= 0 && nc >= 0 && nr < ROWS && nc < COLS && grid[nr][nc] === 1 && !visit[nr][nc]) {
          q.push([nr, nc]);
          visit[nr][nc] = true;
        }
      }
    }

    return land - borderLand;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the given grid.

## 3. Disjoint Set Union

### Intuition

Union-Find provides another perspective on this problem. We create a virtual boundary node and union all boundary land cells with it. We also union adjacent land cells together. After processing, the size of the boundary node's component tells us how many land cells can reach the boundary. The answer is total land minus this count (plus 1 to account for the virtual node itself being counted in the size).

### Algorithm

1. Create a DSU with size `ROWS * COLS + 1`, where index `N` represents the boundary.
2. For each land cell:
   - Count it toward total land.
   - Union with adjacent land cells.
   - If on the boundary (neighbor out of bounds), union with the virtual boundary node `N`.
3. Get the size of the boundary component using `find(N)`.
4. Return `land - borderLand + 1` (the +1 adjusts for the virtual boundary node).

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
        pu, pv = self.find(u), self.find(v)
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
    def numEnclaves(self, grid: list[list[int]]) -> int:
        ROWS, COLS = len(grid), len(grid[0])
        N = ROWS * COLS
        def index(r, c):
            return r * COLS + c

        dsu = DSU(N)
        directions = [0, 1, 0, -1, 0]
        land = 0
        for r in range(ROWS):
            for c in range(COLS):
                if grid[r][c] == 0:
                    continue
                land += 1
                for d in range(4):
                    nr, nc = r + directions[d], c + directions[d + 1]
                    if 0 <= nr < ROWS and 0 <= nc < COLS:
                        if grid[nr][nc] == 1:
                            dsu.union(index(r, c), index(nr, nc))
                    else:
                        dsu.union(N, index(r, c))

        borderLand = dsu.Size[dsu.find(N)]
        return land - borderLand + 1
```

```java
class DSU {
    int[] Parent, Size;

    public DSU(int n) {
        Parent = new int[n + 1];
        Size = new int[n + 1];
        for (int i = 0; i <= n; i++) {
            Parent[i] = i;
            Size[i] = 1;
        }
    }

    public int find(int node) {
        if (Parent[node] != node) {
            Parent[node] = find(Parent[node]);
        }
        return Parent[node];
    }

    public boolean union(int u, int v) {
        int pu = find(u), pv = find(v);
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
    public int numEnclaves(int[][] grid) {
        int ROWS = grid.length, COLS = grid[0].length;
        int N = ROWS * COLS;
        DSU dsu = new DSU(N);
        int[] directions = {0, 1, 0, -1, 0};
        int land = 0;

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (grid[r][c] == 0) continue;
                land++;
                for (int d = 0; d < 4; d++) {
                    int nr = r + directions[d], nc = c + directions[d + 1];
                    if (nr >= 0 && nc >= 0 && nr < ROWS && nc < COLS) {
                        if (grid[nr][nc] == 1) {
                            dsu.union(r * COLS + c, nr * COLS + nc);
                        }
                    } else {
                        dsu.union(N, r * COLS + c);
                    }
                }
            }
        }

        int borderLand = dsu.Size[dsu.find(N)];
        return land - borderLand + 1;
    }
}
```

```typescript
class DSU {
  parent: number[];
  size: number[];

  /**
   * @constructor
   * @param {number} n
   */
  constructor(n: number) {
    this.parent = Array.from({ length: n + 1 }, (_, i) => i);
    this.size = new Array(n + 1).fill(1);
  }

  /**
   * @param {number} node
   * @return {number}
   */
  find(node: number): number {
    if (this.parent[node] !== node) {
      this.parent[node] = this.find(this.parent[node]);
    }
    return this.parent[node];
  }

  /**
   * @param {number} u
   * @param {number} u=v
   * @return {boolean}
   */
  union(u: number, v: number): boolean {
    let pu = this.find(u),
      pv = this.find(v);
    if (pu === pv) return false;
    if (this.size[pu] >= this.size[pv]) {
      this.size[pu] += this.size[pv];
      this.parent[pv] = pu;
    } else {
      this.size[pv] += this.size[pu];
      this.parent[pu] = pv;
    }
    return true;
  }
}

class Solution {
  /**
   * @param {number[][]} grid
   * @return {number}
   */
  numEnclaves(grid: number[][]): number {
    const ROWS = grid.length,
      COLS = grid[0].length;
    const N = ROWS * COLS;
    const dsu = new DSU(N);
    const directions = [0, 1, 0, -1, 0];
    let land = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c] === 0) continue;
        land++;
        for (let d = 0; d < 4; d++) {
          let nr = r + directions[d],
            nc = c + directions[d + 1];
          if (nr >= 0 && nc >= 0 && nr < ROWS && nc < COLS) {
            if (grid[nr][nc] === 1) {
              dsu.union(r * COLS + c, nr * COLS + nc);
            }
          } else {
            dsu.union(N, r * COLS + c);
          }
        }
      }
    }

    const borderLand = dsu.size[dsu.find(N)];
    return land - borderLand + 1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the given grid.

## Common Pitfalls

### Counting All Land Cells Instead of Enclaves Only

A common mistake is to count all land cells that are not on the boundary. However, an enclave is defined as land that cannot reach any boundary cell through adjacent land connections. Interior land cells connected to boundary land are not enclaves and must be excluded from the count.

### Starting DFS/BFS From Interior Cells Instead of Boundary

The efficient approach starts traversal from boundary land cells and marks all reachable land. Starting from each interior cell and checking if it can reach the boundary is much slower and prone to errors. Always initiate searches from boundary cells to find non-enclave land.

### Off-by-One Errors in Boundary Detection

When checking if a cell is on the boundary, ensure you correctly identify cells where row equals 0 or `ROWS - 1`, and column equals 0 or `COLS - 1`. Using incorrect boundary conditions (like `row == ROWS` instead of `row == ROWS - 1`) will cause cells to be misclassified as boundary or interior cells.
