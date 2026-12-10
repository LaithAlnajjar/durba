## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Understanding adjacency lists and how to represent directed graphs from edge arrays
- **Breadth-First Search (BFS)** - Computing shortest distances in unweighted graphs using queue-based traversal
- **Depth-First Search (DFS)** - Traversing graph paths iteratively or recursively while tracking visited nodes

## 1. Breadth First Search

### Intuition

We want a node reachable from both `node1` and `node2` that minimizes the maximum of the two distances. First, we compute distances from `node1` to all reachable nodes, then do the same from `node2`. For each node reachable from both, the "cost" is the larger of the two distances. We pick the node with the smallest such cost, breaking ties by choosing the smaller index.

### Algorithm

1. Build an adjacency list from the edges array.
2. Run BFS from `node1` to compute distances to all reachable nodes, storing them in `node1Dist`.
3. Run BFS from `node2` to compute distances, storing them in `node2Dist`.
4. Iterate through all nodes. For each node reachable from both sources:
   - Compute `dist = max(node1Dist[i], node2Dist[i])`.
   - If this is smaller than the best seen so far, update the result.
5. Return the best node index, or `-1` if none exists.

::tabs-start

```python
class Solution:
    def closestMeetingNode(self, edges: list[int], node1: int, node2: int) -> int:
        adj = defaultdict(list)
        for i, nei in enumerate(edges):
            adj[i].append(nei)

        def bfs(src, distMap):
            q = deque([(src, 0)])
            distMap[src] = 0
            while q:
                node, dist = q.popleft()
                for nei in adj[node]:
                    if nei not in distMap:
                        q.append((nei, dist + 1))
                        distMap[nei] = dist + 1

        node1Dist, node2Dist = {}, {}
        bfs(node1, node1Dist)
        bfs(node2, node2Dist)

        res, resDist = -1, float("inf")
        for i in range(len(edges)):
            if i in node1Dist and i in node2Dist:
                dist = max(node1Dist[i], node2Dist[i])
                if dist < resDist:
                    resDist, res = dist, i

        return res
```

