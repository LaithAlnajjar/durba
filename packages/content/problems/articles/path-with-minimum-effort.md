## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Dijkstra's Algorithm** - Finding shortest paths using a priority queue with modified cost function
- **Binary Search** - Searching for the minimum feasible effort value
- **Depth First Search (DFS)** - Checking path reachability under a given constraint
- **Union-Find / Disjoint Set Union (DSU)** - Connecting components to determine reachability (Kruskal's approach)
- **2D Grid Traversal** - Moving in four directions and handling grid boundaries

## 1. Dijkstra's Algorithm

### Intuition

The effort of a path is defined as the maximum absolute difference between consecutive cells along that path. We want to minimize this maximum difference. Dijkstra's algorithm fits well because we can treat the "effort so far" as the cost and always expand the path with the smallest maximum effort. When we reach the destination, we have found the path with minimum effort.

### Algorithm

1. Initialize a min-heap with `(0, 0, 0)` representing `(effort, row, col)` starting at the top-left cell.
2. Maintain a distance array where `dist[r][c]` stores the minimum effort to reach cell `(r, c)`. Initialize all values to infinity except `dist[0][0] = 0`.
3. Pop the cell with the smallest effort from the heap. If it is the destination, return the effort.
4. For each of the four neighbors, calculate the new effort as the maximum of the current effort and the absolute height difference.
5. If this new effort is better than the recorded distance for the neighbor, update it and push the neighbor to the heap.
6. Continue until the destination is reached.

::tabs-start

```python
class Solution:
    def minimumEffortPath(self, heights: List[List[int]]) -> int:
        ROWS, COLS = len(heights), len(heights[0])
        minHeap = [[0, 0, 0]]  # [diff, row, col]
        visit = set()
        directions = [[0, 1], [0, -1], [1, 0], [-1, 0]]

        while minHeap:
            diff, r, c = heapq.heappop(minHeap)

            if (r, c) in visit:
                continue

            visit.add((r, c))

            if (r, c) == (ROWS - 1, COLS - 1):
                return diff

            for dr, dc in directions:
                newR, newC = r + dr, c + dc
                if (
                    newR < 0 or newC < 0 or
                    newR >= ROWS or newC >= COLS or
                    (newR, newC) in visit
                ):
                    continue

                newDiff = max(diff, abs(heights[r][c] - heights[newR][newC]))
                heapq.heappush(minHeap, [newDiff, newR, newC])

        return 0
```

```java
public class Solution {
    public int minimumEffortPath(int[][] heights) {
        int rows = heights.length;
        int cols = heights[0].length;
        int[][] dist = new int[rows][cols];
        for (int[] row : dist) {
            Arrays.fill(row, Integer.MAX_VALUE);
        }
        dist[0][0] = 0;

        PriorityQueue<int[]> minHeap = new PriorityQueue<>((a, b) -> a[0] - b[0]);
        minHeap.offer(new int[]{0, 0, 0}); // {diff, row, col}

        int[][] directions = {{0, 1}, {0, -1}, {1, 0}, {-1, 0}};

        while (!minHeap.isEmpty()) {
            int[] curr = minHeap.poll();
            int diff = curr[0], r = curr[1], c = curr[2];

            if (r == rows - 1 && c == cols - 1) return diff;
            if (dist[r][c] < diff) continue;

            for (int[] dir : directions) {
                int newR = r + dir[0], newC = c + dir[1];
                if (newR < 0 || newC < 0 || newR >= rows || newC >= cols) {
                    continue;
                }

                int newDiff = Math.max(diff, Math.abs(heights[r][c] - heights[newR][newC]));
                if (newDiff < dist[newR][newC]) {
                    dist[newR][newC] = newDiff;
                    minHeap.offer(new int[]{newDiff, newR, newC});
                }
            }
        }

        return 0;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} heights
   * @return {number}
   */
  minimumEffortPath(heights: number[][]): number {
    const rows = heights.length;
    const cols = heights[0].length;
    const dist: number[][] = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
    dist[0][0] = 0;

    const minHeap = new MinPriorityQueue((a: number[]) => a[0]);
    minHeap.enqueue([0, 0, 0]); // [diff, row, col]

    const directions: number[][] = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ];

    while (!minHeap.isEmpty()) {
      const [diff, r, c]: number[] = minHeap.dequeue();

      if (r === rows - 1 && c === cols - 1) return diff;
      if (dist[r][c] < diff) continue;

      for (const [dr, dc] of directions) {
        const newR = r + dr;
        const newC = c + dc;
        if (newR < 0 || newC < 0 || newR >= rows || newC >= cols) {
          continue;
        }

        const newDiff = Math.max(diff, Math.abs(heights[r][c] - heights[newR][newC]));
        if (newDiff < dist[newR][newC]) {
          dist[newR][newC] = newDiff;
          minHeap.enqueue([newDiff, newR, newC]);
        }
      }
    }

    return 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n * \log (m * n))$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the given matrix.

## 2. Binary Search + DFS

### Intuition

We can binary search on the answer. For a given effort limit, we check whether it is possible to reach the destination using only edges with absolute differences at most that limit. `dfs` explores if a valid path exists under the constraint. If a path exists, we try a smaller limit; otherwise, we try a larger one.

### Algorithm

1. Binary search on the effort limit between `0` and `1,000,000` (the maximum possible difference).
2. For each candidate limit (`mid`), run a `dfs` from `(0, 0)` to check if we can reach `(ROWS-1, COLS-1)` using only edges with absolute difference at most `mid`.
3. In the `dfs`, mark cells as visited and only move to neighbors where the height difference is within the limit.
4. If the `dfs` reaches the destination, the limit is feasible. Record it and search for a smaller limit.
5. If the `dfs` fails, search for a larger limit.
6. Return the smallest feasible limit found.

::tabs-start

```python
class Solution:
    def minimumEffortPath(self, heights: List[List[int]]) -> int:
        ROWS, COLS = len(heights), len(heights[0])
        directions = [[0, 1], [0, -1], [1, 0], [-1, 0]]

        def dfs(r, c, limit, visited):
            if r == ROWS - 1 and c == COLS - 1:
                return True

            visited.add((r, c))
            for dr, dc in directions:
                newR, newC = r + dr, c + dc
                if (newR < 0 or newC < 0 or
                    newR >= ROWS or newC >= COLS or
                    (newR, newC) in visited or
                    abs(heights[newR][newC] - heights[r][c]) > limit):
                    continue

                if dfs(newR, newC, limit, visited):
                    return True
            return False

        l, r = 0, 1000000
        res = r

        while l <= r:
            mid = (l + r) // 2
            if dfs(0, 0, mid, set()):
                res = mid
                r = mid - 1
            else:
                l = mid + 1

        return res
```

```java
public class Solution {
    private int ROWS, COLS;
    private int[][] heights;
    private int[][] directions = {{0, 1}, {0, -1}, {1, 0}, {-1, 0}};
    private boolean[][] visited;

    public int minimumEffortPath(int[][] heights) {
        this.heights = heights;
        this.ROWS = heights.length;
        this.COLS = heights[0].length;
        this.visited = new boolean[ROWS][COLS];

        int l = 0, r = 1_000_000, res = r;

        while (l <= r) {
            int mid = (l + r) / 2;
            for (boolean[] row : visited) Arrays.fill(row, false);
            if (dfs(0, 0, mid)) {
                res = mid;
                r = mid - 1;
            } else {
                l = mid + 1;
            }
        }

        return res;
    }

    private boolean dfs(int r, int c, int limit) {
        if (r == ROWS - 1 && c == COLS - 1) {
            return true;
        }

        visited[r][c] = true;
        for (int[] dir : directions) {
            int newR = r + dir[0];
            int newC = c + dir[1];
            if (newR < 0 || newC < 0 || newR >= ROWS || newC >= COLS || visited[newR][newC]) {
                continue;
            }
            if (Math.abs(heights[newR][newC] - heights[r][c]) > limit) {
                continue;
            }
            if (dfs(newR, newC, limit)) {
                return true;
            }
        }
        return false;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} heights
   * @return {number}
   */
  minimumEffortPath(heights: number[][]): number {
    const ROWS = heights.length;
    const COLS = heights[0].length;
    const directions: number[][] = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ];
    let visited: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));

    const dfs = (r: number, c: number, limit: number): boolean => {
      if (r === ROWS - 1 && c === COLS - 1) {
        return true;
      }

      visited[r][c] = true;
      for (const [dr, dc] of directions) {
        const newR = r + dr;
        const newC = c + dc;

        if (newR < 0 || newC < 0 || newR >= ROWS || newC >= COLS || visited[newR][newC]) {
          continue;
        }
        if (Math.abs(heights[newR][newC] - heights[r][c]) > limit) {
          continue;
        }
        if (dfs(newR, newC, limit)) {
          return true;
        }
      }
      return false;
    };

    let l = 0,
      r = 1_000_000,
      res = r;
    while (l <= r) {
      const mid = Math.floor((l + r) / 2);
      for (const row of visited) {
        row.fill(false);
      }
      if (dfs(0, 0, mid)) {
        res = mid;
        r = mid - 1;
      } else {
        l = mid + 1;
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n * \log (m * n))$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the given matrix.

## 3. Kruskal's Algorithm

### Intuition

We can view the grid as a graph where each cell is a node and edges connect adjacent cells with weights equal to the absolute height difference. The problem becomes finding the path from top-left to bottom-right that minimizes the maximum edge weight. Kruskal's algorithm processes edges in sorted order, and we stop as soon as the source and destination become connected. The last edge added determines the minimum effort.

### Algorithm

1. Create a list of all edges between adjacent cells, where each edge stores `(weight, cell1, cell2)`. Map each cell to a unique index.
2. Sort edges by weight in ascending order.
3. Initialize a Disjoint Set Union (DSU) data structure.
4. Process edges one by one. For each edge, union the two cells.
5. After each union, check if the top-left cell (index `0`) and bottom-right cell are connected.
6. If connected, return the current edge weight as the answer.
7. If the grid has only one cell, return `0`.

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
        if self.Size[pu] < self.Size[pv]:
            pu, pv = pv, pu
        self.Size[pu] += self.Size[pv]
        self.Parent[pv] = pu
        return True

class Solution:
    def minimumEffortPath(self, heights: List[List[int]]) -> int:
        ROWS, COLS = len(heights), len(heights[0])
        edges = []
        for r in range(ROWS):
            for c in range(COLS):
                if r + 1 < ROWS:
                    edges.append((abs(heights[r][c] - heights[r + 1][c]), r * COLS + c, (r + 1) * COLS + c))
                if c + 1 < COLS:
                    edges.append((abs(heights[r][c] - heights[r][c + 1]), r * COLS + c, r * COLS + c + 1))

        edges.sort()
        dsu = DSU(ROWS * COLS)
        for weight, u, v in edges:
            dsu.union(u, v)
            if dsu.find(0) == dsu.find(ROWS * COLS - 1):
                return weight
        return 0
```

```java
class DSU {
    private int[] Parent;
    private int[] Size;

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
        int pu = find(u);
        int pv = find(v);
        if (pu == pv) {
            return false;
        }
        if (Size[pu] < Size[pv]) {
            int temp = pu;
            pu = pv;
            pv = temp;
        }
        Size[pu] += Size[pv];
        Parent[pv] = pu;
        return true;
    }
}

