## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Theory Basics** - Understanding nodes, edges, and weighted graphs
- **Minimum Spanning Tree (MST)** - The concept of connecting all nodes with minimum total edge weight
- **Union-Find (Disjoint Set Union)** - Data structure for efficiently tracking connected components and detecting cycles
- **Priority Queue / Heap** - For efficiently selecting the minimum weight edge in Prim's algorithm
- **Sorting** - Sorting edges by weight for Kruskal's algorithm

## 1. Kruskal's Algorithm

### Intuition

We want to connect **all points** such that the **total cost is minimum**, where the cost to connect two points is their **Manhattan distance**.
This is exactly the definition of a **Minimum Spanning Tree (MST)**.

**Kruskal's Algorithm** fits naturally:

- Treat each point as a node.
- Treat the distance between every pair of points as an edge weight.
- Always choose the **cheapest edge** that connects two **different components**.
- Avoid cycles while connecting all nodes.

To efficiently check whether two points are already connected, we use **Disjoint Set Union (Union-Find)**.

### Algorithm

1. Consider each point as a node.
2. Generate all possible edges between pairs of points with their Manhattan distances.
3. Sort all edges in increasing order of distance.
4. Initialize a Disjoint Set Union (DSU) structure.
5. Iterate through the sorted edges:
   - If the two points are in different sets:
     - Union them.
     - Add the edge cost to the total answer.
6. Continue until all points are connected.
7. Return the total cost.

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
    def minCostConnectPoints(self, points: List[List[int]]) -> int:
        n = len(points)
        dsu = DSU(n)
        edges = []
        for i in range(n):
            x1, y1 = points[i]
            for j in range(i + 1, n):
                x2, y2 = points[j]
                dist = abs(x1 - x2) + abs(y1 - y2)
                edges.append((dist, i, j))

        edges.sort()
        res = 0
        for dist, u, v in edges:
            if dsu.union(u, v):
                res += dist
        return res
```

```java
class DSU {
    int[] Parent, Size;

    public DSU(int n) {
        Parent = new int[n + 1];
        Size = new int[n + 1];
        for (int i = 0; i <= n; i++) Parent[i] = i;
        Arrays.fill(Size, 1);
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
        Size[pu] += Size[pv];
        Parent[pv] = pu;
        return true;
    }
}

