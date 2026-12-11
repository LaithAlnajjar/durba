## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building and traversing adjacency lists for trees
- **Depth First Search (DFS)** - Recursive tree traversal with constraints on node values
- **Breadth First Search (BFS)** - Iterative exploration using queues with filtering conditions
- **Union-Find (Disjoint Set Union)** - Merging components incrementally with path compression and union by rank/size
- **Sorting with Custom Comparators** - Processing nodes or edges in a specific order based on values

## 1. Brute Force (DFS)

### Intuition

A good path starts and ends with nodes having the same value, and all nodes along the path have values less than or equal to that value. For each node, we can run a `dfs` to explore all reachable nodes where path values stay at or below the starting node's value. We count nodes with the same value as valid endpoints.

### Algorithm

1. Build an adjacency list from the edges.
2. For each node `startNode`, run a `dfs`:
   - Only traverse to children with values less than or equal to `vals[startNode]`.
   - Count nodes that have the same value as `startNode` and have index greater than or equal to `startNode` (to avoid double counting).
3. Sum up all counts and return the total.

::tabs-start

```python
class Solution:
    def numberOfGoodPaths(self, vals: List[int], edges: List[List[int]]) -> int:
        n = len(vals)
        adj = [[] for _ in range(n)]
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)

        def dfs(node, startNode, parent):
            if vals[node] > vals[startNode]:
                return 0

            res = 0
            if vals[node] == vals[startNode] and node >= startNode:
                res += 1

            for child in adj[node]:
                if child == parent:
                    continue
                res += dfs(child, startNode, node)

            return res

        res = 0
        for node in range(n):
            res += dfs(node, node, -1)
        return res
```

```java
public class Solution {
    public int numberOfGoodPaths(int[] vals, int[][] edges) {
        int n = vals.length;
        List<Integer>[] adj = new ArrayList[n];
        for (int i = 0; i < n; i++) {
            adj[i] = new ArrayList<>();
        }
        for (int[] edge : edges) {
            adj[edge[0]].add(edge[1]);
            adj[edge[1]].add(edge[0]);
        }

        int res = 0;
        for (int node = 0; node < n; node++) {
            res += dfs(node, node, -1, vals, adj);
        }
        return res;
    }

    private int dfs(int node, int startNode, int parent, int[] vals, List<Integer>[] adj) {
        if (vals[node] > vals[startNode]) {
            return 0;
        }

        int res = 0;
        if (vals[node] == vals[startNode] && node >= startNode) {
            res += 1;
        }

        for (int child : adj[node]) {
            if (child == parent) {
                continue;
            }
            res += dfs(child, startNode, node, vals, adj);
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} vals
   * @param {number[][]} edges
   * @return {number}
   */
  numberOfGoodPaths(vals: number[], edges: number[][]): number {
    const n = vals.length;
    const adj: number[][] = Array.from({ length: n }, () => []);

    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }

    const dfs = (node: number, startNode: number, parent: number): number => {
      if (vals[node] > vals[startNode]) {
        return 0;
      }

      let res = 0;
      if (vals[node] === vals[startNode] && node >= startNode) {
        res += 1;
      }

      for (const child of adj[node]) {
        if (child === parent) continue;
        res += dfs(child, startNode, node);
      }
      return res;
    };

    let res = 0;
    for (let node = 0; node < n; node++) {
      res += dfs(node, node, -1);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$ for recursion stack.

## 2. Brute Force (BFS)

### Intuition

This is the same logic as the `dfs` approach but uses `bfs` instead. Starting from each node, we explore all reachable nodes using a queue, only visiting neighbors with values at or below the starting node's value. We count valid endpoints with matching values.

### Algorithm

1. Build an adjacency list from the edges.
2. For each node `startNode`, run a `bfs`:
   - Use a queue and a visited set.
   - Only add neighbors to the queue if their value is at most `vals[startNode]`.
   - Count nodes with the same value as `startNode` and index at least `startNode`.
3. Return the total count.

::tabs-start

```python
class Solution:
    def numberOfGoodPaths(self, vals, edges):
        n = len(vals)
        adj = [[] for _ in range(n)]
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)

        res = 0
        for startNode in range(n):
            q = deque([startNode])
            visited = set([startNode])
            count = 0

            while q:
                node = q.popleft()
                if vals[node] == vals[startNode] and node >= startNode:
                    count += 1

                for child in adj[node]:
                    if child not in visited and vals[child] <= vals[startNode]:
                        visited.add(child)
                        q.append(child)

            res += count

        return res