public class Solution {
    public int minimumEffortPath(int[][] heights) {
        int ROWS = heights.length;
        int COLS = heights[0].length;
        List<int[]> edges = new ArrayList<>();
        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (r + 1 < ROWS) {
                    edges.add(new int[]{Math.abs(heights[r][c] - heights[r + 1][c]), r * COLS + c, (r + 1) * COLS + c});
                }
                if (c + 1 < COLS) {
                    edges.add(new int[]{Math.abs(heights[r][c] - heights[r][c + 1]), r * COLS + c, r * COLS + c + 1});
                }
            }
        }

        edges.sort(Comparator.comparingInt(a -> a[0]));
        DSU dsu = new DSU(ROWS * COLS);
        for (int[] edge : edges) {
            int weight = edge[0], u = edge[1], v = edge[2];
            dsu.union(u, v);
            if (dsu.find(0) == dsu.find(ROWS * COLS - 1)) {
                return weight;
            }
        }
        return 0;
    }
}
```

```typescript
class DSU {
  private Parent: number[];
  private Size: number[];

  /**
   * @constructor
   * @param {number} n
   */
  constructor(n: number) {
    this.Parent = Array.from({ length: n + 1 }, (_, i) => i);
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
    let pu = this.find(u),
      pv = this.find(v);
    if (pu === pv) return false;
    if (this.Size[pu] < this.Size[pv]) [pu, pv] = [pv, pu];
    this.Size[pu] += this.Size[pv];
    this.Parent[pv] = pu;
    return true;
  }
}

