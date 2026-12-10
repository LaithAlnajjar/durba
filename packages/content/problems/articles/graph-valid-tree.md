## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building and working with adjacency lists for undirected graphs
- **Depth-First Search (DFS)** - Traversing graphs recursively while tracking visited nodes
- **Breadth-First Search (BFS)** - Level-by-level graph traversal using a queue
- **Union-Find (Disjoint Set Union)** - Efficiently tracking connected components and detecting cycles

## 1. Cycle Detection (DFS)

### Intuition

A graph is a **valid tree** if:

1. It has **no cycles**
2. It is **fully connected**

Using **DFS**, we can detect cycles by checking if we visit a node again **from a path other than its parent**.  
Also, a tree with `n` nodes must have **exactly `n - 1` edges** — otherwise it’s invalid.

### Algorithm

1. If number of edges > `n - 1`, return `false`.
2. Build an adjacency list for the undirected graph.
3. Run `dfs` from node `0`, passing the parent to avoid false cycle detection.
4. If `dfs` finds a visited node (not the parent), a cycle exists → return `false`.
5. After `dfs`, check if all nodes were visited (graph is connected).
6. Return `true` only if **no cycle** and **all nodes are visited**.

::tabs-start

```python
class Solution:
    def validTree(self, n: int, edges: List[List[int]]) -> bool:
        if len(edges) > (n - 1):
            return False

        adj = [[] for _ in range(n)]
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)

        visit = set()
        def dfs(node, par):
            if node in visit:
                return False

            visit.add(node)
            for nei in adj[node]:
                if nei == par:
                    continue
                if not dfs(nei, node):
                    return False
            return True

        return dfs(0, -1) and len(visit) == n
```

```java
public class Solution {
    public boolean validTree(int n, int[][] edges) {
        if (edges.length > n - 1) {
            return false;
        }

        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            adj.add(new ArrayList<>());
        }

        for (int[] edge : edges) {
            adj.get(edge[0]).add(edge[1]);
            adj.get(edge[1]).add(edge[0]);
        }

        Set<Integer> visit = new HashSet<>();
        if (!dfs(0, -1, visit, adj)) {
            return false;
        }

        return visit.size() == n;
    }

    private boolean dfs(int node, int parent, Set<Integer> visit,
                        List<List<Integer>> adj) {
        if (visit.contains(node)) {
            return false;
        }

        visit.add(node);
        for (int nei : adj.get(node)) {
            if (nei == parent) {
                continue;
            }
            if (!dfs(nei, node, visit, adj)) {
                return false;
            }
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @returns {boolean}
   */
  validTree(n: number, edges: number[][]): boolean {
    if (edges.length > n - 1) {
      return false;
    }

    const adj: number[][] = Array.from({ length: n }, () => []);
    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }

    const visit = new Set<number>();
    const dfs = (node: number, parent: number): boolean => {
      if (visit.has(node)) {
        return false;
      }

      visit.add(node);
      for (const nei of adj[node]) {
        if (nei === parent) {
          continue;
        }
        if (!dfs(nei, node)) {
          return false;
        }
      }
      return true;
    };

    return dfs(0, -1) && visit.size === n;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number vertices and $E$ is the number of edges in the graph.

## 2. Breadth First Search

### Intuition

A graph is a **valid tree** if:

1. It has **no cycles**
2. It is **fully connected**

Using **BFS**, we traverse the graph level by level.

- If we ever reach a node that was **already visited (and is not the parent)** → a **cycle** exists.
- After BFS, if **all nodes are visited**, the graph is connected.

Also, a tree with `n` nodes can have **at most `n - 1` edges**.

### Algorithm

1. If number of edges > `n - 1`, return `false`.
2. Build an adjacency list for the undirected graph.
3. Start `bfs` from node `0`, store `(node, parent)` in the queue.
4. For each neighbor:
   - Ignore the parent.
   - If already visited → cycle found → return `false`.
   - Otherwise, mark visited and add to queue.
5. After `bfs`, check if visited node count equals `n`.
6. Return `true` only if **no cycle** and **all nodes are visited**.

::tabs-start

```python
class Solution:
    def validTree(self, n: int, edges: List[List[int]]) -> bool:
        if len(edges) > n - 1:
            return False

        adj = [[] for _ in range(n)]
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)

        visit = set()
        q = deque([(0, -1)])  # (current node, parent node)
        visit.add(0)

        while q:
            node, parent = q.popleft()
            for nei in adj[node]:
                if nei == parent:
                    continue
                if nei in visit:
                    return False
                visit.add(nei)
                q.append((nei, node))

        return len(visit) == n
```

```java
public class Solution {
    public boolean validTree(int n, int[][] edges) {
        if (edges.length > n - 1) {
            return false;
        }

        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            adj.add(new ArrayList<>());
        }

        for (int[] edge : edges) {
            adj.get(edge[0]).add(edge[1]);
            adj.get(edge[1]).add(edge[0]);
        }

        Set<Integer> visit = new HashSet<>();
        Queue<int[]> q = new LinkedList<>();
        q.offer(new int[]{0, -1});  // {current node, parent node}
        visit.add(0);

