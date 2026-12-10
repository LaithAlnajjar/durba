## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Minimum Spanning Tree (MST)** - Understanding what an MST is and why it has exactly V-1 edges for V vertices
- **Kruskal's Algorithm** - Building an MST by sorting edges by weight and greedily adding non-cycle-forming edges
- **Union-Find (Disjoint Set Union)** - Efficiently tracking connected components with path compression and union by rank
- **Graph Connectivity** - Determining if a graph remains connected after removing an edge

## 1. Kruskal's Algorithm - I

### Intuition

An edge is critical if removing it increases the MST weight or disconnects the graph. An edge is pseudo-critical if it can appear in some MST but is not mandatory. We test each edge by building the MST without it (to check criticality) and by forcing it into the MST first (to check if it can be part of a valid MST without increasing weight).

### Algorithm

1. Append original indices to each edge, then sort edges by weight.
2. Build the standard MST using Kruskal's algorithm to get `mstWeight`.
3. For each edge:
   - Build an MST excluding this edge. If the graph becomes disconnected or the weight increases, the edge is critical.
   - Otherwise, build an MST that includes this edge first. If the total weight equals `mstWeight`, the edge is pseudo-critical.
4. Return the lists of critical and pseudo-critical edge indices.

::tabs-start

```python
class UnionFind:
    def __init__(self, n):
        self.par = [i for i in range(n)]
        self.rank = [1] * n

    def find(self, v1):
        while v1 != self.par[v1]:
            self.par[v1] = self.par[self.par[v1]]
            v1 = self.par[v1]
        return v1

    def union(self, v1, v2):
        p1, p2 = self.find(v1), self.find(v2)
        if p1 == p2:
            return False
        if self.rank[p1] > self.rank[p2]:
            self.par[p2] = p1
            self.rank[p1] += self.rank[p2]
        else:
            self.par[p1] = p2
            self.rank[p2] += self.rank[p1]
        return True

class Solution:
    def findCriticalAndPseudoCriticalEdges(self, n: int, edges: List[List[int]]) -> List[List[int]]:
        for i, e in enumerate(edges):
            e.append(i)  # [v1, v2, weight, original_index]

        edges.sort(key=lambda e: e[2])

        mst_weight = 0
        uf = UnionFind(n)
        for v1, v2, w, i in edges:
            if uf.union(v1, v2):
                mst_weight += w

        critical, pseudo = [], []
        for n1, n2, e_weight, i in edges:
            # Try without curr edge
            weight = 0
            uf = UnionFind(n)
            for v1, v2, w, j in edges:
                if i != j and uf.union(v1, v2):
                    weight += w
            if max(uf.rank) != n or weight > mst_weight:
                critical.append(i)
                continue

            # Try with curr edge
            uf = UnionFind(n)
            uf.union(n1, n2)
            weight = e_weight
            for v1, v2, w, j in edges:
                if uf.union(v1, v2):
                    weight += w
            if weight == mst_weight:
                pseudo.append(i)
        return [critical, pseudo]
```

```java
class UnionFind {
    int[] par, rank;

    public UnionFind(int n) {
        par = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) {
            par[i] = i;
            rank[i] = 1;
        }
    }

    public int find(int v) {
        if (par[v] != v) {
            par[v] = find(par[v]);
        }
        return par[v];
    }

    public boolean union(int v1, int v2) {
        int p1 = find(v1), p2 = find(v2);
        if (p1 == p2) return false;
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

public class Solution {
    public List<List<Integer>> findCriticalAndPseudoCriticalEdges(int n, int[][] edges) {
        List<int[]> edgeList = new ArrayList<>();
        for (int i = 0; i < edges.length; i++) {
            edgeList.add(new int[] { edges[i][0], edges[i][1], edges[i][2], i });
        }

        edgeList.sort(Comparator.comparingInt(a -> a[2]));

        int mstWeight = 0;
        UnionFind uf = new UnionFind(n);
        for (int[] edge : edgeList) {
            if (uf.union(edge[0], edge[1])) {
                mstWeight += edge[2];
            }
        }

        List<Integer> critical = new ArrayList<>();
        List<Integer> pseudo = new ArrayList<>();

        for (int[] edge : edgeList) {
            // Try without current edge
            UnionFind ufWithout = new UnionFind(n);
            int weight = 0;
            for (int[] other : edgeList) {
                if (other[3] != edge[3] && ufWithout.union(other[0], other[1])) {
                    weight += other[2];
                }
            }
            if (Arrays.stream(ufWithout.rank).max().getAsInt() != n || weight > mstWeight) {
                critical.add(edge[3]);
                continue;
            }

            // Try with current edge
            UnionFind ufWith = new UnionFind(n);
            ufWith.union(edge[0], edge[1]);
            weight = edge[2];
            for (int[] other : edgeList) {
                if (ufWith.union(other[0], other[1])) {
                    weight += other[2];
                }
            }
            if (weight == mstWeight) {
                pseudo.add(edge[3]);
            }
        }

        return Arrays.asList(critical, pseudo);
    }
}
```