class Solution {
  /**
   * @param {number[][]} heights
   * @return {number}
   */
  minimumEffortPath(heights: number[][]): number {
    const ROWS = heights.length;
    const COLS = heights[0].length;
    const edges: number[][] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (r + 1 < ROWS) {
          edges.push([
            Math.abs(heights[r][c] - heights[r + 1][c]),
            r * COLS + c,
            (r + 1) * COLS + c,
          ]);
        }
        if (c + 1 < COLS) {
          edges.push([Math.abs(heights[r][c] - heights[r][c + 1]), r * COLS + c, r * COLS + c + 1]);
        }
      }
    }

    edges.sort((a, b) => a[0] - b[0]);
    const dsu = new DSU(ROWS * COLS);
    for (const [weight, u, v] of edges) {
      dsu.union(u, v);
      if (dsu.find(0) === dsu.find(ROWS * COLS - 1)) {
        return weight;
      }
    }
    return 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n * \log (m * n))$
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the given matrix.

## 4. Shortest Path Faster Algorithm

### Intuition

SPFA can also solve this problem by treating effort as the distance metric. We use a queue to process cells and update their minimum effort when a better path is found. Unlike Dijkstra's, SPFA does not require a priority queue, trading off guaranteed optimal ordering for simplicity and potential efficiency on some inputs.