        while (!q.isEmpty()) {
            int[] pair = q.poll();
            int node = pair[0], parent = pair[1];
            for (int nei : adj.get(node)) {
                if (nei == parent) {
                    continue;
                }
                if (visit.contains(nei)) {
                    return false;
                }
                visit.add(nei);
                q.offer(new int[]{nei, node});
            }
        }

        return visit.size() == n;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @returns {boolean}
   */
  validTree(n: number, edges: number[][]): boolean {
    if (edges.length > n - 1) {
      return false;
    }

    const adj: number[][] = Array.from({ length: n }, () => []);
    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }

    const visit = new Set<number>();
    const q = new Queue([[0, -1]]); // [current node, parent node]
    visit.add(0);

    while (!q.isEmpty()) {
      const [node, parent]: number[] = q.pop();
      for (const nei of adj[node]) {
        if (nei === parent) continue;
        if (visit.has(nei)) return false;
        visit.add(nei);
        q.push([nei, node]);
      }
    }

    return visit.size === n;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number vertices and $E$ is the number of edges in the graph.

## 3. Disjoint Set Union

### Intuition

A graph is a **valid tree** if:

1. It has **no cycles**
2. It is **fully connected**

Using **Disjoint Set Union (Union-Find)**:

- Each node starts in its **own component**
- When we connect two nodes:
  - If they are already in the **same component**, adding this edge creates a **cycle**
  - Otherwise, we **merge** their components
- In the end, a valid tree must have **exactly one connected component**

Also, a tree with `n` nodes can have **at most `n - 1` edges**.

### Algorithm

1. If number of edges > `n - 1`, return `false`.
2. Initialize DSU with `n` components.
3. For each edge `(u, v)`:
   - If `union(u, v)` fails → cycle detected → return `false`.
4. After processing all edges:
   - Check if number of components is `1`.
5. Return `true` if only one component exists, else `false`.

::tabs-start

```python
class DSU:
    def __init__(self, n):
        self.comps = n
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

        self.comps -= 1
        if self.Size[pu] < self.Size[pv]:
            pu, pv = pv, pu
        self.Size[pu] += self.Size[pv]
        self.Parent[pv] = pu
        return True

    def components(self):
        return self.comps

class Solution:
    def validTree(self, n: int, edges: List[List[int]]) -> bool:
        if len(edges) > n - 1:
            return False

        dsu = DSU(n)
        for u, v in edges:
            if not dsu.union(u, v):
                return False
        return dsu.components() == 1
```

```java
class DSU {
    int[] Parent, Size;
    int comps;

    public DSU(int n) {
        comps = n;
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
        if (Size[pu] < Size[pv]) {
            int temp = pu;
            pu = pv;
            pv = temp;
        }
        comps--;
        Size[pu] += Size[pv];
        Parent[pv] = pu;
        return true;
    }

    public int components() {
        return comps;
    }
}

public class Solution {
    public boolean validTree(int n, int[][] edges) {
        if (edges.length > n - 1) {
            return false;
        }

        DSU dsu = new DSU(n);
        for (int[] edge : edges) {
            if (!dsu.union(edge[0], edge[1])) {
                return false;
            }
        }
        return dsu.components() == 1;
    }
}
```

```typescript
class DSU {
  private comps: number;
  private Parent: number[];
  private Size: number[];

  constructor(n: number) {
    this.comps = n;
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
    let pu = this.find(u);
    let pv = this.find(v);
    if (pu === pv) return false;
    if (this.Size[pu] < this.Size[pv]) {
      [pu, pv] = [pv, pu];
    }
    this.comps--;
    this.Size[pu] += this.Size[pv];
    this.Parent[pv] = pu;
    return true;
  }

  /**
   * @return {number}
   */
  components(): number {
    return this.comps;
  }
}

class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @returns {boolean}
   */
  validTree(n: number, edges: number[][]): boolean {
    if (edges.length > n - 1) {
      return false;
    }

    const dsu = new DSU(n);
    for (const [u, v] of edges) {
      if (!dsu.union(u, v)) {
        return false;
      }
    }
    return dsu.components() === 1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + (E * α(V)))$
- Space complexity: $O(V)$

> Where $V$ is the number of vertices and $E$ is the number of edges in the graph. $α()$ is used for amortized complexity.

## Common Pitfalls

### Detecting False Cycles Due to Parent Edges

In an undirected graph represented with an adjacency list, each edge `(u, v)` appears twice: once in `adj[u]` and once in `adj[v]`. When traversing from node `u` to `v`, you will see `u` in `v`'s neighbor list. Without tracking the parent, this would incorrectly be detected as a cycle. Always pass and check the parent node to avoid this false positive.

### Forgetting to Check Connectivity

A graph can be cycle-free but still not be a valid tree if it is disconnected. After running DFS or BFS from any starting node, you must verify that all `n` nodes were visited. If `visited.size() < n`, the graph has multiple connected components and is not a valid tree.

### Not Using the Edge Count Shortcut

A valid tree with `n` nodes must have exactly `n - 1` edges. If there are more than `n - 1` edges, the graph definitely has a cycle. If there are fewer than `n - 1` edges, the graph cannot be connected. Checking this condition first can save unnecessary traversal and provides an early exit for invalid inputs.
