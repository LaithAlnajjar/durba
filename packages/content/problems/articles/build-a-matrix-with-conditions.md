## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building adjacency lists from edge lists to represent directed graphs
- **Topological Sort** - Ordering nodes in a directed acyclic graph such that all edges point forward
- **Cycle Detection** - Identifying cycles in directed graphs using DFS path tracking or in-degree analysis
- **DFS and BFS** - Implementing depth-first and breadth-first traversals for graph algorithms

## 1. Topological Sort (DFS)

### Intuition

The problem asks us to place numbers `1` to `k` in a `k x k` matrix such that certain numbers appear above others (row conditions) and certain numbers appear to the left of others (column conditions). This is essentially two independent ordering problems: one for rows and one for columns.

Each set of conditions forms a directed graph where an edge from A to B means A must come before B. Finding a valid ordering that satisfies all constraints is exactly what topological sort does. If there's a cycle in either graph, no valid ordering exists and we return an empty matrix.

### Algorithm

1. Build two directed graphs from `rowConditions` and `colConditions`.
2. Perform topological sort on `rowConditions` using DFS:
   - Track visited nodes and nodes in the current path (to detect cycles).
   - If a cycle is detected (node appears in current path), return empty.
   - Add nodes to the order in reverse post-order, then reverse the result.
3. Perform topological sort on `colConditions` similarly.
4. Create mappings from each number to its row index (from row order) and column index (from column order).
5. Place each number `1` to `k` at the position determined by these mappings.
6. Return the constructed matrix.

::tabs-start

```python
class Solution:
    def buildMatrix(self, k: int, rowConditions: List[List[int]], colConditions: List[List[int]]) -> List[List[int]]:
        def dfs(src, adj, visit, path, order):
            if src in path:
                return False
            if src in visit:
                return True
            visit.add(src)
            path.add(src)
            for nei in adj[src]:
                if not dfs(nei, adj, visit, path, order):
                    return False
            path.remove(src)
            order.append(src)
            return True

        def topo_sort(edges):
            adj = defaultdict(list)
            for src, dst in edges:
                adj[src].append(dst)

            visit, path = set(), set()
            order = []
            for src in range(1, k + 1):
                if src not in visit:
                    if not dfs(src, adj, visit, path, order):
                        return []
            return order[::-1]

        row_order = topo_sort(rowConditions)
        if not row_order: return []

        col_order = topo_sort(colConditions)
        if not col_order: return []

        val_to_row = {num: i for i, num in enumerate(row_order)}
        val_to_col = {num: i for i, num in enumerate(col_order)}
        res = [[0] * k for _ in range(k)]
        for num in range(1, k + 1):
            r, c = val_to_row[num], val_to_col[num]
            res[r][c] = num

        return res
```