### Algorithm

1. Initialize a `dist` array with infinity for all cells except `dist[0] = 0` for the starting cell.
2. Use a queue and add the starting cell. Track which cells are currently in the queue.
3. Dequeue a cell and mark it as not in the queue.
4. For each neighbor, compute the new effort as `max(current effort, height difference)`.
5. If the new effort is less than the neighbor's recorded effort, update it. If the neighbor is not in the queue, add it.
6. Continue until the queue is empty and return `dist` for the bottom-right cell.

::tabs-start

```python
class Solution:
    def minimumEffortPath(self, heights: List[List[int]]) -> int:
        ROWS, COLS = len(heights), len(heights[0])
        dist = [float('inf')] * (ROWS * COLS)
        dist[0] = 0
        in_queue = [False] * (ROWS * COLS)

        def index(r, c):
            return r * COLS + c

        queue = deque([0])
        in_queue[0] = True
        directions = [(0, 1), (0, -1), (1, 0), (-1, 0)]

        while queue:
            u = queue.popleft()
            in_queue[u] = False
            r, c = divmod(u, COLS)

            for dr, dc in directions:
                newR, newC = r + dr, c + dc
                if 0 <= newR < ROWS and 0 <= newC < COLS:
                    v = index(newR, newC)
                    weight = abs(heights[r][c] - heights[newR][newC])
                    new_dist = max(dist[u], weight)
                    if new_dist < dist[v]:
                        dist[v] = new_dist
                        if not in_queue[v]:
                            queue.append(v)
                            in_queue[v] = True

        return dist[ROWS * COLS - 1]
```