```typescript
class UnionFind {
  par: number[];
  rank: number[];

  /**
   * @constructor
   * @param {number} n
   */
  constructor(n: number) {
    this.par = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(1);
  }

  /**
   * @param {number} v1
   * @return {number}
   */
  find(v1: number): number {
    if (this.par[v1] !== v1) {
      this.par[v1] = this.find(this.par[v1]);
    }
    return this.par[v1];
  }

  /**
   * @param {number} v1
   * @param {number} v2
   * @return {boolean}
   */
  union(v1: number, v2: number): boolean {
    const p1 = this.find(v1),
      p2 = this.find(v2);
    if (p1 === p2) return false;
    if (this.rank[p1] > this.rank[p2]) {
      this.par[p2] = p1;
      this.rank[p1] += this.rank[p2];
    } else {
      this.par[p1] = p2;
      this.rank[p2] += this.rank[p1];
    }
    return true;
  }
}

class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @return {number[][]}
   */
  findCriticalAndPseudoCriticalEdges(n: number, edges: number[][]): number[][] {
    edges = edges.map((edge, idx) => [...edge, idx]);
    edges.sort((a, b) => a[2] - b[2]);

    const uf = new UnionFind(n);
    let mstWeight = 0;
    for (const [v1, v2, w] of edges) {
      if (uf.union(v1, v2)) {
        mstWeight += w;
      }
    }

    const critical: number[] = [];
    const pseudo: number[] = [];

    for (const [n1, n2, weight, i] of edges) {
      // Try without current edge
      const ufWithout = new UnionFind(n);
      let weightWithout = 0;
      for (const [v1, v2, w, j] of edges) {
        if (j !== i && ufWithout.union(v1, v2)) {
          weightWithout += w;
        }
      }
      if (Math.max(...ufWithout.rank) !== n || weightWithout > mstWeight) {
        critical.push(i);
        continue;
      }

      // Try with current edge
      const ufWith = new UnionFind(n);
      ufWith.union(n1, n2);
      let weightWith = weight;
      for (const [v1, v2, w, j] of edges) {
        if (ufWith.union(v1, v2)) {
          weightWith += w;
        }
      }
      if (weightWith === mstWeight) {
        pseudo.push(i);
      }
    }

    return [critical, pseudo];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(E ^ 2)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 2. Kruskal's Algorithm - II

### Intuition

This is a cleaner implementation of the same approach. We use a helper function `findMST` that optionally skips one edge or forces one edge to be included first. By comparing results against the baseline MST weight, we classify each edge as critical or pseudo-critical.

### Algorithm

1. Append indices to edges and sort by weight.
2. Compute `mstWeight` by calling `findMST(-1, false)` (no exclusions or inclusions).
3. For each edge at index `i`:
   - If `findMST(i, false)` returns a weight greater than `mstWeight`, the edge is critical.
   - Else if `findMST(i, true)` equals `mstWeight`, the edge is pseudo-critical.
4. Return the two lists.

::tabs-start

```python
class UnionFind:
    def __init__(self, n):
        self.n = n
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
        self.n -= 1
        if self.Size[pu] < self.Size[pv]:
            pu, pv = pv, pu
        self.Size[pu] += self.Size[pv]
        self.Parent[pv] = pu
        return True

    def isConnected(self):
        return self.n == 1

class Solution:
    def findCriticalAndPseudoCriticalEdges(self, n: int, edges: List[List[int]]) -> List[List[int]]:
        for i, e in enumerate(edges):
            e.append(i)
        edges.sort(key = lambda e : e[2])

        def findMST(index, include):
            uf = UnionFind(n)
            wgt = 0
            if include:
                wgt += edges[index][2]
                uf.union(edges[index][0], edges[index][1])

            for i, e in enumerate(edges):
                if i == index:
                    continue
                if uf.union(e[0], e[1]):
                    wgt += e[2]
            return wgt if uf.isConnected() else float("inf")

        mst_wgt = findMST(-1, False)
        critical, pseudo = [], []
        for i, e in enumerate(edges):
            if mst_wgt < findMST(i, False):
                critical.append(e[3])
            elif mst_wgt == findMST(i, True):
                pseudo.append(e[3])

        return [critical, pseudo]
