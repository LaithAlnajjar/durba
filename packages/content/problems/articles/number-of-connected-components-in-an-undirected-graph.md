## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building adjacency lists from edge lists for efficient traversal
- **Depth First Search (DFS)** - Recursively exploring all reachable nodes from a starting point
- **Breadth First Search (BFS)** - Level-by-level traversal using a queue to visit connected nodes
- **Union-Find (Disjoint Set Union)** - Efficiently grouping nodes into sets with union and find operations

## 1. Depth First Search

### Intuition

A **connected component** is a group of nodes where every node is reachable from any other node in that group.

Using **DFS**:

- If we start DFS from an unvisited node, we will visit **all nodes in its connected component**
- Every time we start DFS from a new unvisited node, we’ve found **one new component**

### Algorithm

1. Build an **adjacency list** from the edges.
2. Maintain a **visited array** to track visited nodes.
3. Initialize `components = 0`.
4. For each node from `0` to `n-1`:
   - If the node is not visited:
     - Run DFS from this node (mark all reachable nodes as visited)
     - Increment `components` by `1`
5. Return `components`.

::tabs-start

```python
class Solution:
    def countComponents(self, n: int, edges: List[List[int]]) -> int:
        adj = [[] for _ in range(n)]
        visit = [False] * n
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)

        def dfs(node):
            for nei in adj[node]:
                if not visit[nei]:
                    visit[nei] = True
                    dfs(nei)

        res = 0
        for node in range(n):
            if not visit[node]:
                visit[node] = True
                dfs(node)
                res += 1
        return res
```

```java
public class Solution {
    public int countComponents(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        boolean[] visit = new boolean[n];
        for (int i = 0; i < n; i++) {
            adj.add(new ArrayList<>());
        }
        for (int[] edge : edges) {
            adj.get(edge[0]).add(edge[1]);
            adj.get(edge[1]).add(edge[0]);
        }

        int res = 0;
        for (int node = 0; node < n; node++) {
            if (!visit[node]) {
                dfs(adj, visit, node);
                res++;
            }
        }
        return res;
    }

    private void dfs(List<List<Integer>> adj, boolean[] visit, int node) {
        visit[node] = true;
        for (int nei : adj.get(node)) {
            if (!visit[nei]) {
                dfs(adj, visit, nei);
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @returns {number}
   */
  countComponents(n: number, edges: number[][]): number {
    const adj: number[][] = Array.from({ length: n }, () => []);
    const visit: boolean[] = Array(n).fill(false);

    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }

    const dfs = (node: number): void => {
      for (const nei of adj[node]) {
        if (!visit[nei]) {
          visit[nei] = true;
          dfs(nei);
        }
      }
    };

    let res = 0;
    for (let node = 0; node < n; node++) {
      if (!visit[node]) {
        visit[node] = true;
        dfs(node);
        res++;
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

> Where $V$ is the number of vertices and $E$ is the number of edges in the graph.

## 2. Breadth First Search

### Intuition

A **connected component** is a set of nodes where each node can reach the others.

Using **BFS**:

- Starting BFS from an unvisited node will visit **all nodes in that component**
- Each time we start BFS from a new unvisited node, we discover **one new connected component**

### Algorithm

1. Build an **adjacency list** from the given edges.
2. Create a **visited array** to mark nodes that are already seen.
3. Initialize `components = 0`.
4. For every node from `0` to `n-1`:
   - If the node is not visited:
     - Start **BFS** from this node
     - Mark all reachable nodes as visited
     - Increment `components` by `1`
5. Return `components`.

::tabs-start

```python
class Solution:
    def countComponents(self, n: int, edges: List[List[int]]) -> int:
        adj = [[] for _ in range(n)]
        visit = [False] * n
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)

        def bfs(node):
            q = deque([node])
            visit[node] = True
            while q:
                cur = q.popleft()
                for nei in adj[cur]:
                    if not visit[nei]:
                        visit[nei] = True
                        q.append(nei)

        res = 0
        for node in range(n):
            if not visit[node]:
                bfs(node)
                res += 1
        return res
```

```java
public class Solution {
    public int countComponents(int n, int[][] edges) {
        List<List<Integer>> adj = new ArrayList<>();
        boolean[] visit = new boolean[n];
        for (int i = 0; i < n; i++) {
            adj.add(new ArrayList<>());
        }
        for (int[] edge : edges) {
            adj.get(edge[0]).add(edge[1]);
            adj.get(edge[1]).add(edge[0]);
        }

        int res = 0;
        for (int node = 0; node < n; node++) {
            if (!visit[node]) {
                bfs(adj, visit, node);
                res++;
            }
        }
        return res;
    }

