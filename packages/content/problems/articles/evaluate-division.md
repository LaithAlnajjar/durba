## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building adjacency lists from equations where variables are nodes and ratios are edge weights
- **BFS/DFS Graph Traversal** - Finding paths between nodes while accumulating products of edge weights
- **Union-Find (Disjoint Set Union)** - Advanced technique for tracking connected components with weighted relationships
- **Hash Maps** - Storing graph edges and tracking visited nodes during traversal
- **Floyd-Warshall Algorithm** - All-pairs shortest path concept adapted for computing transitive ratios

## 1. Breadth First Search

### Intuition

We can think of each equation `a / b = value` as a directed edge from `a` to `b` with weight `value`, and an edge from `b` to `a` with weight `1/value`. This transforms the problem into a graph traversal: to evaluate `x / y`, we need to find a path from `x` to `y` and multiply the edge weights along that path.

BFS works well here because we explore all neighbors at the current distance before moving further. Starting from the source variable, we track the accumulated product as we traverse. When we reach the target, that accumulated product gives us the answer.

### Algorithm

1. Build an adjacency list where each variable maps to a list of `(neighbor, weight)` pairs. For each equation `a / b = value`, add edges `a -> b` with weight `value` and `b -> a` with weight `1/value`.
2. For each query `(src, target)`:
   - If either variable is not in the graph, return `-1`.
   - Initialize a queue with `(src, 1.0)` and a visited set.
   - While the queue is not empty:
     - Dequeue a node and its accumulated weight.
     - If this node equals `target`, return the accumulated weight.
     - For each unvisited neighbor, enqueue it with the updated weight (current weight multiplied by edge weight).
   - If `target` is never reached, return `-1`.
3. Return the results for all queries.

::tabs-start

```python
class Solution:
    def calcEquation(self, equations: List[List[str]], values: List[float], queries: List[List[str]]) -> List[float]:
        adj = collections.defaultdict(list)  # Map a -> list of [b, a/b]

        for i, eq in enumerate(equations):
            a, b = eq
            adj[a].append((b, values[i]))
            adj[b].append((a, 1 / values[i]))

        def bfs(src, target):
            if src not in adj or target not in adj:
                return -1
            q, visit = deque([(src, 1)]), set()
            visit.add(src)

            while q:
                node, w = q.popleft()
                if node == target:
                    return w
                for nei, weight in adj[node]:
                    if nei not in visit:
                        q.append((nei, w * weight))
                        visit.add(nei)
            return -1

        return [bfs(q[0], q[1]) for q in queries]
```