```java
public class Solution {
    private Set<Integer> visit;
    private Set<Integer> path;
    private List<Integer> order;

    public int[][] buildMatrix(int k, int[][] rowConditions, int[][] colConditions) {
        int[] rowOrder = topoSort(k, rowConditions);
        if (rowOrder == null) return new int[0][0];
        int[] colOrder = topoSort(k, colConditions);
        if (colOrder == null) return new int[0][0];

        Map<Integer, Integer> valToRow = new HashMap<>();
        for (int i = 0; i < rowOrder.length; i++) {
            valToRow.put(rowOrder[i], i);
        }
        Map<Integer, Integer> valToCol = new HashMap<>();
        for (int i = 0; i < colOrder.length; i++) {
            valToCol.put(colOrder[i], i);
        }

        int[][] res = new int[k][k];
        for (int num = 1; num <= k; num++) {
            int r = valToRow.get(num);
            int c = valToCol.get(num);
            res[r][c] = num;
        }
        return res;
    }

    private int[] topoSort(int k, int[][] edges) {
        Map<Integer, List<Integer>> adj = new HashMap<>();
        for (int i = 1; i <= k; i++) {
            adj.put(i, new ArrayList<>());
        }
        for (int[] edge : edges) {
            adj.get(edge[0]).add(edge[1]);
        }

        visit = new HashSet<>();
        path = new HashSet<>();
        order = new ArrayList<>();

        for (int i = 1; i <= k; i++) {
            if (!visit.contains(i)) {
                if (!dfs(i, adj)) {
                    return null;
                }
            }
        }

        Collections.reverse(order);
        return order.stream().mapToInt(i -> i).toArray();
    }

    private boolean dfs(int src, Map<Integer, List<Integer>> adj) {
        if (path.contains(src)) return false;
        if (visit.contains(src)) return true;

        visit.add(src);
        path.add(src);
        for (int nei : adj.get(src)) {
            if (!dfs(nei, adj)) {
                return false;
            }
        }
        path.remove(src);
        order.add(src);
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} k
   * @param {number[][]} rowConditions
   * @param {number[][]} colConditions
   * @return {number[][]}
   */
  buildMatrix(k: number, rowConditions: number[][], colConditions: number[][]): number[][] {
    const rowOrder = this.topoSort(k, rowConditions);
    if (!rowOrder) return [];
    const colOrder = this.topoSort(k, colConditions);
    if (!colOrder) return [];

    const valToRow: { [key: number]: number } = {};
    rowOrder.forEach((num, i) => {
      valToRow[num] = i;
    });

    const valToCol: { [key: number]: number } = {};
    colOrder.forEach((num, i) => {
      valToCol[num] = i;
    });

    const res: number[][] = Array.from({ length: k }, () => Array(k).fill(0));
    for (let num = 1; num <= k; num++) {
      const r = valToRow[num];
      const c = valToCol[num];
      res[r][c] = num;
    }
    return res;
  }

  /**
   * @param {number} k
   * @param {number[][]} edges
   * @return {number[]}
   */
  topoSort(k: number, edges: number[][]): number[] | null {
    const adj: number[][] = Array.from({ length: k + 1 }, () => []);
    edges.forEach(([src, dst]) => {
      adj[src].push(dst);
    });

    const visit = new Set<number>();
    const path = new Set<number>();
    const order: number[] = [];

    const dfs = (src: number): boolean => {
      if (path.has(src)) return false;
      if (visit.has(src)) return true;

      visit.add(src);
      path.add(src);
      for (const nei of adj[src]) {
        if (!dfs(nei)) {
          return false;
        }
      }
      path.delete(src);
      order.push(src);
      return true;
    };

    for (let src = 1; src <= k; src++) {
      if (!visit.has(src)) {
        if (!dfs(src)) {
          return null;
        }
      }
    }
    return order.reverse();
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(k ^ 2 + n + m)$
- Space complexity:
  - $O(k + n + m)$ extra space.
  - $O(k ^ 2)$ space for the output matrix.

> Where $n$ is the size of the array $rowConditions$, $m$ is the size of the array $colConditions$, and $k$ is the size of the output matrix.

## 2. Topological Sort (Kahn's Algorithm)

### Intuition

This approach solves the same problem using Kahn's algorithm (BFS-based topological sort) instead of DFS. The key insight remains the same: we need valid orderings for both rows and columns. Kahn's algorithm processes nodes with zero incoming edges first, which naturally produces a valid topological order when no cycle exists.

If we process fewer than `k` nodes, it means there's a cycle in the graph and no valid ordering is possible.

### Algorithm

1. For each condition set (row and column), build an adjacency list and compute in-degrees for all nodes.
2. Initialize a queue with all nodes that have zero in-degree.
3. Process nodes from the queue:
   - Add the current node to the order.
   - Decrease the in-degree of all neighbors.
   - Add neighbors with zero in-degree to the queue.
4. If the order contains fewer than `k` nodes, a cycle exists; return empty matrix.
5. Create index mappings from the row and column orderings.
6. Place each number at its determined (row, column) position in the matrix.
7. Return the matrix.

::tabs-start

```python
class Solution:
    def buildMatrix(self, k: int, rowConditions: List[List[int]], colConditions: List[List[int]]) -> List[List[int]]:
        def topo_sort(edges):
            indegree = [0] * (k + 1)
            adj = [[] for _ in range(k + 1)]
            for u, v in edges:
                adj[u].append(v)
                indegree[v] += 1

            order = []
            q = deque()
            for i in range(1, k + 1):
                if not indegree[i]:
                    q.append(i)

            while q:
                node = q.popleft()
                order.append(node)
                for nei in adj[node]:
                    indegree[nei] -= 1
                    if not indegree[nei]:
                        q.append(nei)

            return order

        row_order = topo_sort(rowConditions)
        if len(row_order) != k: return []

        col_order = topo_sort(colConditions)
        if len(col_order) != k: return []

        res = [[0] * k for _ in range(k)]
        colIndex = [0] * (k + 1)
        for i in range(k):
            colIndex[col_order[i]] = i

        for i in range(k):
            res[i][colIndex[row_order[i]]] = row_order[i]
        return res