```java
public class Solution {
    public int minimumEffortPath(int[][] heights) {
        int ROWS = heights.length, COLS = heights[0].length;
        int[] dist = new int[ROWS * COLS];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[0] = 0;

        boolean[] inQueue = new boolean[ROWS * COLS];
        Queue<Integer> queue = new LinkedList<>();
        queue.offer(0);
        inQueue[0] = true;

        int[][] directions = {{0, 1}, {0, -1}, {1, 0}, {-1, 0}};

        while (!queue.isEmpty()) {
            int u = queue.poll();
            inQueue[u] = false;

            int r = u / COLS, c = u % COLS;

            for (int[] dir : directions) {
                int newR = r + dir[0], newC = c + dir[1];
                if (newR >= 0 && newC >= 0 && newR < ROWS && newC < COLS) {
                    int v = newR * COLS + newC;
                    int weight = Math.abs(heights[r][c] - heights[newR][newC]);
                    int newDist = Math.max(dist[u], weight);
                    if (newDist < dist[v]) {
                        dist[v] = newDist;
                        if (!inQueue[v]) {
                            queue.offer(v);
                            inQueue[v] = true;
                        }
                    }
                }
            }
        }

        return dist[ROWS * COLS - 1];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} heights
   * @return {number}
   */
  minimumEffortPath(heights: number[][]): number {
    const ROWS = heights.length,
      COLS = heights[0].length;
    const dist: number[] = Array(ROWS * COLS).fill(Infinity);
    dist[0] = 0;

    const inQueue: boolean[] = Array(ROWS * COLS).fill(false);
    const queue = new Queue();
    queue.push(0);
    inQueue[0] = true;

    const directions: number[][] = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ];

    while (!queue.isEmpty()) {
      const u: number = queue.pop();
      inQueue[u] = false;

      const r = Math.floor(u / COLS),
        c = u % COLS;
      for (const [dr, dc] of directions) {
        const newR = r + dr,
          newC = c + dc;
        if (newR >= 0 && newC >= 0 && newR < ROWS && newC < COLS) {
          const v = newR * COLS + newC;
          const weight = Math.abs(heights[r][c] - heights[newR][newC]);
          const newDist = Math.max(dist[u], weight);
          if (newDist < dist[v]) {
            dist[v] = newDist;
            if (!inQueue[v]) {
              queue.push(v);
              inQueue[v] = true;
            }
          }
        }
      }
    }

    return dist[ROWS * COLS - 1];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(m * n)$ time in average case.
  - $O(m ^ 2 * n ^ 2)$ time in worst case.
- Space complexity: $O(m * n)$

> Where $m$ is the number of rows and $n$ is the number of columns in the given matrix.

## Common Pitfalls

### Summing Differences Instead of Taking Maximum

The effort of a path is defined as the maximum absolute difference along the path, not the sum. Using addition instead of `max()` when computing the new effort will give incorrect results. Always compute `newEffort = max(currentEffort, abs(height[current] - height[neighbor]))`.

### Confusing Single-Cell Grids

When the grid has only one cell, the answer is `0` since we are already at the destination. Some implementations may fail to handle this edge case, especially when the algorithm expects at least one move. Check for `ROWS == 1 && COLS == 1` as a base case or ensure your algorithm naturally returns `0`.

### Incorrect Distance Initialization

In Dijkstra's algorithm, all distances should be initialized to infinity except for the starting cell which should be `0`. Some implementations mistakenly initialize all distances to zero or forget to set the starting distance, causing the algorithm to skip valid relaxations or produce incorrect minimum efforts.
