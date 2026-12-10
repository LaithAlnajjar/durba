## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation (Adjacency List)** - Required to store and traverse the directed graph
- **Depth First Search (DFS)** - One approach uses DFS to identify reachable nodes
- **Indegree Concept** - The optimal solution identifies nodes with zero incoming edges

## 1. Depth First Search

### Intuition

We want to find the smallest set of vertices from which all other vertices are reachable. A vertex must be in this set if no other vertex can reach it, meaning it has no incoming edges.

Using `dfs`, we traverse from each unvisited `node` and mark all reachable nodes. Any `node` that gets reached from another `node` can be removed from our candidate set. The nodes that remain are those with no incoming edges.

### Algorithm

1. Build an adjacency list from the edges.
2. Initialize a set containing all vertices as potential starting points.
3. For each unvisited vertex, run `dfs`:
   - Mark the vertex as visited.
   - For each neighbor, recursively visit it and remove it from the `res` set.
4. Return the remaining vertices in the set.

::tabs-start

```python
class Solution:
    def findSmallestSetOfVertices(self, n: int, edges: List[List[int]]) -> List[int]:
        adj = [[] for _ in range(n)]
        for u, v in edges:
            adj[u].append(v)

        res = set(range(n))
        visited = [False] * n

        def dfs(node):
            visited[node] = True
            for nei in adj[node]:
                if not visited[nei]:
                    dfs(nei)
                res.discard(nei)

        for i in range(n):
            if not visited[i]:
                dfs(i)
        return list(res)
```

```java
public class Solution {
    public List<Integer> findSmallestSetOfVertices(int n, int[][] edges) {
        List<Integer>[] adj = new ArrayList[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();
        for (int[] edge : edges) {
            adj[edge[0]].add(edge[1]);
        }

        Set<Integer> res = new HashSet<>();
        for (int i = 0; i < n; i++) {
            res.add(i);
        }

        boolean[] visited = new boolean[n];
        for (int i = 0; i < n; i++) {
            dfs(i, adj, visited, res);
        }
        return new ArrayList<>(res);
    }

    private void dfs(int node, List<Integer>[] adj, boolean[] visited, Set<Integer> res) {
        visited[node] = true;
        for (int nei : adj[node]) {
            if (!visited[nei]) dfs(nei, adj, visited, res);
            res.remove(nei);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @return {number[]}
   */
  findSmallestSetOfVertices(n: number, edges: number[][]): number[] {
    const adj: number[][] = Array.from({ length: n }, () => []);
    for (const [u, v] of edges) {
      adj[u].push(v);
    }

    const res = new Set<number>(Array.from({ length: n }, (_, i) => i));
    const visited: boolean[] = new Array(n).fill(false);

    const dfs = (node: number): void => {
      visited[node] = true;
      for (const nei of adj[node]) {
        if (!visited[nei]) dfs(nei);
        res.delete(nei);
      }
    };

    for (let i = 0; i < n; i++) {
      if (!visited[i]) dfs(i);
    }

    return Array.from(res);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 2. Iterative DFS

### Intuition

This is the same approach as recursive `dfs` but uses an explicit `stack` to avoid recursion. We process nodes iteratively, marking each visited `node` and removing any `node` that has an incoming edge from our candidate set.

### Algorithm

1. Build an adjacency list from the edges.
2. Initialize a boolean array where all vertices are potential `res`.
3. Use a `stack` for iterative `dfs`:
   - Pop a `node` from the `stack`.
   - Skip if already visited; otherwise mark as visited.
   - For each neighbor, add to `stack` if unvisited and mark as not a `res`.
4. Collect all vertices still marked as `res`.

::tabs-start

```python
class Solution:
    def findSmallestSetOfVertices(self, n: int, edges: List[List[int]]) -> List[int]:
        adj = [[] for _ in range(n)]
        for u, v in edges:
            adj[u].append(v)

        res = [True] * n
        visited = [False] * n
        stack = []

        for i in range(n):
            if not visited[i]:
                stack.append(i)
                while stack:
                    node = stack.pop()
                    if visited[node]:
                        continue
                    visited[node] = True
                    for nei in adj[node]:
                        if not visited[nei]:
                            stack.append(nei)
                        res[nei] = False

        return [i for i in range(n) if res[i]]