```

```java
public class Solution {
    public int[][] buildMatrix(int k, int[][] rowConditions, int[][] colConditions) {
        int[] rowOrder = topoSort(k, rowConditions);
        if (rowOrder.length != k) return new int[0][0];

        int[] colOrder = topoSort(k, colConditions);
        if (colOrder.length != k) return new int[0][0];

        int[][] res = new int[k][k];
        int[] colIndex = new int[k + 1];
        for (int i = 0; i < k; i++) {
            colIndex[colOrder[i]] = i;
        }

        for (int i = 0; i < k; i++) {
            res[i][colIndex[rowOrder[i]]] = rowOrder[i];
        }

        return res;
    }

    private int[] topoSort(int k, int[][] edges) {
        int[] indegree = new int[k + 1];
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i <= k; i++) {
            adj.add(new ArrayList<>());
        }

        for (int[] edge : edges) {
            adj.get(edge[0]).add(edge[1]);
            indegree[edge[1]]++;
        }

        Queue<Integer> queue = new LinkedList<>();
        int[] order = new int[k];
        int idx = 0;
        for (int i = 1; i <= k; i++) {
            if (indegree[i] == 0) {
                queue.offer(i);
            }
        }

        while (!queue.isEmpty()) {
            int node = queue.poll();
            order[idx++] = node;
            for (int nei : adj.get(node)) {
                indegree[nei]--;
                if (indegree[nei] == 0) {
                    queue.offer(nei);
                }
            }
        }

        if (idx != k) return new int[0];
        return order;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} k
   * @param {number[][]} rowConditions
   * @param {number[][]} colConditions
   * @return {number[][]}
   */
  buildMatrix(k: number, rowConditions: number[][], colConditions: number[][]): number[][] {
    const rowOrder = this.topoSort(k, rowConditions);
    if (rowOrder.length !== k) return [];

    const colOrder = this.topoSort(k, colConditions);
    if (colOrder.length !== k) return [];

    const res: number[][] = Array.from({ length: k }, () => Array(k).fill(0));
    const colIndex: number[] = Array(k + 1).fill(0);

    for (let i = 0; i < k; i++) {
      colIndex[colOrder[i]] = i;
    }

    for (let i = 0; i < k; i++) {
      res[i][colIndex[rowOrder[i]]] = rowOrder[i];
    }

    return res;
  }

  /**
   * @param {number} k
   * @param {number[][]} edges
   * @return {number[]}
   */
  topoSort(k: number, edges: number[][]): number[] {
    const indegree: number[] = Array(k + 1).fill(0);
    const adj: number[][] = Array.from({ length: k + 1 }, () => []);

    for (const [u, v] of edges) {
      adj[u].push(v);
      indegree[v]++;
    }

    const queue = new Queue();
    const order: number[] = [];

    for (let i = 1; i <= k; i++) {
      if (indegree[i] === 0) {
        queue.push(i);
      }
    }

    while (!queue.isEmpty()) {
      const node: number = queue.pop();
      order.push(node);
      for (const nei of adj[node]) {
        indegree[nei]--;
        if (indegree[nei] === 0) {
          queue.push(nei);
        }
      }
    }

    return order.length === k ? order : [];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(k ^ 2 + n + m)$
- Space complexity:
  - $O(k + n + m)$ extra space.
  - $O(k ^ 2)$ space for the output matrix.

> Where $n$ is the size of the array $rowConditions$, $m$ is the size of the array $colConditions$, and $k$ is the size of the output matrix.

## Common Pitfalls

### Treating Row and Column Conditions as One Graph

Row conditions and column conditions must be processed as two separate, independent graphs. Combining them into a single graph leads to incorrect cycle detection and wrong orderings since row ordering has no relation to column ordering.

### Not Detecting Cycles Properly in DFS

When using DFS for topological sort, you need both a `visited` set (permanently processed nodes) and a `path` set (nodes in current recursion stack). Using only one set fails to detect back edges that indicate cycles.

```python
# Wrong: single visited set misses cycles
if src in visited:
    return True  # Should check path set too

# Correct: check both sets
if src in path:
    return False  # Cycle detected
if src in visited:
    return True   # Already processed
```

### Forgetting to Include Nodes Without Edges

Numbers from 1 to k that don't appear in any condition still need positions in the matrix. The topological sort must iterate over all values 1 to k, not just those present in the edge list.

### Off-by-One Errors with 1-Indexed Values

The values are 1 to k (1-indexed) but arrays are typically 0-indexed. When building adjacency lists or index mappings, mixing these up causes index out of bounds errors or incorrect placements.