```java
public class Solution {
    public double[] calcEquation(List<List<String>> equations, double[] values, List<List<String>> queries) {
        Map<String, List<Pair>> adj = new HashMap<>(); // Map a -> list of [b, a/b]

        for (int i = 0; i < equations.size(); i++) {
            String a = equations.get(i).get(0);
            String b = equations.get(i).get(1);
            adj.putIfAbsent(a, new ArrayList<>());
            adj.putIfAbsent(b, new ArrayList<>());
            adj.get(a).add(new Pair(b, values[i]));
            adj.get(b).add(new Pair(a, 1 / values[i]));
        }

        double[] res = new double[queries.size()];
        for (int i = 0; i < queries.size(); i++) {
            String src = queries.get(i).get(0);
            String target = queries.get(i).get(1);
            res[i] = bfs(src, target, adj);
        }

        return res;
    }

    private double bfs(String src, String target, Map<String, List<Pair>> adj) {
        if (!adj.containsKey(src) || !adj.containsKey(target)) {
            return -1.0;
        }

        Queue<Pair> q = new LinkedList<>();
        Set<String> visited = new HashSet<>();
        q.offer(new Pair(src, 1.0));
        visited.add(src);

        while (!q.isEmpty()) {
            Pair current = q.poll();
            String node = current.node;
            double weight = current.weight;

            if (node.equals(target)) {
                return weight;
            }

            for (Pair neighbor : adj.get(node)) {
                if (!visited.contains(neighbor.node)) {
                    visited.add(neighbor.node);
                    q.offer(new Pair(neighbor.node, weight * neighbor.weight));
                }
            }
        }

        return -1.0;
    }

    class Pair {
        String node;
        double weight;

        Pair(String node, double weight) {
            this.node = node;
            this.weight = weight;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[][]} equations
   * @param {number[]} values
   * @param {string[][]} queries
   * @return {number[]}
   */
  calcEquation(equations: string[][], values: number[], queries: string[][]): number[] {
    const adj = new Map<string, [string, number][]>(); // Map a -> list of [b, a/b]

    for (let i = 0; i < equations.length; i++) {
      const [a, b] = equations[i];
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a)!.push([b, values[i]]);
      adj.get(b)!.push([a, 1 / values[i]]);
    }

    const bfs = (src: string, target: string): number => {
      if (!adj.has(src) || !adj.has(target)) return -1;

      const queue = new Queue([[src, 1.0]]);
      const visited = new Set<string>();
      visited.add(src);

      while (!queue.isEmpty()) {
        const [node, weight]: [string, number] = queue.pop();

        if (node === target) return weight;

        for (const [nei, neiWeight] of adj.get(node)!) {
          if (!visited.has(nei)) {
            visited.add(nei);
            queue.push([nei, weight * neiWeight]);
          }
        }
      }

      return -1;
    };

    return queries.map(([src, target]) => bfs(src, target));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(n + m)$

> Where $n$ is the number of unique strings and $m$ is the number of queries.

## 2. Depth First Search

### Intuition

Like BFS, DFS also explores paths through the graph, but it goes deep before backtracking. We recursively explore from the source, multiplying edge weights as we go. The first complete path we find from source to target gives us the answer.

DFS is often simpler to implement recursively. At each step, we check if we have reached the target. If not, we try all unvisited neighbors, and if any recursive call succeeds (returns a non-negative result), we multiply by the current edge weight and return.

### Algorithm

1. Build the same adjacency list as in BFS.
2. For each query `(src, target)`:
   - Initialize an empty visited set shared by all recursive calls for this query.
   - If either variable is not in the graph, return `-1`.
   - If `src == target`, return `1.0` (any variable divided by itself is `1`).
   - Mark `src` as visited and explore all neighbors recursively.
   - For each unvisited neighbor, recursively search for `target`. If found, multiply the result by the edge weight and return.
   - If no path is found, return `-1`.
3. Return the results for all queries.

::tabs-start

```python
class Solution:
    def calcEquation(self, equations: List[List[str]], values: List[float], queries: List[List[str]]) -> List[float]:
        adj = collections.defaultdict(list)  # Map a -> list of [b, a/b]

        for i, eq in enumerate(equations):
            a, b = eq
            adj[a].append((b, values[i]))
            adj[b].append((a, 1 / values[i]))

        def dfs(src, target, visited):
            if src not in adj or target not in adj:
                return -1
            if src == target:
                return 1

            visited.add(src)

            for nei, weight in adj[src]:
                if nei not in visited:
                    result = dfs(nei, target, visited)
                    if result != -1:
                        return weight * result

            return -1

        return [dfs(q[0], q[1], set()) for q in queries]
```

```java
public class Solution {
    public double[] calcEquation(List<List<String>> equations, double[] values, List<List<String>> queries) {
        Map<String, List<Pair>> adj = new HashMap<>(); // Map a -> list of [b, a/b]

        for (int i = 0; i < equations.size(); i++) {
            String a = equations.get(i).get(0);
            String b = equations.get(i).get(1);
            adj.putIfAbsent(a, new ArrayList<>());
            adj.putIfAbsent(b, new ArrayList<>());
            adj.get(a).add(new Pair(b, values[i]));
            adj.get(b).add(new Pair(a, 1 / values[i]));
        }

        double[] res = new double[queries.size()];
        for (int i = 0; i < queries.size(); i++) {
            String src = queries.get(i).get(0);
            String target = queries.get(i).get(1);
            res[i] = dfs(src, target, adj, new HashSet<>());
        }

        return res;
    }

    private double dfs(String src, String target, Map<String, List<Pair>> adj, Set<String> visited) {
        if (!adj.containsKey(src) || !adj.containsKey(target)) {
            return -1.0;
        }
        if (src.equals(target)) {
            return 1.0;
        }

        visited.add(src);

        for (Pair neighbor : adj.get(src)) {
            if (!visited.contains(neighbor.node)) {
                double result = dfs(neighbor.node, target, adj, visited);
                if (result != -1.0) {
                    return neighbor.weight * result;
                }
            }
        }

        return -1.0;
    }