```

```java
class UnionFind {
    private int n;
    private int[] Parent, Size;

    public UnionFind(int n) {
        this.n = n;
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
        if (pu == pv) {
            return false;
        }
        n--;
        if (Size[pu] < Size[pv]) {
            int temp = pu;
            pu = pv;
            pv = temp;
        }
        Size[pu] += Size[pv];
        Parent[pv] = pu;
        return true;
    }

    public boolean isConnected() {
        return n == 1;
    }
}

public class Solution {
    public List<List<Integer>> findCriticalAndPseudoCriticalEdges(int n, int[][] edges) {
        for (int i = 0; i < edges.length; i++) {
            edges[i] = Arrays.copyOf(edges[i], edges[i].length + 1);
            edges[i][3] = i;
        }

        Arrays.sort(edges, Comparator.comparingInt(a -> a[2]));

        int mst_wgt = findMST(n, edges, -1, false);
        List<Integer> critical = new ArrayList<>();
        List<Integer> pseudo = new ArrayList<>();

        for (int i = 0; i < edges.length; i++) {
            if (mst_wgt < findMST(n, edges, i, false)) {
                critical.add(edges[i][3]);
            } else if (mst_wgt == findMST(n, edges, i, true)) {
                pseudo.add(edges[i][3]);
            }
        }

        return Arrays.asList(critical, pseudo);
    }

    public int findMST(int n, int[][] edges, int index, boolean include) {
        UnionFind uf = new UnionFind(n);
        int wgt = 0;
        if (include) {
            wgt += edges[index][2];
            uf.union(edges[index][0], edges[index][1]);
        }
        for (int i = 0; i < edges.length; i++) {
            if (i == index) {
                continue;
            }
            if (uf.union(edges[i][0], edges[i][1])) {
                wgt += edges[i][2];
            }
        }
        return uf.isConnected() ? wgt : Integer.MAX_VALUE;
    }
}
```

```typescript
class UnionFind {
  private Parent: number[];
  private Size: number[];
  private n: number;

  /**
   * @constructor
   * @param {number} n
   */
  constructor(n: number) {
    this.Parent = Array.from({ length: n + 1 }, (_, i) => i);
    this.Size = Array(n + 1).fill(1);
    this.n = n;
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
    this.n--;
    if (this.Size[pu] < this.Size[pv]) {
      [pu, pv] = [pv, pu];
    }
    this.Size[pu] += this.Size[pv];
    this.Parent[pv] = pu;
    return true;
  }

  /**
   * @return {number}
   */
  isConnected(): boolean {
    return this.n === 1;
  }
}

