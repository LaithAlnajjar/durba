## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Understanding adjacency lists and how directed graphs are stored
- **Depth-First Search (DFS)** - Traversing graphs and detecting cycles using visited states
- **Memoization** - Caching results to avoid redundant computation during graph traversal
- **Topological Sort** - Understanding Kahn's algorithm and processing nodes by in-degree/out-degree

## 1. Depth First Search

### Intuition

A node is safe if every path starting from it eventually leads to a terminal node (a node with no outgoing edges). Conversely, a node is unsafe if it can reach a cycle. We can use DFS with memoization to determine safety: initially mark a node as unsafe when we start exploring it (to detect cycles), then mark it safe only if all its neighbors are safe. If we revisit a node marked unsafe during exploration, we have found a cycle.

### Algorithm

1. Create a hash map `safe` to track each node's safety status.
2. For each node, run DFS:
   - If the node's status is already known, return it.
   - Mark the node as `false` (unsafe) initially to detect cycles.
   - Recursively check all neighbors. If any neighbor is unsafe, return `false`.
   - If all neighbors are safe, mark the current node as `true` (safe).
3. Collect all nodes where `dfs(node)` returns `true` and return them in order.

::tabs-start

```python
class Solution:
    def eventualSafeNodes(self, graph: List[List[int]]) -> List[int]:
        n = len(graph)
        safe = {}

        def dfs(node):
            if node in safe:
                return safe[node]
            safe[node] = False
            for nei in graph[node]:
                if not dfs(nei):
                    return safe[node]
            safe[node] = True
            return safe[node]

        res = []
        for node in range(n):
            if dfs(node):
                res.append(node)
        return res
```

```java
public class Solution {
    private Boolean[] safe;

    public int[] eventualSafeNodes(int[][] graph) {
        int n = graph.length;
        safe = new Boolean[n];
        List<Integer> res = new ArrayList<>();
        for (int node = 0; node < n; node++) {
            if (dfs(graph, node)) {
                res.add(node);
            }
        }
        return res.stream().mapToInt(Integer::intValue).toArray();
    }

    private boolean dfs(int[][] graph, int node) {
        if (safe[node] != null) {
            return safe[node];
        }

        safe[node] = false;
        for (int nei : graph[node]) {
            if (!dfs(graph, nei)) {
                return false;
            }
        }
        safe[node] = true;
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} graph
   * @return {number[]}
   */
  eventualSafeNodes(graph: number[][]): number[] {
    const n = graph.length;
    const safe: (boolean | undefined)[] = Array(n).fill(undefined);
    const res: number[] = [];

    const dfs = (node: number): boolean => {
      if (safe[node] !== undefined) {
        return safe[node]!;
      }
      safe[node] = false;
      for (let nei of graph[node]) {
        if (!dfs(nei)) {
          return false;
        }
      }
      safe[node] = true;
      return true;
    };

    for (let node = 0; node < n; node++) {
      if (dfs(node)) {
        res.push(node);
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

> Where $V$ is the number of vertices and $E$ is the number of edges in the given graph.

## 2. Topological Sort (Kahn's Algorithm)

### Intuition

Think of safe nodes as those that can reach terminal nodes. If we reverse the edge directions, safe nodes are those reachable from terminal nodes. Using Kahn's algorithm on this reversed perspective: terminal nodes have zero out-degree in the original graph. We start from these terminal nodes and work backward, removing edges. Any node whose out-degree reaches zero is safe because all its paths lead to already-confirmed safe nodes.

### Algorithm

1. Build a reverse adjacency list (`parents`) and track the out-degree of each node.
2. Add all terminal nodes (out-degree = `0`) to a queue.
3. Process nodes from the queue:
   - For each parent of the current node, decrement its out-degree.
   - If a parent's out-degree becomes `0`, add it to the queue.
4. After processing, all nodes with out-degree `0` are safe.
5. Return the safe nodes in sorted order.

::tabs-start

```python
class Solution:
    def eventualSafeNodes(self, graph: List[List[int]]) -> List[int]:
        n = len(graph)
        outdegree = [0] * n
        parents = [[] for _ in range(n)]
        queue = deque()

        for node in range(n):
            outdegree[node] = len(graph[node])
            if outdegree[node] == 0:
                queue.append(node)
            for nei in graph[node]:
                parents[nei].append(node)

        while queue:
            node = queue.popleft()
            for parent in parents[node]:
                outdegree[parent] -= 1
                if outdegree[parent] == 0:
                    queue.append(parent)

        res = []
        for node in range(n):
            if outdegree[node] <= 0:
                res.append(node)
        return res
```

```java
public class Solution {
    public int[] eventualSafeNodes(int[][] graph) {
        int n = graph.length;
        int[] outdegree = new int[n];
        List<Integer>[] parents = new ArrayList[n];
        Queue<Integer> queue = new LinkedList<>();

        for (int i = 0; i < n; i++) {
            parents[i] = new ArrayList<>();
        }

        for (int node = 0; node < n; node++) {
            outdegree[node] = graph[node].length;
            if (outdegree[node] == 0) {
                queue.add(node);
            }
            for (int nei : graph[node]) {
                parents[nei].add(node);
            }
        }

        while (!queue.isEmpty()) {
            int node = queue.poll();
            for (int parent : parents[node]) {
                outdegree[parent]--;
                if (outdegree[parent] == 0) {
                    queue.add(parent);
                }
            }
        }

        List<Integer> res = new ArrayList<>();
        for (int node = 0; node < n; node++) {
            if (outdegree[node] <= 0) {
                res.add(node);
            }
        }
        return res.stream().mapToInt(Integer::intValue).toArray();
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} graph
   * @return {number[]}
   */
  eventualSafeNodes(graph: number[][]): number[] {
    const n = graph.length;
    const outdegree: number[] = Array(n).fill(0);
    const parents: number[][] = Array.from({ length: n }, () => []);
    const queue = new Queue();

    for (let node = 0; node < n; node++) {
      outdegree[node] = graph[node].length;
      if (outdegree[node] === 0) {
        queue.push(node);
      }
      for (let nei of graph[node]) {
        parents[nei].push(node);
      }
    }

    while (!queue.isEmpty()) {
      const node: number = queue.pop();
      for (let parent of parents[node]) {
        outdegree[parent]--;
        if (outdegree[parent] === 0) {
          queue.push(parent);
        }
      }
    }

    const res: number[] = [];
    for (let node = 0; node < n; node++) {
      if (outdegree[node] <= 0) {
        res.push(node);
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

> Where $V$ is the number of vertices and $E$ is the number of edges in the given graph.

## Common Pitfalls

### Confusing Visited with Safe Status

A node being visited during DFS does not mean it is safe. You need separate tracking for "currently being explored" (to detect cycles) and "confirmed safe" (all paths lead to terminal nodes). Mixing these states causes incorrect cycle detection or premature safety classification.

### Not Returning Results in Sorted Order

The problem requires returning safe nodes in ascending order. If you collect nodes as they are confirmed safe during DFS, the order depends on traversal order, not node indices. Either sort the result at the end or iterate through nodes 0 to n-1 and check each one's safety status.

### Incorrectly Handling Nodes with No Outgoing Edges

Terminal nodes (nodes with no outgoing edges) are always safe by definition. In the topological sort approach, these nodes have out-degree 0 and should be the starting points. In DFS, they should immediately return true without further recursion.