    class Pair {
        String node;
        double weight;

        Pair(String node, double weight) {
            this.node = node;
            this.weight = weight;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[][]} equations
   * @param {number[]} values
   * @param {string[][]} queries
   * @return {number[]}
   */
  calcEquation(equations: string[][], values: number[], queries: string[][]): number[] {
    const adj = new Map<string, [string, number][]>(); // Map a -> list of [b, a/b]

    for (let i = 0; i < equations.length; i++) {
      const [a, b] = equations[i];
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a)!.push([b, values[i]]);
      adj.get(b)!.push([a, 1 / values[i]]);
    }

    const dfs = (src: string, target: string, visited: Set<string>): number => {
      if (!adj.has(src) || !adj.has(target)) return -1;
      if (src === target) return 1;

      visited.add(src);

      for (const [nei, weight] of adj.get(src)!) {
        if (!visited.has(nei)) {
          const result = dfs(nei, target, visited);
          if (result !== -1) {
            return weight * result;
          }
        }
      }

      return -1;
    };

    return queries.map(([src, target]) => dfs(src, target, new Set()));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(e + m * (n + e))$
- Space complexity: $O(n + e + m)$

> Where $n$ is the number of unique strings, $e$ is the number of equations, and $m$ is the number of queries.

## 3. Disjoint Set Union

### Intuition

Union-Find can track connected components, but here we need to track ratios between variables. The key insight is to store each variable's weight relative to its root. When we union two variables `x` and `y` with ratio `x/y = value`, we connect their roots and adjust weights so that the ratio relationship is preserved.

To query `x/y`, we find both roots. If they differ, no path exists. If they match, the answer is `weight[x] / weight[y]`, since both weights are relative to the same root.

### Algorithm

1. Initialize `parent` and `weight` maps. Each variable starts as its own parent with weight `1.0`.
2. The `find` operation uses path compression: while finding the root, update the weight to be relative to the root by multiplying along the path.
3. The `union` operation connects two variables: find both roots, and if different, set one root's parent to the other and adjust the weight to maintain the given ratio.
4. Process all equations by calling `union` for each pair.
5. For each query `(x, y)`:
   - If either variable is unknown or they have different roots, return `-1`.
   - Otherwise, return `weight[x] / weight[y]`.

::tabs-start

```python
class UnionFind:
    def __init__(self):
        self.parent = {}
        self.weight = {}

    def add(self, x):
        if x not in self.parent:
            self.parent[x] = x
            self.weight[x] = 1.0

    def find(self, x):
        if x != self.parent[x]:
            orig_parent = self.parent[x]
            self.parent[x] = self.find(self.parent[x])
            self.weight[x] *= self.weight[orig_parent]
        return self.parent[x]

    def union(self, x, y, value):
        self.add(x)
        self.add(y)
        root_x = self.find(x)
        root_y = self.find(y)

        if root_x != root_y:
            self.parent[root_x] = root_y
            self.weight[root_x] = value * self.weight[y] / self.weight[x]

    def get_ratio(self, x, y):
        if x not in self.parent or y not in self.parent or self.find(x) != self.find(y):
            return -1.0
        return self.weight[x] / self.weight[y]

class Solution:
    def calcEquation(self, equations: List[List[str]], values: List[float], queries: List[List[str]]) -> List[float]:
        uf = UnionFind()

        for (a, b), value in zip(equations, values):
            uf.union(a, b, value)

        return [uf.get_ratio(a, b) for a, b in queries]
```

```java
class UnionFind {
    private final Map<String, String> parent;
    private final Map<String, Double> weight;

    public UnionFind() {
        parent = new HashMap<>();
        weight = new HashMap<>();
    }

    public void add(String x) {
        if (!parent.containsKey(x)) {
            parent.put(x, x);
            weight.put(x, 1.0);
        }
    }

    public String find(String x) {
        if (!x.equals(parent.get(x))) {
            String origParent = parent.get(x);
            parent.put(x, find(origParent));
            weight.put(x, weight.get(x) * weight.get(origParent));
        }
        return parent.get(x);
    }

    public void union(String x, String y, double value) {
        add(x);
        add(y);
        String rootX = find(x);
        String rootY = find(y);

        if (!rootX.equals(rootY)) {
            parent.put(rootX, rootY);
            weight.put(rootX, value * weight.get(y) / weight.get(x));
        }
    }

    public double getRatio(String x, String y) {
        if (!parent.containsKey(x) || !parent.containsKey(y) || !find(x).equals(find(y))) {
            return -1.0;
        }
        return weight.get(x) / weight.get(y);
    }
}

public class Solution {
    public double[] calcEquation(List<List<String>> equations, double[] values, List<List<String>> queries) {
        UnionFind uf = new UnionFind();

        for (int i = 0; i < equations.size(); i++) {
            List<String> equation = equations.get(i);
            String a = equation.get(0);
            String b = equation.get(1);
            uf.union(a, b, values[i]);
        }

        double[] result = new double[queries.size()];
        for (int i = 0; i < queries.size(); i++) {
            List<String> query = queries.get(i);
            String a = query.get(0);
            String b = query.get(1);
            result[i] = uf.getRatio(a, b);
        }

        return result;
    }
}
```

```typescript
class UnionFind {
  private parent: Map<string, string>;
  private weight: Map<string, number>;

  constructor() {
    this.parent = new Map();
    this.weight = new Map();
  }

  /**
   * @param {string} x
   * @return {void}
   */
  add(x: string): void {
    if (!this.parent.has(x)) {
      this.parent.set(x, x);
      this.weight.set(x, 1.0);
    }
  }

  /**
   * @param {string} x
   * @return {string}
   */
  find(x: string): string {
    if (x !== this.parent.get(x)) {
      const origParent = this.parent.get(x)!;
      this.parent.set(x, this.find(origParent));
      this.weight.set(x, this.weight.get(x)! * this.weight.get(origParent)!);
    }
    return this.parent.get(x)!;
  }

  /**
   * @param {string} x
   * @param {string} y
   * @param {number} value
   * @return {number}
   */
  union(x: string, y: string, value: number): void {
    this.add(x);
    this.add(y);
    const rootX = this.find(x);
    const rootY = this.find(y);

    if (rootX !== rootY) {
      this.parent.set(rootX, rootY);
      this.weight.set(rootX, (value * this.weight.get(y)!) / this.weight.get(x)!);
    }
  }

  /**
   * @param {string} x
   * @param {string} y
   * @return {number}
   */
  getRatio(x: string, y: string): number {
    if (!this.parent.has(x) || !this.parent.has(y) || this.find(x) !== this.find(y)) {
      return -1.0;
    }
    return this.weight.get(x)! / this.weight.get(y)!;
  }
}

class Solution {
  /**
   * @param {string[][]} equations
   * @param {number[]} values
   * @param {string[][]} queries
   * @return {number[]}
   */
  calcEquation(equations: string[][], values: number[], queries: string[][]): number[] {
    const uf = new UnionFind();

    for (let i = 0; i < equations.length; i++) {
      const [a, b] = equations[i];
      uf.union(a, b, values[i]);
    }

    return queries.map(([a, b]) => uf.getRatio(a, b));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((m + n)\log n)$
- Space complexity: $O(n + m)$

> Where $n$ is the number of unique strings and $m$ is the number of queries.

## 4. Floyd Warshall

### Intuition

Floyd-Warshall computes shortest paths between all pairs of nodes. Here, instead of distances, we compute the product of ratios. If we know `a/b` and `b/c`, then `a/c = (a/b) * (b/c)`. We precompute all such transitive ratios.

This approach trades query time for preprocessing time. After running Floyd-Warshall, each query becomes a simple lookup.

### Algorithm

1. Build a graph where `graph[a][b] = value` for equation `a/b = value`, and `graph[b][a] = 1/value`.
2. Run Floyd-Warshall: for each intermediate node `k`, and for each pair of nodes `(i, j)` connected through `k`, compute `graph[i][j] = graph[i][k] * graph[k][j]` if this path does not already exist.
3. For each query `(a, b)`:
   - If `a` is in the graph and `b` is reachable from `a`, return `graph[a][b]`.
   - Otherwise, return `-1`.

::tabs-start

```python
class Solution:
    def calcEquation(self, equations, values, queries):
        graph = collections.defaultdict(dict)