```java
public class Solution {
    public int closestMeetingNode(int[] edges, int node1, int node2) {
        int n = edges.length;
        List<Integer>[] adj = new ArrayList[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (edges[i] != -1) adj[i].add(edges[i]);
        }

        int[] node1Dist = bfs(node1, n, adj);
        int[] node2Dist = bfs(node2, n, adj);

        int res = -1, resDist = Integer.MAX_VALUE;
        for (int i = 0; i < n; i++) {
            if (node1Dist[i] != -1 && node2Dist[i] != -1) {
                int dist = Math.max(node1Dist[i], node2Dist[i]);
                if (dist < resDist) {
                    resDist = dist;
                    res = i;
                }
            }
        }
        return res;
    }

    private int[] bfs(int src, int n, List<Integer>[] adj) {
        int[] distMap = new int[n];
        Arrays.fill(distMap, -1);
        Queue<int[]> q = new LinkedList<>();
        q.offer(new int[]{src, 0});
        distMap[src] = 0;

        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int node = cur[0], dist = cur[1];

            for (int nei : adj[node]) {
                if (distMap[nei] == -1) {
                    q.offer(new int[]{nei, dist + 1});
                    distMap[nei] = dist + 1;
                }
            }
        }
        return distMap;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} edges
   * @param {number} node1
   * @param {number} node2
   * @return {number}
   */
  closestMeetingNode(edges: number[], node1: number, node2: number): number {
    const n = edges.length;
    const adj: number[][] = Array.from({ length: n }, () => []);
    for (let i = 0; i < n; i++) {
      if (edges[i] !== -1) adj[i].push(edges[i]);
    }

    const bfs = (src: number): number[] => {
      const distMap: number[] = Array(n).fill(-1);
      const q = new Queue([[src, 0]]);
      distMap[src] = 0;

      while (!q.isEmpty()) {
        const [node, dist]: number[] = q.pop();
        for (const nei of adj[node]) {
          if (distMap[nei] === -1) {
            q.push([nei, dist + 1]);
            distMap[nei] = dist + 1;
          }
        }
      }
      return distMap;
    };

    const node1Dist = bfs(node1);
    const node2Dist = bfs(node2);

    let res = -1,
      resDist = Infinity;
    for (let i = 0; i < n; i++) {
      if (node1Dist[i] !== -1 && node2Dist[i] !== -1) {
        let dist = Math.max(node1Dist[i], node2Dist[i]);
        if (dist < resDist) {
          resDist = dist;
          res = i;
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Breadth First Search (Optimal)

### Intuition

Since each node has at most one outgoing edge, we do not need a full adjacency list. We can traverse directly using the edges array. The BFS logic remains the same, but we simplify by following `edges[node]` directly instead of iterating through neighbors.

### Algorithm

1. Run BFS from `node1`: follow `edges[node]` until we hit `-1` or revisit a node, recording distances in `node1Dist`.
2. Run BFS from `node2` the same way, storing results in `node2Dist`.
3. Scan all nodes. For each one reachable from both sources, track the minimum of `max(node1Dist[i], node2Dist[i])`.
4. Return the node with the smallest maximum distance, or `-1` if unreachable.

::tabs-start

```python
class Solution:
    def closestMeetingNode(self, edges: list[int], node1: int, node2: int) -> int:
        n = len(edges)

        def bfs(src):
            dist = [-1] * n
            q = deque([src])
            dist[src] = 0

            while q:
                node = q.popleft()
                nei = edges[node]
                if nei == -1 or dist[nei] >= 0:
                    continue
                q.append(nei)
                dist[nei] = dist[node] + 1
            return dist

        node1Dist, node2Dist = bfs(node1), bfs(node2)

        res, resDist = -1, float("inf")
        for i in range(n):
            if node1Dist[i] != -1 and node2Dist[i] != -1:
                dist = max(node1Dist[i], node2Dist[i])
                if dist < resDist:
                    resDist, res = dist, i

        return res
```

```java
public class Solution {
    public int closestMeetingNode(int[] edges, int node1, int node2) {
        int n = edges.length;
        int[] node1Dist = bfs(node1, edges, n);
        int[] node2Dist = bfs(node2, edges, n);

        int res = -1, resDist = Integer.MAX_VALUE;
        for (int i = 0; i < n; i++) {
            if (node1Dist[i] != -1 && node2Dist[i] != -1) {
                int dist = Math.max(node1Dist[i], node2Dist[i]);
                if (dist < resDist) {
                    resDist = dist;
                    res = i;
                }
            }
        }

        return res;
    }

