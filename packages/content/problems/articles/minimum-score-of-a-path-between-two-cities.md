## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation (Adjacency List)** - Building and traversing graphs using adjacency lists to store edges and neighbors
- **Depth First Search (DFS)** - Recursively exploring all reachable nodes in a graph while tracking visited nodes
- **Breadth First Search (BFS)** - Level-by-level graph traversal using a queue
- **Union-Find (Disjoint Set Union)** - Efficiently grouping nodes into connected components with path compression and union by rank

## 1. Depth First Search

### Intuition

The problem asks for the minimum edge weight on any path from city `1` to city `n`, where we can revisit edges and nodes. The key realization is that since we can traverse any edge multiple times, we're essentially looking for the minimum edge weight in the entire connected component containing city `1`. If an edge is reachable from city `1`, we can always include it in our path by going there and back.

### Algorithm

1. Build an adjacency list from the edges, storing both the neighbor and the edge distance.
2. Initialize `res` to infinity and a visited set.
3. Run DFS starting from node `1`:
   - Mark the current node as visited.
   - For each neighbor, update `res` with the minimum of `res` and the edge distance.
   - Recursively visit unvisited neighbors.
4. Return `res` after DFS completes.

::tabs-start

```python
class Solution:
    def minScore(self, n: int, roads: list[list[int]]) -> int:
        adj = defaultdict(list)
        for src, dst, dist in roads:
            adj[src].append((dst, dist))
            adj[dst].append((src, dist))

        res = float("inf")
        visit = set()

        def dfs(node):
            nonlocal res
            if node in visit:
                return
            visit.add(node)
            for nei, dist in adj[node]:
                res = min(res, dist)
                dfs(nei)

        dfs(1)
        return res
```

```java
public class Solution {
    private List<int[]>[] adj;
    private boolean[] visit;
    private int res;

    public int minScore(int n, int[][] roads) {
        adj = new ArrayList[n + 1];
        visit = new boolean[n + 1];
        res = Integer.MAX_VALUE;

        for (int i = 0; i <= n; i++) {
            adj[i] = new ArrayList<>();
        }

        for (int[] road : roads) {
            adj[road[0]].add(new int[]{road[1], road[2]});
            adj[road[1]].add(new int[]{road[0], road[2]});
        }

        dfs(1);
        return res;
    }

    private void dfs(int node) {
        if (visit[node]) return;
        visit[node] = true;

        for (int[] edge : adj[node]) {
            res = Math.min(res, edge[1]);
            dfs(edge[0]);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} roads
   * @return {number}
   */
  minScore(n: number, roads: number[][]): number {
    const adj: number[][][] = Array.from({ length: n + 1 }, () => []);
    for (const [src, dst, dist] of roads) {
      adj[src].push([dst, dist]);
      adj[dst].push([src, dist]);
    }

    let res = Infinity;
    const visit: boolean[] = new Array(n + 1).fill(false);

    const dfs = (node: number): void => {
      if (visit[node]) return;
      visit[node] = true;

      for (const [nei, dist] of adj[node]) {
        res = Math.min(res, dist);
        dfs(nei);
      }
    };

    dfs(1);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 2. Breadth First Search

### Intuition

BFS achieves the same goal as DFS by exploring all reachable nodes level by level. Since we need to find the minimum edge weight in the connected component containing node `1`, BFS works equally well. We process each node, check all its edges, and track the smallest weight seen.

### Algorithm

1. Build an adjacency list storing neighbors and distances.
2. Initialize `res` to infinity, a visited array, and a queue starting with node `1`.
3. While the queue is not empty:
   - Dequeue a node.
   - For each neighbor, update `res` with the minimum edge distance.
   - If the neighbor hasn't been visited, mark it visited and enqueue it.
4. Return `res`.

::tabs-start

```python
class Solution:
    def minScore(self, n: int, roads: list[list[int]]) -> int:
        adj = [[] for _ in range(n + 1)]
        for src, dst, dist in roads:
            adj[src].append((dst, dist))
            adj[dst].append((src, dist))

        res = float("inf")
        visit = [False] * (n + 1)
        q = deque([1])
        visit[1] = True

        while q:
            node = q.popleft()
            for nei, dist in adj[node]:
                res = min(res, dist)
                if not visit[nei]:
                    visit[nei] = True
                    q.append(nei)

        return res