```

```java
public class Solution {
    public int numberOfGoodPaths(int[] vals, int[][] edges) {
        int n = vals.length;
        List<Integer>[] adj = new ArrayList[n];
        for (int i = 0; i < n; i++) {
            adj[i] = new ArrayList<>();
        }
        for (int[] edge : edges) {
            adj[edge[0]].add(edge[1]);
            adj[edge[1]].add(edge[0]);
        }

        int res = 0;
        for (int startNode = 0; startNode < n; startNode++) {
            Queue<Integer> q = new LinkedList<>();
            Set<Integer> visited = new HashSet<>();
            q.offer(startNode);
            visited.add(startNode);
            int count = 0;

            while (!q.isEmpty()) {
                int node = q.poll();
                if (vals[node] == vals[startNode] && node >= startNode) {
                    count++;
                }

                for (int child : adj[node]) {
                    if (!visited.contains(child) && vals[child] <= vals[startNode]) {
                        visited.add(child);
                        q.offer(child);
                    }
                }
            }

            res += count;
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} vals
   * @param {number[][]} edges
   * @return {number}
   */
  numberOfGoodPaths(vals: number[], edges: number[][]): number {
    const n = vals.length;
    const adj: number[][] = Array.from({ length: n }, () => []);

    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }

    let res = 0;
    for (let startNode = 0; startNode < n; startNode++) {
      const q = new Queue([startNode]);
      const visited = new Set<number>([startNode]);
      let count = 0;

      while (!q.isEmpty()) {
        let node: number = q.pop();
        if (vals[node] === vals[startNode] && node >= startNode) {
          count++;
        }

        for (const child of adj[node]) {
          if (!visited.has(child) && vals[child] <= vals[startNode]) {
            visited.add(child);
            q.push(child);
          }
        }
      }

      res += count;
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 3. Disjoint Set Union

### Intuition

Processing nodes in increasing order of their values allows us to incrementally build connected components. When we process nodes with value `v`, we union them with their neighbors that have values at most `v`. At each step, nodes with value `v` in the same component can form good paths with each other. The number of such paths equals the count of same-valued nodes per component.

### Algorithm

1. Group nodes by their values and sort the values in ascending order.
2. Initialize a Union-Find structure.
3. For each value (from smallest to largest):
   - For each node with this value, union it with neighbors having smaller or equal values.
   - Group nodes with the current value by their connected component roots.
   - For each component, if `k` nodes have the current value, add `1 + 2 + ... + k = k*(k+1)/2` to the `res` (or equivalently, add incrementally).
4. Return the total `res`.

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
    def numberOfGoodPaths(self, vals: List[int], edges: List[List[int]]) -> int:
        adj = collections.defaultdict(list)
        for a, b in edges:
            adj[a].append(b)
            adj[b].append(a)

        valToIndex = collections.defaultdict(list)
        for i, val in enumerate(vals):
            valToIndex[val].append(i)

        res = 0
        uf = DSU(len(vals))

        for val in sorted(valToIndex.keys()):
            for i in valToIndex[val]:
                for nei in adj[i]:
                    if vals[nei] <= vals[i]:
                        uf.union(nei, i)

            count = collections.defaultdict(int)
            for i in valToIndex[val]:
                count[uf.find(i)] += 1
                res += count[uf.find(i)]

        return res
```

```java
class DSU {
    private int[] parent, size;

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
    public int numberOfGoodPaths(int[] vals, int[][] edges) {
        int n = vals.length;
        List<Integer>[] adj = new ArrayList[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();

        for (int[] edge : edges) {
            adj[edge[0]].add(edge[1]);
            adj[edge[1]].add(edge[0]);
        }

        TreeMap<Integer, List<Integer>> valToIndex = new TreeMap<>();
        for (int i = 0; i < n; i++) {
            valToIndex.putIfAbsent(vals[i], new ArrayList<>());
            valToIndex.get(vals[i]).add(i);
        }

        DSU dsu = new DSU(n);
        int res = 0;

        for (int val : valToIndex.keySet()) {
            for (int i : valToIndex.get(val)) {
                for (int nei : adj[i]) {
                    if (vals[nei] <= vals[i]) dsu.union(nei, i);
                }
            }

            Map<Integer, Integer> count = new HashMap<>();
            for (int i : valToIndex.get(val)) {
                int root = dsu.find(i);
                count.put(root, count.getOrDefault(root, 0) + 1);
                res += count.get(root);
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
   * @param {number[]} vals
   * @param {number[][]} edges
   * @return {number}
   */
  numberOfGoodPaths(vals: number[], edges: number[][]): number {
    const n = vals.length;
    const adj: number[][] = Array.from({ length: n }, () => []);

    for (const [u, v] of edges) {
      adj[u].push(v);
      adj[v].push(u);
    }

    const valToIndex = new Map<number, number[]>();
    for (let i = 0; i < n; i++) {
      if (!valToIndex.has(vals[i])) valToIndex.set(vals[i], []);
      valToIndex.get(vals[i])!.push(i);
    }

    const dsu = new DSU(n);
    let res = 0;

    for (const [val, nodes] of [...valToIndex.entries()].sort((a, b) => a[0] - b[0])) {
      for (const i of nodes) {
        for (const nei of adj[i]) {
          if (vals[nei] <= vals[i]) dsu.union(nei, i);
        }
      }

      const count = new Map<number, number>();
      for (const i of nodes) {
        const root = dsu.find(i);
        count.set(root, (count.get(root) || 0) + 1);
        res += count.get(root)!;
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 4. Disjoint Set Union (Union By Value)

### Intuition

Instead of grouping nodes by value, we can sort the edges by the maximum value of their endpoints. Processing edges in this order ensures that when we connect two components, we only form new good paths when both component representatives have the same value. Each component tracks how many nodes share the maximum value, allowing us to compute new paths during union operations.

### Algorithm

1. Initialize a Union-Find where each component tracks the count of nodes with the maximum value in that component.
2. Sort edges by the maximum of `vals[u]` and `vals[v]`.
3. Start with `n` good paths (each node alone is a valid path).
4. For each edge, union the two endpoints:
   - If the representatives have different values, the one with the smaller value gets absorbed.
   - If they have equal values, multiply the counts from both sides to get new good paths, then merge.
5. Return the total `res`.

::tabs-start

```python
class DSU:
    def __init__(self, n, vals):
        self.parent = list(range(n))
        self.vals = vals
        self.count = [1] * n # count of nodes with max value of the component

    def find(self, node):
        if self.parent[node] != node:
            self.parent[node] = self.find(self.parent[node])
        return self.parent[node]

    def union(self, u, v):
        pu, pv = self.find(u), self.find(v)
        if pu == pv:
            return 0
        if self.vals[pu] < self.vals[pv]:
            self.parent[pu] = pv
        elif self.vals[pu] > self.vals[pv]:
            self.parent[pv] = pu
        else:
            self.parent[pv] = pu
            result = self.count[pu] * self.count[pv]
            self.count[pu] += self.count[pv]
            return result

        return 0

class Solution:
    def numberOfGoodPaths(self, vals: List[int], edges: List[List[int]]) -> int:
        n = len(vals)
        dsu = DSU(n, vals)

        # Sort edges based on max value of the two nodes
        edges.sort(key=lambda edge: max(vals[edge[0]], vals[edge[1]]))

        res = n  # Each node alone is a good path
        for u, v in edges:
            res += dsu.union(u, v)
        return res
```

```java
class DSU {
    private int[] parent, count, vals;

    public DSU(int n, int[] vals) {
        this.parent = new int[n];
        this.vals = vals;
        this.count = new int[n]; // count of nodes with max value of the component
        Arrays.fill(count, 1);

        for (int i = 0; i < n; i++) {
            parent[i] = i;
        }
    }

    public int find(int node) {
        if (parent[node] != node) {
            parent[node] = find(parent[node]);
        }
        return parent[node];
    }

    public int union(int u, int v) {
        int pu = find(u), pv = find(v);
        if (pu == pv) {
            return 0;
        }
        if (vals[pu] < vals[pv]) {
            parent[pu] = pv;
        } else if (vals[pu] > vals[pv]) {
            parent[pv] = pu;
        } else {
            parent[pv] = pu;
            int result = count[pu] * count[pv];
            count[pu] += count[pv];
            return result;
        }
        return 0;
    }
}

public class Solution {
    public int numberOfGoodPaths(int[] vals, int[][] edges) {
        int n = vals.length;
        DSU dsu = new DSU(n, vals);

        // Sort edges based on max value of the two nodes
        Arrays.sort(edges,
            Comparator.comparingInt(edge -> Math.max(vals[edge[0]], vals[edge[1]]))
        );

        int res = n; // Each node alone is a good path
        for (int[] edge : edges) {
            res += dsu.union(edge[0], edge[1]);
        }
        return res;
    }
}
```

```typescript
class DSU {
  private parent: number[];
  private vals: number[];
  private count: number[];

  /**
   * @param {number} n
   * @param {number[]} vals
   */
  constructor(n: number, vals: number[]) {
    this.parent = Array(n)
      .fill(0)
      .map((_, i) => i);
    this.vals = vals;
    this.count = Array(n).fill(1); // count of nodes with max value of the component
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
   * @param {number} v
   * @return {number}
   */
  union(u: number, v: number): number {
    let pu = this.find(u),
      pv = this.find(v);
    if (pu === pv) {
      return 0;
    }
    if (this.vals[pu] < this.vals[pv]) {
      this.parent[pu] = pv;
    } else if (this.vals[pu] > this.vals[pv]) {
      this.parent[pv] = pu;
    } else {
      this.parent[pv] = pu;
      let result = this.count[pu] * this.count[pv];
      this.count[pu] += this.count[pv];
      return result;
    }
    return 0;
  }
}

class Solution {
  /**
   * @param {number[]} vals
   * @param {number[][]} edges
   * @return {number}
   */
  numberOfGoodPaths(vals: number[], edges: number[][]): number {
    let n = vals.length;
    let dsu = new DSU(n, vals);

    // Sort edges based on max value of the two nodes
    edges.sort((a, b) => Math.max(vals[a[0]], vals[a[1]]) - Math.max(vals[b[0]], vals[b[1]]));

    let res = n; // Each node alone is a good path
    for (let [u, v] of edges) {
      res += dsu.union(u, v);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n\log n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Processing Nodes in Wrong Order

The Union-Find solution requires processing nodes or edges in ascending order of their values. Processing in arbitrary order breaks the invariant that when two components merge, all previously processed nodes have smaller or equal values. This leads to incorrect path counts because paths may include nodes with values exceeding the endpoints.

### Forgetting Single-Node Paths

Every node by itself forms a valid good path (a path of length 0). The final answer must include `n` single-node paths in addition to paths between distinct nodes with matching values. Forgetting to add these results in an answer that is exactly `n` less than correct.

### Incorrect Union-Find Merging Logic

When unioning two components with the same maximum value, you must multiply their counts to get new good paths, then sum the counts. When values differ, the component with the smaller maximum value gets absorbed without creating new paths. Confusing these cases or incorrectly updating counts leads to wrong answers.

### Double Counting Paths

A path from node `A` to node `B` is the same as the path from `B` to `A`. When counting paths during BFS/DFS, ensure you only count each pair once. Using the condition `node >= startNode` when counting matching endpoints prevents counting the same path twice.

### Not Using Path Compression in Union-Find

Without path compression, the Union-Find operations can degrade to O(n) per operation, making the overall algorithm O(n^2). Always implement path compression in the `find` function to maintain near-constant amortized time complexity for Union-Find operations.