        for (a, b), value in zip(equations, values):
            graph[a][b] = value
            graph[b][a] = 1.0 / value

        for k in graph:
            for i in graph[k]:
                for j in graph[k]:
                    if j not in graph[i]:
                        graph[i][j] = graph[i][k] * graph[k][j]

        result = []
        for a, b in queries:
            if a in graph and b in graph[a]:
                result.append(graph[a][b])
            else:
                result.append(-1.0)
        return result
```

```java
public class Solution {
    public double[] calcEquation(List<List<String>> equations, double[] values, List<List<String>> queries) {
        Map<String, Map<String, Double>> graph = new HashMap<>();

        for (int i = 0; i < equations.size(); i++) {
            String a = equations.get(i).get(0);
            String b = equations.get(i).get(1);
            double value = values[i];
            graph.computeIfAbsent(a, k -> new HashMap<>()).put(b, value);
            graph.computeIfAbsent(b, k -> new HashMap<>()).put(a, 1.0 / value);
        }

        for (String k : graph.keySet()) {
            for (String i : graph.get(k).keySet()) {
                for (String j : graph.get(k).keySet()) {
                    graph.computeIfAbsent(i, x -> new HashMap<>()).putIfAbsent(j, graph.get(i).get(k) * graph.get(k).get(j));
                }
            }
        }

        double[] result = new double[queries.size()];
        for (int i = 0; i < queries.size(); i++) {
            String a = queries.get(i).get(0);
            String b = queries.get(i).get(1);
            if (graph.containsKey(a) && graph.get(a).containsKey(b)) {
                result[i] = graph.get(a).get(b);
            } else {
                result[i] = -1.0;
            }
        }

        return result;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[][]} equations
   * @param {number[]} values
   * @param {string[][]} queries
   * @return {number[]}
   */
  calcEquation(equations: string[][], values: number[], queries: string[][]): number[] {
    const graph = new Map<string, Map<string, number>>();

    for (let i = 0; i < equations.length; i++) {
      const [a, b] = equations[i];
      const value = values[i];
      if (!graph.has(a)) graph.set(a, new Map());
      if (!graph.has(b)) graph.set(b, new Map());
      graph.get(a)!.set(b, value);
      graph.get(b)!.set(a, 1 / value);
    }

    for (const k of graph.keys()) {
      for (const i of graph.get(k)!.keys()) {
        for (const j of graph.get(k)!.keys()) {
          if (!graph.get(i)!.has(j)) {
            graph.get(i)!.set(j, graph.get(i)!.get(k)! * graph.get(k)!.get(j)!);
          }
        }
      }
    }

    return queries.map(([a, b]) => {
      if (graph.has(a) && graph.get(a)!.has(b)) {
        return graph.get(a)!.get(b)!;
      } else {
        return -1.0;
      }
    });
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n ^ 3)$
- Space complexity: $O(n ^ 2 + m)$

> Where $n$ is the number of unique strings and $m$ is the number of queries.

## Common Pitfalls

### Forgetting to Add Reciprocal Edges

When building the graph, each equation `a / b = value` must create two edges: `a -> b` with weight `value` AND `b -> a` with weight `1/value`. Forgetting the reciprocal edge means you can only traverse the relationship in one direction, causing valid queries to return `-1` when the path exists in reverse.

### Not Handling Unknown Variables

A query might contain variables that never appeared in any equation. Before starting BFS/DFS, you must check if both the source and target variables exist in the graph. Attempting to traverse from a non-existent node will cause null pointer errors or infinite loops depending on your implementation.

### Incorrect Weight Multiplication Order in Union-Find

In the weighted Union-Find approach, the weight calculation during union is subtle: when connecting `rootX` to `rootY`, the new weight for `rootX` must be `value * weight[y] / weight[x]`. Getting this formula wrong (such as dividing instead of multiplying, or using the wrong variables) will produce incorrect ratios for subsequent queries.
