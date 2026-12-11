## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building adjacency lists from edge lists for undirected graphs
- **Depth First Search (DFS)** - Traversing graphs and detecting cycles with parent tracking
- **Union-Find (Disjoint Set Union)** - Efficiently tracking connected components and detecting when edges create cycles

## 1. Cycle Detection (DFS)

### Intuition

A **tree** cannot contain a cycle.
While adding edges one by one, the **first edge that creates a cycle** is the redundant connection.

For each new edge `(u, v)`:

- Temporarily add it to the graph
- Run `dfs` to check if a cycle exists
- If `dfs` revisits a node (not coming from its parent), a cycle is formed
  → that edge is the answer

### Algorithm

1. Initialize an empty adjacency list.
2. For each edge `(u, v)` in order:
   - Add `(u, v)` to the graph.
   - Run `dfs` starting from `u` to detect a cycle:
     - Track visited nodes.
     - Ignore the parent node during traversal.
     - If a visited node is reached again, a cycle exists.
3. Return the first edge that causes a cycle.

::tabs-start

```python
class Solution:
    def findRedundantConnection(self, edges: List[List[int]]) -> List[int]:
        n = len(edges)
        adj = [[] for _ in range(n + 1)]

        def dfs(node, par):
            if visit[node]:
                return True

            visit[node] = True
            for nei in adj[node]:
                if nei == par:
                    continue
                if dfs(nei, node):
                    return True
            return False

        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)
            visit = [False] * (n + 1)

            if dfs(u, -1):
                return [u, v]
        return []
```

```java
public class Solution {
    public int[] findRedundantConnection(int[][] edges) {
        int n = edges.length;
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) {
            adj.add(new ArrayList<>());
        }

        for (int[] edge : edges) {
            int u = edge[0], v = edge[1];
            adj.get(u).add(v);
            adj.get(v).add(u);
            boolean[] visit = new boolean[n + 1];

            if (dfs(u, -1, adj, visit)) {
                return edge;
            }
        }
        return new int[0];
    }

    private boolean dfs(int node, int parent,
                        List<List<Integer>> adj, boolean[] visit) {
        if (visit[node]) {
            return true;
        }

        visit[node] = true;
        for (int nei : adj.get(node)) {
            if (nei == parent) {
                continue;
            }
            if (dfs(nei, node, adj, visit)) {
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
   * @param {number[][]} edges
   * @return {number[]}
   */
  findRedundantConnection(edges: number[][]): number[] {
    const n = edges.length;
    const adj: number[][] = Array.from({ length: n + 1 }, () => []);

    const dfs = (node: number, parent: number, visited: boolean[]): boolean => {
      if (visited[node]) return true;
      visited[node] = true;
      for (const nei of adj[node]) {
        if (nei === parent) continue;
        if (dfs(nei, node, visited)) return true;
      }
      return false;
    };

    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
      const visited: boolean[] = Array(n + 1).fill(false);
      if (dfs(u, -1, visited)) {
        return [u, v];
      }
    }
    return [];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(E * (V + E))$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges in the graph.

## 2. Depth First Search (Optimal)

### Intuition

Instead of checking for a cycle **after every edge**, we build the whole graph once and find the **cycle nodes** in a single `dfs`.

Key idea:

- In an undirected graph made from `n` edges on `n` nodes, there is exactly **one cycle**.
- During `dfs`, if we reach a node that is already `visited`, we just found the **start of the cycle**.
- While recursion "unwinds" back, we mark every node on that return path as part of the cycle, until we come back to the cycle start.

After we have the set `cycle` (all nodes that lie on the cycle):

- The redundant edge must connect **two cycle nodes**.
- The problem asks for the edge that appears **last** in the input among the cycle edges,
  so we scan edges from the end and return the first edge `(u, v)` where `u` and `v` are both in `cycle`.

### Algorithm

1. Build an adjacency list for all edges.
2. Run `dfs` once to detect the cycle:
   - Maintain `visited[]`.
   - If `dfs` enters an already visited node, mark it as `cycleStart`.
   - While returning from recursion, add nodes to `cycle` until reaching `cycleStart`, then stop marking.
3. Iterate edges in reverse order:
   - Return the first edge `(u, v)` where both endpoints are in `cycle`.
4. If none found, return `[]` (shouldn't happen for valid inputs).

::tabs-start

```python
class Solution:
    def findRedundantConnection(self, edges: List[List[int]]) -> List[int]:
        n = len(edges)
        adj = [[] for _ in range(n + 1)]
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)

        visit = [False] * (n + 1)
        cycle = set()
        cycleStart = -1

        def dfs(node, par):
            nonlocal cycleStart
            if visit[node]:
                cycleStart = node
                return True

            visit[node] = True
            for nei in adj[node]:
                if nei == par:
                    continue
                if dfs(nei, node):
                    if cycleStart != -1:
                        cycle.add(node)
                    if node == cycleStart:
                        cycleStart = -1
                    return True
            return False

        dfs(1, -1)

        for u, v in reversed(edges):
            if u in cycle and v in cycle:
                return [u, v]

        return []