    private int[] bfs(int src, int[] edges, int n) {
        int[] dist = new int[n];
        Arrays.fill(dist, -1);
        Queue<Integer> q = new LinkedList<>();
        q.offer(src);
        dist[src] = 0;

        while (!q.isEmpty()) {
            int node = q.poll();
            int nei = edges[node];
            if (nei == -1 || dist[nei] != -1) {
                continue;
            }

            q.offer(nei);
            dist[nei] = dist[node] + 1;
        }
        return dist;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} edges
   * @param {number} node1
   * @param {number} node2
   * @return {number}
   */
  closestMeetingNode(edges: number[], node1: number, node2: number): number {
    const n = edges.length;

    const bfs = (src: number): number[] => {
      const dist: number[] = Array(n).fill(-1);
      const q = new Queue([src]);
      dist[src] = 0;

      while (!q.isEmpty()) {
        const node: number = q.pop();
        const nei = edges[node];
        if (nei === -1 || dist[nei] !== -1) {
          continue;
        }

        q.push(nei);
        dist[nei] = dist[node] + 1;
      }
      return dist;
    };

    const node1Dist = bfs(node1);
    const node2Dist = bfs(node2);

    let res = -1,
      resDist = Infinity;
    for (let i = 0; i < n; i++) {
      if (node1Dist[i] !== -1 && node2Dist[i] !== -1) {
        let dist = Math.max(node1Dist[i], node2Dist[i]);
        if (dist < resDist) {
          resDist = dist;
          res = i;
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Depth First Search

### Intuition

DFS achieves the same goal as BFS here. Starting from each source node, we recursively follow edges and record distances. The graph structure (each node has at most one outgoing edge) means DFS naturally follows the single path from each source without branching.

### Algorithm

1. Initialize distance arrays `node1Dist` and `node2Dist` with `-1` (unreachable).
2. Set `node1Dist[node1] = 0` and `node2Dist[node2] = 0`.
3. Run DFS from `node1`: for each unvisited neighbor, set its distance and recurse.
4. Run DFS from `node2` similarly.
5. Find the node with the minimum value of `max(node1Dist[i], node2Dist[i])` among nodes reachable from both.
6. Return that node, or `-1` if none.

::tabs-start

```python
class Solution:
    def closestMeetingNode(self, edges: List[int], node1: int, node2: int) -> int:
        n = len(edges)

        def dfs(node, dist):
            nei = edges[node]
            if nei != -1 and dist[nei] == -1:
                dist[nei] = dist[node] + 1
                dfs(nei, dist)

        node1Dist = [-1] * n
        node2Dist = [-1] * n
        node1Dist[node1] = node2Dist[node2] = 0

        dfs(node1, node1Dist)
        dfs(node2, node2Dist)

        res, resDist = -1, float("inf")
        for i in range(n):
            if min(node1Dist[i], node2Dist[i]) != -1:
                dist = max(node1Dist[i], node2Dist[i])
                if dist < resDist:
                    resDist, res = dist, i

        return res
```

```java
public class Solution {
    public int closestMeetingNode(int[] edges, int node1, int node2) {
        int n = edges.length;
        int[] node1Dist = new int[n];
        int[] node2Dist = new int[n];
        Arrays.fill(node1Dist, -1);
        Arrays.fill(node2Dist, -1);
        node1Dist[node1] = 0;
        node2Dist[node2] = 0;

        dfs(node1, edges, node1Dist);
        dfs(node2, edges, node2Dist);

        int res = -1, resDist = Integer.MAX_VALUE;
        for (int i = 0; i < n; i++) {
            if (Math.min(node1Dist[i], node2Dist[i]) != -1) {
                int dist = Math.max(node1Dist[i], node2Dist[i]);
                if (dist < resDist) {
                    resDist = dist;
                    res = i;
                }
            }
        }
        return res;
    }

    private void dfs(int node, int[] edges, int[] dist) {
        int nei = edges[node];
        if (nei != -1 && dist[nei] == -1) {
            dist[nei] = dist[node] + 1;
            dfs(nei, edges, dist);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} edges
   * @param {number} node1
   * @param {number} node2
   * @return {number}
   */
  closestMeetingNode(edges: number[], node1: number, node2: number): number {
    const n = edges.length;

    const dfs = (node: number, dist: number[]): void => {
      const nei = edges[node];
      if (nei !== -1 && dist[nei] === -1) {
        dist[nei] = dist[node] + 1;
        dfs(nei, dist);
      }
    };

    const node1Dist: number[] = Array(n).fill(-1);
    const node2Dist: number[] = Array(n).fill(-1);
    node1Dist[node1] = 0;
    node2Dist[node2] = 0;

    dfs(node1, node1Dist);
    dfs(node2, node2Dist);

    let res = -1,
      resDist = Infinity;
    for (let i = 0; i < n; i++) {
      if (Math.min(node1Dist[i], node2Dist[i]) !== -1) {
        const dist = Math.max(node1Dist[i], node2Dist[i]);
        if (dist < resDist) {
          resDist = dist;
          res = i;
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Iterative Depth First Search

### Intuition

Since each node has exactly one outgoing edge, we can replace recursion with a simple while loop. Starting from each source, we follow edges iteratively until we reach `-1` or a visited node. This avoids recursion overhead while computing the same distances.

### Algorithm

1. For each source node, initialize its distance to `0`.
2. Iteratively follow `edges[node]` while the neighbor exists and is unvisited:
   - Set the neighbor's distance to current `distance + 1`.
   - Move to the neighbor.
3. Repeat for both `node1` and `node2`.
4. Find the node minimizing `max(node1Dist[i], node2Dist[i])` among doubly-reachable nodes.
5. Return the result.

::tabs-start

```python
class Solution:
    def closestMeetingNode(self, edges: list[int], node1: int, node2: int) -> int:
        n = len(edges)

        def dfs(node):
            dist = [-1] * n
            dist[node] = 0
            while edges[node] != -1 and dist[edges[node]] == -1:
                nei = edges[node]
                dist[nei] = dist[node] + 1
                node = nei
            return dist

        node1Dist, node2Dist = dfs(node1), dfs(node2)
        res, resDist = -1, float("inf")
        for i in range(n):
            if min(node1Dist[i], node2Dist[i]) != -1:
                dist = max(node1Dist[i], node2Dist[i])
                if dist < resDist:
                    resDist, res = dist, i
        return res
```

```java
public class Solution {
    public int closestMeetingNode(int[] edges, int node1, int node2) {
        int n = edges.length;
        int[] node1Dist = dfs(node1, edges, n);
        int[] node2Dist = dfs(node2, edges, n);

        int res = -1, resDist = Integer.MAX_VALUE;
        for (int i = 0; i < n; i++) {
            if (Math.min(node1Dist[i], node2Dist[i]) != -1) {
                int dist = Math.max(node1Dist[i], node2Dist[i]);
                if (dist < resDist) {
                    resDist = dist;
                    res = i;
                }
            }
        }
        return res;
    }

    private int[] dfs(int node, int[] edges, int n) {
        int[] dist = new int[n];
        Arrays.fill(dist, -1);
        dist[node] = 0;
        while (edges[node] != -1 && dist[edges[node]] == -1) {
            int nei = edges[node];
            dist[nei] = dist[node] + 1;
            node = nei;
        }
        return dist;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} edges
   * @param {number} node1
   * @param {number} node2
   * @return {number}
   */
  closestMeetingNode(edges: number[], node1: number, node2: number): number {
    const n = edges.length;

    const dfs = (node: number): number[] => {
      const dist: number[] = Array(n).fill(-1);
      dist[node] = 0;
      while (edges[node] !== -1 && dist[edges[node]] === -1) {
        const nei = edges[node];
        dist[nei] = dist[node] + 1;
        node = nei;
      }
      return dist;
    };

    const node1Dist = dfs(node1);
    const node2Dist = dfs(node2);

    let res = -1,
      resDist = Infinity;
    for (let i = 0; i < n; i++) {
      if (Math.min(node1Dist[i], node2Dist[i]) !== -1) {
        const dist = Math.max(node1Dist[i], node2Dist[i]);
        if (dist < resDist) {
          resDist = dist;
          res = i;
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Using Sum Instead of Maximum Distance

The problem asks for the node that minimizes the maximum of the two distances, not the sum. Using `node1Dist[i] + node2Dist[i]` instead of `max(node1Dist[i], node2Dist[i])` produces incorrect results.

### Not Handling Cycles Properly

The graph can contain cycles, so distance computation must mark visited nodes to avoid infinite loops. Always check if a node has already been assigned a distance before processing it.

### Forgetting to Return the Smallest Index on Ties

When multiple nodes have the same minimum maximum distance, the problem requires returning the smallest index. Iterating from index 0 and using strict less-than comparison ensures the first valid node is selected.