```

```java
public class Solution {
    public int minScore(int n, int[][] roads) {
        List<int[]>[] adj = new ArrayList[n + 1];
        for (int i = 0; i <= n; i++) adj[i] = new ArrayList<>();

        for (int[] road : roads) {
            adj[road[0]].add(new int[]{road[1], road[2]});
            adj[road[1]].add(new int[]{road[0], road[2]});
        }

        int res = Integer.MAX_VALUE;
        boolean[] visit = new boolean[n + 1];
        Queue<Integer> q = new LinkedList<>();
        q.offer(1);
        visit[1] = true;

        while (!q.isEmpty()) {
            int node = q.poll();
            for (int[] edge : adj[node]) {
                int nei = edge[0], dist = edge[1];
                res = Math.min(res, dist);
                if (!visit[nei]) {
                    visit[nei] = true;
                    q.offer(nei);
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
   * @param {number} n
   * @param {number[][]} roads
   * @return {number}
   */
  minScore(n: number, roads: number[][]): number {
    const adj: number[][][] = Array.from({ length: n + 1 }, () => []);
    for (const [src, dst, dist] of roads) {
      adj[src].push([dst, dist]);
      adj[dst].push([src, dist]);
    }

    let res = Infinity;
    const visit: boolean[] = new Array(n + 1).fill(false);
    const q = new Queue([1]);
    visit[1] = true;

    while (!q.isEmpty()) {
      const node: number = q.pop();
      for (const [nei, dist] of adj[node]) {
        res = Math.min(res, dist);
        if (!visit[nei]) {
          visit[nei] = true;
          q.push(nei);
        }
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 3. Iterative DFS

### Intuition

This is the same approach as recursive DFS, but using an explicit stack instead of the call stack. This avoids potential stack overflow issues for very deep graphs and gives us more control over the traversal.

### Algorithm

1. Build an adjacency list from the edges.
2. Initialize `res` to infinity, a visited array, and a stack with node `1`.
3. While the stack is not empty:
   - Pop a node from the stack.
   - For each neighbor, update `res` with the minimum edge distance.
   - If the neighbor hasn't been visited, mark it visited and push it onto the stack.
4. Return `res`.

::tabs-start

```python
class Solution:
    def minScore(self, n: int, roads: list[list[int]]) -> int:
        adj = [[] for _ in range(n + 1)]
        for src, dst, dist in roads:
            adj[src].append((dst, dist))
            adj[dst].append((src, dist))

        res = float("inf")
        visit = [False] * (n + 1)
        stack = [1]
        visit[1] = True

        while stack:
            node = stack.pop()
            for nei, dist in adj[node]:
                res = min(res, dist)
                if not visit[nei]:
                    visit[nei] = True
                    stack.append(nei)

        return res
```

```java
public class Solution {
    public int minScore(int n, int[][] roads) {
        List<int[]>[] adj = new ArrayList[n + 1];
        for (int i = 0; i <= n; i++) adj[i] = new ArrayList<>();

        for (int[] road : roads) {
            adj[road[0]].add(new int[]{road[1], road[2]});
            adj[road[1]].add(new int[]{road[0], road[2]});
        }

        int res = Integer.MAX_VALUE;
        boolean[] visit = new boolean[n + 1];
        Stack<Integer> stack = new Stack<>();
        stack.push(1);
        visit[1] = true;

        while (!stack.isEmpty()) {
            int node = stack.pop();
            for (int[] edge : adj[node]) {
                int nei = edge[0], dist = edge[1];
                res = Math.min(res, dist);
                if (!visit[nei]) {
                    visit[nei] = true;
                    stack.push(nei);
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
   * @param {number} n
   * @param {number[][]} roads
   * @return {number}
   */
  minScore(n: number, roads: number[][]): number {
    const adj: number[][][] = Array.from({ length: n + 1 }, () => []);
    for (const [src, dst, dist] of roads) {
      adj[src].push([dst, dist]);
      adj[dst].push([src, dist]);
    }

    let res = Infinity;
    const visit: boolean[] = new Array(n + 1).fill(false);
    const stack: number[] = [1];
    visit[1] = true;

    while (stack.length) {
      const node = stack.pop()!;
      for (const [nei, dist] of adj[node]) {
        res = Math.min(res, dist);
        if (!visit[nei]) {
          visit[nei] = true;
          stack.push(nei);
        }
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 4. Disjoint Set Union

### Intuition

Union-Find provides another way to identify which edges belong to the same connected component as node `1`. First, we union all nodes connected by edges. Then, we iterate through all edges and check if they belong to the same component as node `1`. The minimum weight among those edges is our answer.

### Algorithm

1. Initialize a DSU (Disjoint Set Union) structure with path compression and union by size.
2. For each edge, union the two endpoints.
3. Find the root of node `1`.
4. Iterate through all edges:
   - If either endpoint has the same root as node `1`, update `res` with the minimum edge weight.
5. Return `res`.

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
    def minScore(self, n: int, roads: list[list[int]]) -> int:
        dsu = DSU(n)
        for src, dst, _ in roads:
            dsu.union(src, dst)

        res = float("inf")
        root = dsu.find(1)
        for src, dst, dist in roads:
            if dsu.find(src) == root:
                res = min(res, dist)

        return res
```

```java
class DSU {
    int[] parent, size;

    public DSU(int n) {
        parent = new int[n + 1];
        size = new int[n + 1];
        for (int i = 0; i <= n; i++) {
            parent[i] = i;
            size[i] = 1;
        }
    }

    public int find(int node) {
        if (parent[node] != node) {
            parent[node] = find(parent[node]);
        }
        return parent[node];
    }

    public boolean union(int u, int v) {
        int pu = find(u), pv = find(v);
        if (pu == pv) return false;
        if (size[pu] >= size[pv]) {
            size[pu] += size[pv];
            parent[pv] = pu;
        } else {
            size[pv] += size[pu];
            parent[pu] = pv;
        }
        return true;
    }
}

public class Solution {
    public int minScore(int n, int[][] roads) {
        DSU dsu = new DSU(n);
        for (int[] road : roads) {
            dsu.union(road[0], road[1]);
        }

        int res = Integer.MAX_VALUE;
        int root = dsu.find(1);
        for (int[] road : roads) {
            if (dsu.find(road[0]) == root) {
                res = Math.min(res, road[2]);
            }
        }

        return res;
    }
}
```

```typescript
class DSU {
  private parent: number[];
  private size: number[];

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
   * @param {number} n
   * @param {number[][]} roads
   * @return {number}
   */
  minScore(n: number, roads: number[][]): number {
    const dsu = new DSU(n);
    for (const [src, dst] of roads) {
      dsu.union(src, dst);
    }

    let res = Infinity;
    const root = dsu.find(1);
    for (const [src, dst, dist] of roads) {
      if (dsu.find(src) === root) {
        res = Math.min(res, dist);
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + (E * α(V)))$
- Space complexity: $O(V)$

> Where $V$ is the number of vertices and $E$ is the number of edges in the graph. $α()$ is used for amortized complexity.

## Common Pitfalls

### Treating It as a Shortest Path Problem

Many people instinctively reach for Dijkstra's algorithm when they see "minimum" and "path" in the same problem. However, this problem asks for the minimum edge weight along any path, not the shortest total distance. Since you can revisit edges freely, you simply need to find the smallest edge weight in the entire connected component containing node 1.

### Only Considering Direct Paths

Some solutions only examine edges that lie on simple paths from node 1 to node n. This misses the key insight that you can traverse any edge in the connected component by taking detours. The answer is the minimum weight among all edges reachable from node 1, regardless of whether they appear on a direct path to node n.

### Forgetting to Build Bidirectional Edges

The graph is undirected, so each edge must be added in both directions when constructing the adjacency list. Failing to do this will cause your traversal to miss large portions of the graph, leading to incorrect results when the minimum edge is only reachable through a path that requires traversing an edge in the "reverse" direction.