```

```java
public class Solution {
    private boolean[] visit;
    private List<List<Integer>> adj;
    private Set<Integer> cycle;
    private int cycleStart;

    public int[] findRedundantConnection(int[][] edges) {
        int n = edges.length;
        adj = new ArrayList<>();
        for (int i = 0; i <= n; i++)
            adj.add(new ArrayList<>());

        for (int[] edge : edges) {
            int u = edge[0], v = edge[1];
            adj.get(u).add(v);
            adj.get(v).add(u);
        }

        visit = new boolean[n + 1];
        cycle = new HashSet<>();
        cycleStart = -1;
        dfs(1, -1);

        for (int i = edges.length - 1; i >= 0; i--) {
            int u = edges[i][0], v = edges[i][1];
            if (cycle.contains(u) && cycle.contains(v)) {
                return new int[]{u, v};
            }
        }
        return new int[0];
    }

    private boolean dfs(int node, int par) {
        if (visit[node]) {
            cycleStart = node;
            return true;
        }
        visit[node] = true;
        for (int nei : adj.get(node)) {
            if (nei == par) continue;
            if (dfs(nei, node)) {
                if (cycleStart != -1) cycle.add(node);
                if (node == cycleStart) {
                    cycleStart = -1;
                }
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
   * @param {number[][]} edges
   * @return {number[]}
   */
  findRedundantConnection(edges: number[][]): number[] {
    const n = edges.length;
    const adj: number[][] = Array.from({ length: n + 1 }, () => []);

    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }

    const visit: boolean[] = Array(n + 1).fill(false);
    const cycle = new Set<number>();
    let cycleStart = -1;

    const dfs = (node: number, par: number): boolean => {
      if (visit[node]) {
        cycleStart = node;
        return true;
      }
      visit[node] = true;
      for (const nei of adj[node]) {
        if (nei === par) continue;
        if (dfs(nei, node)) {
          if (cycleStart !== -1) cycle.add(node);
          if (node === cycleStart) {
            cycleStart = -1;
          }
          return true;
        }
      }
      return false;
    };

    dfs(1, -1);

    for (let i = edges.length - 1; i >= 0; i--) {
      const [u, v] = edges[i];
      if (cycle.has(u) && cycle.has(v)) {
        return [u, v];
      }
    }
    return [];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges in the graph.

## 3. Topological Sort (Kahn's Algorithm)

### Intuition

This uses the **"peel off leaves"** idea (often called topological trimming).
Even though the graph is undirected, we can still remove nodes with degree `1` repeatedly:

- Nodes with degree `1` **cannot** be inside a cycle (a cycle needs every node to have degree ≥ 2).
- So we push all degree-1 nodes into a queue and remove them.
- When we remove a node, its neighbor's degree decreases; that neighbor might become a new leaf (degree 1), so we remove it next.
- After this process finishes, the only nodes left with degree > 0 are exactly the **cycle nodes**.

Finally, the redundant edge must be an edge whose both ends are still in the cycle.
Because we need the **last such edge** in input order, we scan `edges` in reverse and return the first edge connecting two remaining cycle nodes.

### Algorithm

1. Build the graph (adjacency list) and compute `indegree`/`degree` of every node.
2. Add all nodes with degree `1` to a queue.
3. While the queue is not empty:
   - Pop a leaf node `x` and "remove" it (decrease its degree).
   - For each neighbor `y` of `x`, decrease `y`'s degree.
   - If `y` becomes degree `1`, push `y` into the queue.
4. Now, nodes with degree > 0 are cycle nodes.
5. Traverse edges from the end:
   - Return the first edge `(u, v)` where both `degree[u] > 0` and `degree[v] > 0`.

::tabs-start

```python
class Solution:
    def findRedundantConnection(self, edges: List[List[int]]) -> List[int]:
        n = len(edges)
        indegree = [0] * (n + 1)
        adj = [[] for _ in range(n + 1)]
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)
            indegree[u] += 1
            indegree[v] += 1

        q = deque()
        for i in range(1, n + 1):
            if indegree[i] == 1:
                q.append(i)

        while q:
            node = q.popleft()
            indegree[node] -= 1
            for nei in adj[node]:
                indegree[nei] -= 1
                if indegree[nei] == 1:
                    q.append(nei)

        for u, v in reversed(edges):
            if indegree[u] == 2 and indegree[v]:
                return [u, v]
        return []
```

```java
public class Solution {
    public int[] findRedundantConnection(int[][] edges) {
        int n = edges.length;
        int[] indegree = new int[n + 1];
        List<List<Integer>> adj = new ArrayList<>(n + 1);
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int[] edge : edges) {
            int u = edge[0], v = edge[1];
            adj.get(u).add(v);
            adj.get(v).add(u);
            indegree[u]++;
            indegree[v]++;
        }

        Queue<Integer> q = new LinkedList<>();
        for (int i = 1; i <= n; i++) {
            if (indegree[i] == 1) q.offer(i);
        }

        while (!q.isEmpty()) {
            int node = q.poll();
            indegree[node]--;
            for (int nei : adj.get(node)) {
                indegree[nei]--;
                if (indegree[nei] == 1) q.offer(nei);
            }
        }

        for (int i = edges.length - 1; i >= 0; i--) {
            int u = edges[i][0], v = edges[i][1];
            if (indegree[u] == 2 && indegree[v] > 0)
                return new int[]{u, v};
        }
        return new int[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} edges
   * @return {number[]}
   */
  findRedundantConnection(edges: number[][]): number[] {
    const n = edges.length;
    const indegree: number[] = new Array(n + 1).fill(0);
    const adj: number[][] = Array.from({ length: n + 1 }, () => []);
    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
      indegree[u]++;
      indegree[v]++;
    }

    const q = new Queue();
    for (let i = 1; i <= n; i++) {
      if (indegree[i] === 1) q.push(i);
    }

    while (!q.isEmpty()) {
      const node: number = q.pop();
      indegree[node]--;
      for (const nei of adj[node]) {
        indegree[nei]--;
        if (indegree[nei] === 1) q.push(nei);
      }
    }

    for (let i = edges.length - 1; i >= 0; i--) {
      const [u, v] = edges[i];
      if (indegree[u] === 2 && indegree[v]) return [u, v];
    }
    return [];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges in the graph.

## 4. Disjoint Set Union

### Intuition

Use **Disjoint Set Union (Union-Find)** to track connected components while adding edges one by one.

- Initially, every node is its own component.
- When we add an edge `(u, v)`:
  - If `u` and `v` are already in the **same component**, adding this edge creates a **cycle**.
  - That edge is exactly the **redundant connection**.
- If they are in different components, we safely merge them.

Because edges are processed in order, the **first edge that fails to union** is the answer.

### Algorithm

1. Initialize DSU where each node is its own parent.
2. For each edge `(u, v)`:
   - Find the parent of `u` and `v`.
   - If both parents are the same:
     - Return `(u, v)` → this edge creates a cycle.
   - Otherwise, union the two components.
3. The first edge that cannot be unioned is the redundant edge.

This works because a tree with `n` nodes has exactly `n - 1` edges, and any extra edge must form a cycle.

::tabs-start

```python
class Solution:
    def findRedundantConnection(self, edges: List[List[int]]) -> List[int]:
        par = [i for i in range(len(edges) + 1)]
        rank = [1] * (len(edges) + 1)

        def find(n):
            p = par[n]
            while p != par[p]:
                par[p] = par[par[p]]
                p = par[p]
            return p

        def union(n1, n2):
            p1, p2 = find(n1), find(n2)

            if p1 == p2:
                return False
            if rank[p1] > rank[p2]:
                par[p2] = p1
                rank[p1] += rank[p2]
            else:
                par[p1] = p2
                rank[p2] += rank[p1]
            return True

        for n1, n2 in edges:
            if not union(n1, n2):
                return [n1, n2]
```

```java
public class Solution {
    public int[] findRedundantConnection(int[][] edges) {
        int[] par = new int[edges.length + 1];
        int[] rank = new int[edges.length + 1];
        for (int i = 0; i < par.length; i++) {
            par[i] = i;
            rank[i] = 1;
        }

        for (int[] edge : edges) {
            if (!union(par, rank, edge[0], edge[1]))
                return new int[]{edge[0], edge[1]};
        }
        return new int[0];
    }

    private int find(int[] par, int n) {
        int p = par[n];
        while (p != par[p]) {
            par[p] = par[par[p]];
            p = par[p];
        }
        return p;
    }

    private boolean union(int[] par, int[] rank, int n1, int n2) {
        int p1 = find(par, n1);
        int p2 = find(par, n2);

        if (p1 == p2)
            return false;
        if (rank[p1] > rank[p2]) {
            par[p2] = p1;
            rank[p1] += rank[p2];
        } else {
            par[p1] = p2;
            rank[p2] += rank[p1];
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} edges
   * @return {number[]}
   */
  findRedundantConnection(edges: number[][]): number[] {
    const par = new Array(edges.length + 1).fill(0).map((_, i) => i);
    const rank: number[] = new Array(edges.length + 1).fill(1);

    /**
     * @param {number} n
     * @return {number}
     */
    function find(n: number): number {
      let p = par[n];
      while (p !== par[p]) {
        par[p] = par[par[p]];
        p = par[p];
      }
      return p;
    }

    /**
     * @param {number} n1
     * @param {number} n2
     * @return {boolean}
     */
    function union(n1: number, n2: number): boolean {
      const p1 = find(n1);
      const p2 = find(n2);

      if (p1 === p2) {
        return false;
      }
      if (rank[p1] > rank[p2]) {
        par[p2] = p1;
        rank[p1] += rank[p2];
      } else {
        par[p1] = p2;
        rank[p2] += rank[p1];
      }
      return true;
    }

    for (const [n1, n2] of edges) {
      if (!union(n1, n2)) {
        return [n1, n2];
      }
    }
    return [];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + (E * α(V)))$
- Space complexity: $O(V)$

> Where $V$ is the number of vertices and $E$ is the number of edges in the graph. $α()$ is used for amortized complexity.

## Common Pitfalls

### Returning the First Cycle Edge Instead of the Last

The problem asks for the edge that appears last in the input among all edges that could be removed to break the cycle. A common mistake is returning the first edge that creates a cycle during processing. When using Union-Find, processing edges in order naturally returns the correct answer, but DFS-based approaches must scan edges in reverse to find the last valid edge.

### Treating the Graph as Directed

This problem involves an undirected graph, but some solutions incorrectly handle edges as directed. When building the adjacency list, each edge `(u, v)` must be added in both directions. Forgetting this causes cycle detection to miss valid paths and return incorrect results.

### Not Handling the Parent Node in DFS Cycle Detection

When using DFS to detect cycles in an undirected graph, you must skip the parent node to avoid false positives. In an undirected graph, the edge `(u, v)` appears as both `u -> v` and `v -> u` in the adjacency list. Without parent tracking, DFS would immediately detect a "cycle" by going back to the node it just came from.