class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @return {number[][]}
   */
  findCriticalAndPseudoCriticalEdges(n: number, edges: number[][]): number[][] {
    edges.forEach((edge, i) => edge.push(i));
    edges.sort((a, b) => a[2] - b[2]);

    const findMST = (index: number, include: boolean): number => {
      const uf = new UnionFind(n);
      let wgt = 0;
      if (include) {
        wgt += edges[index][2];
        uf.union(edges[index][0], edges[index][1]);
      }
      for (let i = 0; i < edges.length; i++) {
        if (i === index) continue;
        if (uf.union(edges[i][0], edges[i][1])) {
          wgt += edges[i][2];
        }
      }
      return uf.isConnected() ? wgt : Infinity;
    };

    const mst_wgt = findMST(-1, false);
    const critical: number[] = [];
    const pseudo: number[] = [];

    edges.forEach((edge, i) => {
      if (mst_wgt < findMST(i, false)) {
        critical.push(edge[3]);
      } else if (mst_wgt === findMST(i, true)) {
        pseudo.push(edge[3]);
      }
    });

    return [critical, pseudo];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(E ^ 2)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 3. Dijkstra's Algorithm

### Intuition

For each edge connecting nodes `u` and `v` with weight `w`, we ask: is there an alternate path from `u` to `v` using only edges with weight at most `w`? We use a modified Dijkstra that finds the minimax path (minimizing the maximum edge weight along the path). If the edge's weight is strictly less than the minimax without it, the edge is critical. If equal to the minimax, it is pseudo-critical.

### Algorithm

1. Build an adjacency list with edge indices.
2. For each edge `(u, v, w, idx)`:
   - Compute `minimax(u, v, idx)`: the minimum possible maximum edge weight on any path from `u` to `v`, excluding edge `idx`.
   - If `w < minimax(u, v, idx)`, the edge is critical.
   - Else compute `minimax(u, v, -1)` (no exclusion). If `w == minimax(u, v, -1)`, the edge is pseudo-critical.
3. Return both lists.

::tabs-start

```python
class Solution:
    def findCriticalAndPseudoCriticalEdges(self, n: int, edges: List[List[int]]) -> List[List[int]]:
        for i, edge in enumerate(edges):
            edge.append(i)

        adj = defaultdict(list)
        for u, v, w, idx in edges:
            adj[u].append((v, w, idx))
            adj[v].append((u, w, idx))

        def minimax(src, dst, exclude_idx):
            dist = [float('inf')] * n
            dist[src] = 0
            pq = [(0, src)]

            while pq:
                max_w, u = heapq.heappop(pq)
                if u == dst:
                    return max_w

                for v, weight, edge_idx in adj[u]:
                    if edge_idx == exclude_idx:
                        continue
                    new_w = max(max_w, weight)
                    if new_w < dist[v]:
                        dist[v] = new_w
                        heapq.heappush(pq, (new_w, v))

            return float('inf')

        critical, pseudo = [], []
        for i, (u, v, w, idx) in enumerate(edges):
            if w < minimax(u, v, idx):
                critical.append(idx)
            elif w == minimax(u, v, -1):
                pseudo.append(idx)

        return [critical, pseudo]
```

```java
public class Solution {
    private List<int[]>[] adj;

    public List<List<Integer>> findCriticalAndPseudoCriticalEdges(int n, int[][] edges) {
        for (int i = 0; i < edges.length; i++) {
            edges[i] = Arrays.copyOf(edges[i], edges[i].length + 1);
            edges[i][3] = i;
        }

        adj = new ArrayList[n];
        for (int i = 0; i < n; i++) {
            adj[i] = new ArrayList<>();
        }
        for (int[] edge : edges) {
            adj[edge[0]].add(new int[]{edge[1], edge[2], edge[3]});
            adj[edge[1]].add(new int[]{edge[0], edge[2], edge[3]});
        }

        List<Integer> critical = new ArrayList<>();
        List<Integer> pseudo = new ArrayList<>();

        for (int[] edge : edges) {
            int u = edge[0], v = edge[1], w = edge[2], idx = edge[3];
            if (w < minimax(n, u, v, idx)) {
                critical.add(idx);
            } else if (w == minimax(n, u, v, -1)) {
                pseudo.add(idx);
            }
        }

        return Arrays.asList(critical, pseudo);
    }

    public int minimax(int n, int src, int dst, int excludeIdx) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[src] = 0;

        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.offer(new int[]{0, src});

        while (!pq.isEmpty()) {
            int[] curr = pq.poll();
            int maxW = curr[0], u = curr[1];
            if (u == dst) return maxW;

            for (int[] neighbor : adj[u]) {
                int v = neighbor[0], weight = neighbor[1], edgeIdx = neighbor[2];
                if (edgeIdx == excludeIdx) continue;
                int newW = Math.max(maxW, weight);
                if (newW < dist[v]) {
                    dist[v] = newW;
                    pq.offer(new int[]{newW, v});
                }
            }
        }
        return Integer.MAX_VALUE;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @return {number[][]}
   */
  findCriticalAndPseudoCriticalEdges(n: number, edges: number[][]): number[][] {
    edges.forEach((edge, i) => edge.push(i));

    const adj: number[][][] = Array.from({ length: n }, () => []);
    for (const [u, v, w, idx] of edges) {
      adj[u].push([v, w, idx]);
      adj[v].push([u, w, idx]);
    }

    const minimax = (src: number, dst: number, excludeIdx: number): number => {
      const dist: number[] = Array(n).fill(Infinity);
      dist[src] = 0;

      const pq = new PriorityQueue((a: number[], b: number[]) => a[0] - b[0]);
      pq.enqueue([0, src]);

      while (!pq.isEmpty()) {
        const [maxW, u]: number[] = pq.dequeue();
        if (u === dst) return maxW;

        for (const [v, weight, edgeIdx] of adj[u]) {
          if (edgeIdx === excludeIdx) continue;
          const newW = Math.max(maxW, weight);
          if (newW < dist[v]) {
            dist[v] = newW;
            pq.enqueue([newW, v]);
          }
        }
      }
      return Infinity;
    };

    const critical: number[] = [];
    const pseudo: number[] = [];

    for (const [u, v, w, idx] of edges) {
      if (w < minimax(u, v, idx)) {
        critical.push(idx);
      } else if (w === minimax(u, v, -1)) {
        pseudo.push(idx);
      }
    }

    return [critical, pseudo];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(E ^ 2 \log V)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 4. Kruskal's Algorithm + DFS

### Intuition

After building one MST, edges not in the MST create cycles when added. We use `DFS` to find the path in the MST between the endpoints of each non-MST edge. If any edge on this path has the same weight as the non-MST edge, both edges are pseudo-critical (they can be swapped). MST edges not identified as pseudo-critical are critical.

### Algorithm

1. Build an MST using Kruskal's algorithm, recording which edges are included and building an adjacency list for the MST.
2. For each edge not in the MST:
   - Use `DFS` to find the unique path in the MST between its endpoints.
   - For each edge on this path with equal weight, mark both edges as pseudo-critical.
3. Critical edges are MST edges that are not pseudo-critical.
4. Return both lists.

::tabs-start

```python
class UnionFind:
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
    def findCriticalAndPseudoCriticalEdges(self, n: int, edges: List[List[int]]) -> List[List[int]]:
        mst = [[] for _ in range(n)]
        mstEdge = []

        edge_list = [(w, u, v, i) for i, (u, v, w) in enumerate(edges)]
        edge_list.sort()

        uf = UnionFind(n)
        for w, u, v, i in edge_list:
            if uf.union(u, v):
                mst[u].append((v, i))
                mst[v].append((u, i))
                mstEdge.append(i)

        def dfs(node):
            for next, ind in mst[node]:
                if path and ind == path[-1]:
                    continue
                path.append(ind)
                if next == dst or dfs(next):
                    return True
                path.pop()
            return False

        pseudo, mstEdge = set(), set(mstEdge)
        for ind in range(len(edges)):
            if ind in mstEdge:
                continue
            path, dst = [], edges[ind][1]
            dfs(edges[ind][0])
            for i in path:
                if edges[i][2] == edges[ind][2]:
                    pseudo.add(i)
                    pseudo.add(ind)

        return [list(mstEdge - pseudo), list(pseudo)]
```

```java
class UnionFind {
    private int[] parent;
    private int[] size;

    public UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        for (int i = 0; i < n; i++) {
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
        int pu = find(u);
        int pv = find(v);
        if (pu == pv) {
            return false;
        }
        if (size[pu] < size[pv]) {
            int temp = pu;
            pu = pv;
            pv = temp;
        }
        size[pu] += size[pv];
        parent[pv] = pu;
        return true;
    }
}

public class Solution {
    private List<List<Integer>> mst;
    private Set<Integer> mstEdges;
    private Set<Integer> pseudoCriticalEdges;
    private int destination;
    private List<Integer> path;

    public List<List<Integer>> findCriticalAndPseudoCriticalEdges(int n, int[][] edges) {
        mst = new ArrayList<>();
        mstEdges = new HashSet<>();
        pseudoCriticalEdges = new HashSet<>();

        for (int i = 0; i < n; i++) {
            mst.add(new ArrayList<>());
        }

        List<int[]> edgeList = new ArrayList<>();
        for (int i = 0; i < edges.length; i++) {
            edgeList.add(new int[]{edges[i][2], edges[i][0], edges[i][1], i});
        }
        edgeList.sort(Comparator.comparingInt(a -> a[0]));

        UnionFind uf = new UnionFind(n);
        for (int[] edge : edgeList) {
            int weight = edge[0], u = edge[1], v = edge[2], index = edge[3];
            if (uf.union(u, v)) {
                mst.get(u).add(index);
                mst.get(v).add(index);
                mstEdges.add(index);
            }
        }

        for (int i = 0; i < edges.length; i++) {
            if (mstEdges.contains(i)) {
                continue;
            }
            path = new ArrayList<>();
            destination = edges[i][1];
            if (dfs(edges[i][0], -1, edges)) {
                for (int p : path) {
                    if (edges[p][2] == edges[i][2]) {
                        pseudoCriticalEdges.add(i);
                        pseudoCriticalEdges.add(p);
                    }
                }
            }
        }

        List<Integer> critical = new ArrayList<>();
        for (int edge : mstEdges) {
            if (!pseudoCriticalEdges.contains(edge)) {
                critical.add(edge);
            }
        }

        return Arrays.asList(critical, new ArrayList<>(pseudoCriticalEdges));
    }

    private boolean dfs(int node, int parent, int[][] edges) {
        if (node == destination) {
            return true;
        }
        for (int edgeIndex : mst.get(node)) {
            if (edgeIndex == parent) {
                continue;
            }
            path.add(edgeIndex);
            int nextNode = edges[edgeIndex][0] == node ? edges[edgeIndex][1] : edges[edgeIndex][0];
            if (dfs(nextNode, edgeIndex, edges)) {
                return true;
            }
            path.remove(path.size() - 1);
        }
        return false;
    }
}
```

```typescript
class UnionFind {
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
    let pu = this.find(u);
    let pv = this.find(v);
    if (pu === pv) return false;
    if (this.Size[pu] < this.Size[pv]) {
      [pu, pv] = [pv, pu];
    }
    this.Size[pu] += this.Size[pv];
    this.Parent[pv] = pu;
    return true;
  }
}