public class Solution {
    public int minCostConnectPoints(int[][] points) {
        int n = points.length;
        DSU dsu = new DSU(n);
        List<int[]> edges = new ArrayList<>();

        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int dist = Math.abs(points[i][0] - points[j][0]) +
                           Math.abs(points[i][1] - points[j][1]);
                edges.add(new int[] {dist, i, j});
            }
        }

        edges.sort((a, b) -> Integer.compare(a[0], b[0]));
        int res = 0;

        for (int[] edge : edges) {
            if (dsu.union(edge[1], edge[2])) {
                res += edge[0];
            }
        }
        return res;
    }
}
```

```typescript
class DSU {
  private Parent: number[];
  private Size: number[];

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
   * @param {number[][]} points
   * @return {number}
   */
  minCostConnectPoints(points: number[][]): number {
    const n = points.length;
    const dsu = new DSU(n);
    const edges: number[][] = [];

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dist = Math.abs(points[i][0] - points[j][0]) + Math.abs(points[i][1] - points[j][1]);
        edges.push([dist, i, j]);
      }
    }

    edges.sort((a, b) => a[0] - b[0]);
    let res = 0;

    for (const [dist, u, v] of edges) {
      if (dsu.union(u, v)) {
        res += dist;
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2 \log n)$
- Space complexity: $O(n ^ 2)$

## 2. Prim's Algorithm

### Intuition

We still want a **Minimum Spanning Tree (MST)**: connect all points with minimum total Manhattan distance.

**Prim's Algorithm** grows the MST **one node at a time**:

- Start from any point (say point `0`).
- At every step, pick the **cheapest edge** that connects:
  - a point already in the MST
  - to a point not yet in the MST
- Keep doing this until all points are included.

A **min-heap (priority queue)** is used to always get the next cheapest edge quickly.

### Algorithm

1. Build a graph where each pair of points has an edge with weight = Manhattan distance.
2. Start MST from node `0`.
3. Push `(0, 0)` into a min-heap (cost to add starting node is 0).
4. Maintain a `visited` set for nodes already in the MST.
5. While `visited` size < `N`:
   - Pop the smallest `(cost, node)` from heap.
   - If `node` is already visited, skip it.
   - Otherwise:
     - Add `cost` to answer.
     - Mark `node` as visited.
     - Push all edges `(edgeCost, neighbor)` to heap for unvisited neighbors.
6. The accumulated cost is the minimum cost to connect all points.

::tabs-start

```python
class Solution:
    def minCostConnectPoints(self, points: List[List[int]]) -> int:
        N = len(points)
        adj = {i: [] for i in range(N)}
        for i in range(N):
            x1, y1 = points[i]
            for j in range(i + 1, N):
                x2, y2 = points[j]
                dist = abs(x1 - x2) + abs(y1 - y2)
                adj[i].append([dist, j])
                adj[j].append([dist, i])

        res = 0
        visit = set()
        minH = [[0, 0]]
        while len(visit) < N:
            cost, i = heapq.heappop(minH)
            if i in visit:
                continue
            res += cost
            visit.add(i)
            for neiCost, nei in adj[i]:
                if nei not in visit:
                    heapq.heappush(minH, [neiCost, nei])
        return res
```

```java
public class Solution {
    public int minCostConnectPoints(int[][] points) {
        int N = points.length;
        Map<Integer, List<int[]>> adj = new HashMap<>();
        for (int i = 0; i < N; i++) {
            int x1 = points[i][0];
            int y1 = points[i][1];
            for (int j = i + 1; j < N; j++) {
                int x2 = points[j][0];
                int y2 = points[j][1];
                int dist = Math.abs(x1 - x2) + Math.abs(y1 - y2);
                adj.computeIfAbsent(i, k -> new ArrayList<>()).add(new int[]{dist, j});
                adj.computeIfAbsent(j, k -> new ArrayList<>()).add(new int[]{dist, i});
            }
        }

        int res = 0;
        Set<Integer> visit = new HashSet<>();
        PriorityQueue<int[]> minH = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        minH.offer(new int[]{0, 0});
        while (visit.size() < N) {
            int[] curr = minH.poll();
            int cost = curr[0];
            int i = curr[1];
            if (visit.contains(i)) {
                continue;
            }
            res += cost;
            visit.add(i);
            for (int[] nei : adj.getOrDefault(i, Collections.emptyList())) {
                int neiCost = nei[0];
                int neiIndex = nei[1];
                if (!visit.contains(neiIndex)) {
                    minH.offer(new int[]{neiCost, neiIndex});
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
   * @param {number[][]} points
   * @return {number}
   */
  minCostConnectPoints(points: number[][]): number {
    const N = points.length;
    const adj = new Map<number, number[][]>();
    for (let i = 0; i < N; i++) {
      adj.set(i, []);
    }

    for (let i = 0; i < N; i++) {
      const [x1, y1] = points[i];
      for (let j = i + 1; j < N; j++) {
        const [x2, y2] = points[j];
        const dist = Math.abs(x1 - x2) + Math.abs(y1 - y2);
        adj.get(i)!.push([dist, j]);
        adj.get(j)!.push([dist, i]);
      }
    }

    let res = 0;
    const visit = new Set<number>();
    const minHeap = new MinPriorityQueue((entry: number[]) => entry[0]);
    minHeap.push([0, 0]);

    while (visit.size < N) {
      const [cost, i]: number[] = minHeap.pop();
      if (visit.has(i)) continue;
      res += cost;
      visit.add(i);
      for (const [neiCost, nei] of adj.get(i)!) {
        if (!visit.has(nei)) {
          minHeap.push([neiCost, nei]);
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2 \log n)$
- Space complexity: $O(n ^ 2)$

## 3. Prim's Algorithm (Optimal)

### Intuition

We want to connect all points so that the **total cost is minimum**, where the cost to connect two points is their **Manhattan distance**.  
This is exactly a **Minimum Spanning Tree (MST)** problem:

- Think of each point as a node in a graph.
- Every pair of points has an edge with weight = Manhattan distance.
- We need the cheapest way to connect all nodes without forming unnecessary cycles → that’s an MST.

This solution uses **Prim’s Algorithm** (greedy MST building):

- Start from any node (here, node `0`).
- Repeatedly add the **closest unvisited node** to the growing connected set.
- Keep track of the best (minimum) known distance from the current MST to every unvisited node.

Instead of building all edges (which would be too many), we compute distances **on the fly** and update the best known connection cost for each node.

### Algorithm

1. Let `n` be the number of points.
2. Create:
   - `visit[i]` → whether point `i` is already included in the MST
   - `dist[i]` → the minimum cost to connect point `i` to the current MST
     (initialize all as infinity)
3. Start from `node = 0` with total cost `res = 0` and connected edges `edges = 0`.
4. While we have added fewer than `n - 1` edges:
   1. Mark the current `node` as visited (added to MST).
   2. For every unvisited point `i`:
      - Compute cost to connect `i` from the current `node`
      - Update `dist[i] = min(dist[i], cost)`
   3. Choose `nextNode` as the unvisited point with the smallest `dist[i]`.
   4. Add `dist[nextNode]` to `res` (we are connecting `nextNode` to the MST).
   5. Move `node = nextNode` and increment `edges`.
5. Return `res` as the total minimum cost.

::tabs-start

```python
class Solution:
    def minCostConnectPoints(self, points: List[List[int]]) -> int:
        n, node = len(points), 0
        dist = [100000000] * n
        visit = [False] * n
        edges, res = 0, 0

        while edges < n - 1:
            visit[node] = True
            nextNode = -1
            for i in range(n):
                if visit[i]:
                    continue
                curDist = (abs(points[i][0] - points[node][0]) +
                           abs(points[i][1] - points[node][1]))
                dist[i] = min(dist[i], curDist)
                if nextNode == -1 or dist[i] < dist[nextNode]:
                    nextNode = i

            res += dist[nextNode]
            node = nextNode
            edges += 1

        return res
```

```java
public class Solution {
    public int minCostConnectPoints(int[][] points) {
        int n = points.length, node = 0;
        int[] dist = new int[n];
        boolean[] visit = new boolean[n];
        Arrays.fill(dist, 100000000);
        int edges = 0, res = 0;

        while (edges < n - 1) {
            visit[node] = true;
            int nextNode = -1;
            for (int i = 0; i < n; i++) {
                if (visit[i]) continue;
                int curDist = Math.abs(points[i][0] - points[node][0]) +
                              Math.abs(points[i][1] - points[node][1]);
                dist[i] = Math.min(dist[i], curDist);
                if (nextNode == -1 || dist[i] < dist[nextNode]) {
                    nextNode = i;
                }
            }
            res += dist[nextNode];
            node = nextNode;
            edges++;
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} points
   * @return {number}
   */
  minCostConnectPoints(points: number[][]): number {
    const n = points.length;
    let node = 0;
    const dist: number[] = new Array(n).fill(100000000);
    const visit: boolean[] = new Array(n).fill(false);
    let edges = 0,
      res = 0;

    while (edges < n - 1) {
      visit[node] = true;
      let nextNode = -1;
      for (let i = 0; i < n; i++) {
        if (visit[i]) continue;
        const curDist =
          Math.abs(points[i][0] - points[node][0]) + Math.abs(points[i][1] - points[node][1]);
        dist[i] = Math.min(dist[i], curDist);
        if (nextNode === -1 || dist[i] < dist[nextNode]) {
          nextNode = i;
        }
      }
      res += dist[nextNode];
      node = nextNode;
      edges++;
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## Common Pitfalls

### Using Euclidean Distance Instead of Manhattan Distance

The problem specifies Manhattan distance `|x1 - x2| + |y1 - y2|`, not Euclidean distance. Using the wrong distance formula will produce incorrect edge weights and ultimately a wrong MST cost.

### Forgetting to Handle Self-Loops in Edge Generation

When generating all edges between points, ensure you only create edges between distinct points (i.e., `i != j`). Including self-loops with zero cost can corrupt the Union-Find structure or cause infinite loops in some implementations.

### Not Stopping After N-1 Edges in MST Construction

A spanning tree with `n` nodes has exactly `n-1` edges. Continuing to add edges after the MST is complete wastes time and, in some implementations, can cause issues. Always track the number of edges added and stop once you reach `n-1`.