    private void bfs(List<List<Integer>> adj, boolean[] visit, int node) {
        Queue<Integer> q = new LinkedList<>();
        q.offer(node);
        visit[node] = true;
        while (!q.isEmpty()) {
            int cur = q.poll();
            for (int nei : adj.get(cur)) {
                if (!visit[nei]) {
                    visit[nei] = true;
                    q.offer(nei);
                }
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @returns {number}
   */
  countComponents(n: number, edges: number[][]): number {
    const adj: number[][] = Array.from({ length: n }, () => []);
    const visit: boolean[] = Array(n).fill(false);

    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }

    const bfs = (node: number): void => {
      const q = new Queue([node]);
      visit[node] = true;
      while (!q.isEmpty()) {
        const cur: number = q.pop();
        for (const nei of adj[cur]) {
          if (!visit[nei]) {
            visit[nei] = true;
            q.push(nei);
          }
        }
      }
    };

    let res = 0;
    for (let node = 0; node < n; node++) {
      if (!visit[node]) {
        bfs(node);
        res++;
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

> Where $V$ is the number of vertices and $E$ is the number of edges in the graph.

## 3. Disjoint Set Union (Rank | Size)

### Intuition

Disjoint Set Union (DSU) groups nodes into **connected components** efficiently.

- Start by assuming **each node is its own component**
- When we process an edge `(u, v)`:
  - If `u` and `v` are already in the same set, nothing changes
  - If they are in different sets, we **merge** them and the number of components decreases by 1
- Using **union by rank/size + path compression** keeps operations fast

At the end, the number of remaining sets is the number of connected components.

### Algorithm

1. Initialize DSU with `n` nodes, each node as its own parent.
2. Set `components = n`.
3. For each edge `(u, v)`:
   - If `union(u, v)` is successful (they were separate):
     - Decrement `components` by `1`
4. Return `components`.

::tabs-start

```python
class DSU:
    def __init__(self, n):
        self.parent = list(range(n))
        self.rank = [1] * n

    def find(self, node):
        cur = node
        while cur != self.parent[cur]:
            self.parent[cur] = self.parent[self.parent[cur]]
            cur = self.parent[cur]
        return cur

    def union(self, u, v):
        pu = self.find(u)
        pv = self.find(v)
        if pu == pv:
            return False
        if self.rank[pv] > self.rank[pu]:
            pu, pv = pv, pu
        self.parent[pv] = pu
        self.rank[pu] += self.rank[pv]
        return True

class Solution:
    def countComponents(self, n: int, edges: List[List[int]]) -> int:
        dsu = DSU(n)
        res = n
        for u, v in edges:
            if dsu.union(u, v):
                res -= 1
        return res
```

```java
class DSU {
    int[] parent;
    int[] rank;

    public DSU(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            rank[i] = 1;
        }
    }

    public int find(int node) {
        int cur = node;
        while (cur != parent[cur]) {
            parent[cur] = parent[parent[cur]];
            cur = parent[cur];
        }
        return cur;
    }

    public boolean union(int u, int v) {
        int pu = find(u);
        int pv = find(v);
        if (pu == pv) {
            return false;
        }
        if (rank[pv] > rank[pu]) {
            int temp = pu;
            pu = pv;
            pv = temp;
        }
        parent[pv] = pu;
        rank[pu] += rank[pv];
        return true;
    }
}

public class Solution {
    public int countComponents(int n, int[][] edges) {
        DSU dsu = new DSU(n);
        int res = n;
        for (int[] edge : edges) {
            if (dsu.union(edge[0], edge[1])) {
                res--;
            }
        }
        return res;
    }
}
```

```typescript
class DSU {
  private parent: number[];
  private rank: number[];

  /**
   * @param {number} n
   */
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(1);
  }

  /**
   * @param {number} node
   * @return {number}
   */
  find(node: number): number {
    let cur = node;
    while (cur !== this.parent[cur]) {
      this.parent[cur] = this.parent[this.parent[cur]];
      cur = this.parent[cur];
    }
    return cur;
  }

  /**
   * @param {number} u
   * @param {number} v
   * @return {boolean}
   */
  union(u: number, v: number): boolean {
    let pu = this.find(u);
    let pv = this.find(v);
    if (pu === pv) {
      return false;
    }
    if (this.rank[pv] > this.rank[pu]) {
      [pu, pv] = [pv, pu];
    }
    this.parent[pv] = pu;
    this.rank[pu] += this.rank[pv];
    return true;
  }
}

class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @returns {number}
   */
  countComponents(n: number, edges: number[][]): number {
    const dsu = new DSU(n);
    let res = n;
    for (const [u, v] of edges) {
      if (dsu.union(u, v)) {
        res--;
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

### Forgetting Isolated Nodes

When there are no edges, each node is its own component. Solutions that only iterate through edges will miss nodes with no connections and return 0 instead of n.

```python
# Wrong: misses isolated nodes
for u, v in edges:
    # only processes connected nodes
```

### Building a Directed Graph Instead of Undirected

Edges must be added in both directions. Adding only `adj[u].append(v)` without `adj[v].append(u)` causes incomplete traversals and overcounts components.

### Not Marking Nodes as Visited Before Exploring

In BFS/DFS, marking a node as visited only after processing (instead of when first discovered) can cause nodes to be added to the queue multiple times, leading to incorrect counts or infinite loops.