class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @return {number[][]}
   */
  findCriticalAndPseudoCriticalEdges(n: number, edges: number[][]): number[][] {
    const mst: number[][][] = Array.from({ length: n }, () => []);
    const mstEdges = new Set<number>();
    const pseudoCriticalEdges = new Set<number>();
    const edgeList = edges.map((e, i) => [...e, i]).sort((a, b) => a[2] - b[2]);

    const uf = new UnionFind(n);

    for (const [u, v, w, idx] of edgeList) {
      if (uf.union(u, v)) {
        mst[u].push([v, idx]);
        mst[v].push([u, idx]);
        mstEdges.add(idx);
      }
    }

    let path: number[] = [];
    let destination: number | null = null;

    const dfs = (node: number, parent: number): boolean => {
      if (node === destination) return true;
      for (const [next, edgeIdx] of mst[node]) {
        if (edgeIdx === parent) continue;
        path.push(edgeIdx);
        if (dfs(next, edgeIdx)) return true;
        path.pop();
      }
      return false;
    };

    for (let i = 0; i < edges.length; i++) {
      if (mstEdges.has(i)) continue;

      path = [];
      destination = edges[i][1];
      if (dfs(edges[i][0], -1)) {
        for (const edgeIdx of path) {
          if (edges[edgeIdx][2] === edges[i][2]) {
            pseudoCriticalEdges.add(i);
            pseudoCriticalEdges.add(edgeIdx);
          }
        }
      }
    }

    const critical = [...mstEdges].filter((edgeIdx) => !pseudoCriticalEdges.has(edgeIdx));
    const pseudo = [...pseudoCriticalEdges];

    return [critical, pseudo];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(E ^ 2)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## Common Pitfalls

### Forgetting to Preserve Original Edge Indices

When sorting edges by weight for Kruskal's algorithm, the original indices get lost. You must store the original index with each edge before sorting, as the problem requires returning indices from the original edge list, not the sorted order.

### Incorrect Connectivity Check After Edge Removal

When testing if an edge is critical by removing it, simply checking if the MST weight increases is insufficient. The graph may become disconnected entirely, making it impossible to form any spanning tree. Always verify that all nodes remain connected (e.g., by checking if the Union-Find structure has exactly one component).

### Confusing Critical and Pseudo-Critical Edge Conditions

A critical edge must be in every MST, while a pseudo-critical edge can be in some MST but not all. The testing order matters: first check if removing the edge breaks the MST (critical), then check if forcing the edge into the MST still yields minimum weight (pseudo-critical). An edge cannot be both.

### Not Resetting Union-Find for Each Edge Test

Each edge must be tested with a fresh Union-Find structure. Reusing the same Union-Find instance across multiple edge tests will carry over previous union operations, leading to incorrect connectivity states and wrong classifications.

### Mishandling Edges with Equal Weights

When multiple edges have the same weight, they may be interchangeable in forming an MST. This is precisely what creates pseudo-critical edges. Failing to account for weight ties can cause edges to be incorrectly classified as critical when they are actually pseudo-critical.