```

```java
public class Solution {
    public List<Integer> findSmallestSetOfVertices(int n, int[][] edges) {
        List<Integer>[] adj = new ArrayList[n];
        for (int i = 0; i < n; i++) {
            adj[i] = new ArrayList<>();
        }
        for (int[] edge : edges) {
            adj[edge[0]].add(edge[1]);
        }

        boolean[] res = new boolean[n];
        Arrays.fill(res, true);
        boolean[] visited = new boolean[n];
        Stack<Integer> stack = new Stack<>();

        for (int i = 0; i < n; i++) {
            if (!visited[i]) {
                stack.push(i);
                while (!stack.isEmpty()) {
                    int node = stack.pop();
                    if (visited[node]) continue;
                    visited[node] = true;
                    for (int nei : adj[node]) {
                        if (!visited[nei]) stack.push(nei);
                        res[nei] = false;
                    }
                }
            }
        }

        List<Integer> result = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (res[i]) result.add(i);
        }
        return result;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @return {number[]}
   */
  findSmallestSetOfVertices(n: number, edges: number[][]): number[] {
    const adj: number[][] = Array.from({ length: n }, () => []);
    for (const [u, v] of edges) {
      adj[u].push(v);
    }

    const res: boolean[] = Array(n).fill(true);
    const visited: boolean[] = Array(n).fill(false);
    const stack: number[] = [];

    for (let i = 0; i < n; i++) {
      if (!visited[i]) {
        stack.push(i);
        while (stack.length) {
          const node = stack.pop()!;
          if (visited[node]) continue;
          visited[node] = true;
          for (const nei of adj[node]) {
            if (!visited[nei]) stack.push(nei);
            res[nei] = false;
          }
        }
      }
    }

    return res.map((val, i) => (val ? i : -1)).filter((i) => i !== -1);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 3. Indegree Count

### Intuition

A vertex needs to be in our starting set only if it cannot be reached from any other vertex. This happens exactly when the vertex has no incoming edges. We can track which vertices have incoming edges by building a list of sources for each destination.

### Algorithm

1. Create an array of lists where `incoming[v]` stores all vertices with edges pointing to `v`.
2. Iterate through all edges and populate the `incoming` lists.
3. Collect all vertices where `incoming[v]` is empty.
4. Return these vertices as the `res`.

::tabs-start

```python
class Solution:
    def findSmallestSetOfVertices(self, n: int, edges: List[List[int]]) -> List[int]:
        incoming = collections.defaultdict(list)
        for src, dst in edges:
            incoming[dst].append(src)

        res = []
        for i in range(n):
            if not incoming[i]:
                res.append(i)
        return res
```

```java
public class Solution {
    public List<Integer> findSmallestSetOfVertices(int n, int[][] edges) {
        List<Integer>[] incoming = new ArrayList[n];
        for (int i = 0; i < n; i++) {
            incoming[i] = new ArrayList<>();
        }
        for (int[] edge : edges) {
            incoming[edge[1]].add(edge[0]);
        }

        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (incoming[i].isEmpty()) {
                res.add(i);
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
   * @param {number[][]} edges
   * @return {number[]}
   */
  findSmallestSetOfVertices(n: number, edges: number[][]): number[] {
    const incoming: number[][] = Array.from({ length: n }, () => []);

    for (const [src, dst] of edges) {
      incoming[dst].push(src);
    }

    const res: number[] = [];
    for (let i = 0; i < n; i++) {
      if (incoming[i].length === 0) {
        res.push(i);
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 4. Indegree Count (Optimal)

### Intuition

We do not need to store the actual source vertices for each destination. We only care whether a vertex has at least one incoming edge. A simple boolean array is sufficient: mark each destination as having an incoming edge, then return all vertices that were never marked.

### Algorithm

1. Create a boolean array `indegree` of size `n`, initialized to `false`.
2. For each edge `(src, dst)`, set `indegree[dst] = true`.
3. Collect all vertices `i` where `indegree[i]` is `false`.
4. Return these vertices as `res`.

::tabs-start

```python
class Solution:
    def findSmallestSetOfVertices(self, n: int, edges: List[List[int]]) -> List[int]:
        indegree = [False] * n
        for src, dst in edges:
            indegree[dst] = True
        return [i for i in range(n) if not indegree[i]]
```

```java
public class Solution {
    public List<Integer> findSmallestSetOfVertices(int n, int[][] edges) {
        boolean[] indegree = new boolean[n];
        for (int[] edge : edges) {
            indegree[edge[1]] = true;
        }

        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (!indegree[i]) {
                res.add(i);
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
   * @param {number[][]} edges
   * @return {number[]}
   */
  findSmallestSetOfVertices(n: number, edges: number[][]): number[] {
    const indegree: boolean[] = new Array(n).fill(false);
    for (const [src, dst] of edges) {
      indegree[dst] = true;
    }

    let res: number[] = [];
    for (let i = 0; i < n; i++) {
      if (!indegree[i]) res.push(i);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## Common Pitfalls

### Tracking Outgoing Edges Instead of Incoming

The problem asks for nodes that cannot be reached from other nodes, which means nodes with zero incoming edges. Tracking outgoing edges instead will identify nodes that cannot reach others, which is the opposite of what is needed.

### Overcomplicating With Graph Traversal

Since the graph is acyclic and we only need nodes with no incoming edges, a simple pass through the edges is sufficient. Implementing full DFS or BFS adds unnecessary complexity and potential for bugs when a simple indegree check solves the problem optimally.
