## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation (Adjacency List)** - Building and traversing weighted directed graphs
- **Depth First Search (DFS)** - Recursive graph traversal with path tracking
- **Shortest Path Algorithms** - Understanding Dijkstra's, Bellman-Ford, and Floyd-Warshall concepts
- **Priority Queue / Min-Heap** - Efficiently extracting minimum elements for Dijkstra's algorithm
- **Hash Maps** - Storing distances and graph edges for quick lookups

## 1. Depth First Search

### Intuition

We want to know **how long it takes for a signal to reach all nodes** starting from node `k`.

Using **DFS**, we try all possible paths from `k` and keep track of the **minimum time** needed to reach each node.

- If we reach a node with a **better (smaller) time**, we update it.
- If the current path is already worse than a known path, we stop exploring it (pruning).

After exploring all reachable paths:

- The answer is the **maximum time** among all nodes (last node to receive the signal).
- If any node is unreachable, return `-1`.

### Algorithm

1. Build a graph from `times` where each edge has a weight.
2. Initialize a distance array with `∞` for all nodes.
3. Start `dfs` from node `k` with time `0`.
4. During `dfs`:
   - If current time ≥ known shortest time, stop.
   - Otherwise, update the shortest time and continue `dfs` to neighbors.
5. After `dfs`:
   - Take the maximum distance.
   - If any distance is `∞`, return `-1`, else return the maximum.

::tabs-start

```python
class Solution:
    def networkDelayTime(self, times: List[List[int]], n: int, k: int) -> int:
        adj = defaultdict(list)
        for u, v, w in times:
            adj[u].append((v, w))

        dist = {node: float("inf") for node in range(1, n + 1)}

        def dfs(node, time):
            if time >= dist[node]:
                return

            dist[node] = time
            for nei, w in adj[node]:
                dfs(nei, time + w)

        dfs(k, 0)
        res = max(dist.values())
        return res if res < float('inf') else -1
```

```java
public class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        Map<Integer, List<int[]>> adj = new HashMap<>();
        for (int[] time : times) {
            adj.computeIfAbsent(time[0],
            x -> new ArrayList<>()).add(new int[]{time[1], time[2]});
        }

        Map<Integer, Integer> dist = new HashMap<>();
        for (int i = 1; i <= n; i++) dist.put(i, Integer.MAX_VALUE);

        dfs(k, 0, adj, dist);
        int res = Collections.max(dist.values());
        return res == Integer.MAX_VALUE ? -1 : res;
    }

    private void dfs(int node, int time,
                     Map<Integer, List<int[]>> adj,
                     Map<Integer, Integer> dist) {
        if (time >= dist.get(node)) return;
        dist.put(node, time);
        if (!adj.containsKey(node)) return;
        for (int[] edge : adj.get(node)) {
            dfs(edge[0], time + edge[1], adj, dist);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} times
   * @param {number} n
   * @param {number} k
   * @return {number}
   */
  networkDelayTime(times: number[][], n: number, k: number): number {
    const adj: { [key: number]: number[][] } = {};
    for (const [u, v, w] of times) {
      if (!adj[u]) adj[u] = [];
      adj[u].push([v, w]);
    }

    const dist: number[] = Array(n + 1).fill(Infinity);
    const dfs = (node: number, time: number): void => {
      if (time >= dist[node]) return;
      dist[node] = time;
      if (!adj[node]) return;
      for (const [nei, w] of adj[node]) {
        dfs(nei, time + w);
      }
    };

    dfs(k, 0);
    const res = Math.max(...dist.slice(1));
    return res === Infinity ? -1 : res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V * E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 2. Floyd Warshall Algorithm

### Intuition

We want the **shortest time between every pair of nodes** so that we can easily know how long it takes for the signal to reach all nodes starting from `k`.

**Floyd–Warshall** is an _all-pairs shortest path_ algorithm:

- It repeatedly tries to improve the shortest path between every `(i, j)` by allowing an intermediate node `mid`.
- After processing all intermediates, `dist[i][j]` stores the shortest time from `i` to `j`.

Once all shortest paths are known:

- Look at the row corresponding to the starting node `k`.
- The **maximum value in that row** is the time when the last node receives the signal.
- If any node is unreachable (distance = ∞), return `-1`.

### Algorithm

1. Create a `dist` matrix initialized with `∞`.
2. Set `dist[u][v] = w` for every directed edge `(u → v)` with weight `w`.
3. Set `dist[i][i] = 0` for all nodes.
4. For each node `mid`:
   - For every pair `(i, j)`, update
     `dist[i][j] = min(dist[i][j], dist[i][mid] + dist[mid][j])`
5. Take the maximum distance from node `k` to all nodes.
6. If the maximum is `∞`, return `-1`; otherwise return it.

::tabs-start

```python
class Solution:
    def networkDelayTime(self, times: List[List[int]], n: int, k: int) -> int:
        inf = float('inf')
        dist = [[inf] * n for _ in range(n)]

        for u, v, w in times:
            dist[u-1][v-1] = w
        for i in range(n):
            dist[i][i] = 0

        for mid in range(n):
            for i in range(n):
                for j in range(n):
                    dist[i][j] = min(dist[i][j], dist[i][mid] + dist[mid][j])

        res = max(dist[k-1])
        return res if res < inf else -1
```

```java
public class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        int inf = Integer.MAX_VALUE / 2;
        int[][] dist = new int[n][n];

        for (int i = 0; i < n; i++) {
            Arrays.fill(dist[i], inf);
            dist[i][i] = 0;
        }

        for (int[] time : times) {
            int u = time[0] - 1, v = time[1] - 1, w = time[2];
            dist[u][v] = w;
        }

        for (int mid = 0; mid < n; mid++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    dist[i][j] = Math.min(dist[i][j],
                                          dist[i][mid] + dist[mid][j]);

        int res = Arrays.stream(dist[k-1]).max().getAsInt();
        return res == inf ? -1 : res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} times
   * @param {number} n
   * @param {number} k
   * @return {number}
   */
  networkDelayTime(times: number[][], n: number, k: number): number {
    const inf = Infinity;
    const dist: number[][] = Array.from({ length: n }, () => Array(n).fill(inf));

    for (let i = 0; i < n; i++) {
      dist[i][i] = 0;
    }

    for (const [u, v, w] of times) {
      dist[u - 1][v - 1] = w;
    }

    for (let mid = 0; mid < n; mid++)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) dist[i][j] = Math.min(dist[i][j], dist[i][mid] + dist[mid][j]);

    const res = Math.max(...dist[k - 1]);
    return res === inf ? -1 : res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V ^ 3)$
- Space complexity: $O(V ^ 2)$

> Where $V$ is the number of vertices.

## 3. Bellman Ford Algorithm

### Intuition

We want the **shortest time for a signal to reach every node** starting from node `k`.

**Bellman–Ford** works by:

- Relaxing (updating) all edges repeatedly.
- Each relaxation tries to improve the shortest distance to a node using one more edge.
- After `n - 1` rounds, all shortest paths are guaranteed to be found (because the longest simple path has at most `n - 1` edges).

Once distances are finalized:

- The **maximum distance** tells us when the last node receives the signal.
- If any node is still unreachable (`∞`), return `-1`.

### Algorithm

1. Initialize a distance array `dist` of size `n` with `∞`.
2. Set `dist[k - 1] = 0` (source node).
3. Repeat `n - 1` times:
   - For every edge `(u → v, w)`:
     - If `dist[u] + w < dist[v]`, update `dist[v]`.
4. Find the maximum value in `dist`.
5. If the maximum is `∞`, return `-1`; otherwise return it.

::tabs-start

```python
class Solution:
    def networkDelayTime(self, times: List[List[int]], n: int, k: int) -> int:
        dist = [float('inf')] * n
        dist[k - 1] = 0
        for _ in range(n - 1):
            for u, v, w in times:
                if dist[u - 1] + w < dist[v - 1]:
                    dist[v - 1] = dist[u - 1] + w
        max_dist = max(dist)
        return max_dist if max_dist < float('inf') else -1
```

```java
public class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[k - 1] = 0;

        for (int i = 0; i < n - 1; i++) {
            for (int[] time : times) {
                int u = time[0] - 1, v = time[1] - 1, w = time[2];
                if (dist[u] != Integer.MAX_VALUE && dist[u] + w < dist[v]) {
                    dist[v] = dist[u] + w;
                }
            }
        }

        int maxDist = Arrays.stream(dist).max().getAsInt();
        return maxDist == Integer.MAX_VALUE ? -1 : maxDist;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} times
   * @param {number} n
   * @param {number} k
   * @return {number}
   */
  networkDelayTime(times: number[][], n: number, k: number): number {
    let dist: number[] = new Array(n).fill(Infinity);
    dist[k - 1] = 0;

    for (let i = 0; i < n - 1; i++) {
      for (const [u, v, w] of times) {
        if (dist[u - 1] + w < dist[v - 1]) {
          dist[v - 1] = dist[u - 1] + w;
        }
      }
    }

    const maxDist = Math.max(...dist);
    return maxDist === Infinity ? -1 : maxDist;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V * E)$
- Space complexity: $O(V)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 4. Shortest Path Faster Algorithm

### Intuition

**SPFA (Shortest Path Faster Algorithm)** is an optimized version of Bellman–Ford.

Instead of relaxing **all edges every time**, we:

- Only re-process nodes whose distance was **actually improved**
- Use a **queue** to propagate distance updates efficiently

Whenever a node’s shortest time decreases, its neighbors might also get a shorter path — so we push that node into the queue.

This avoids unnecessary work and is usually much faster in practice.

### Algorithm

1. Build an adjacency list from `times`.
2. Initialize `dist` for all nodes as `∞`.
3. Set `dist[k] = 0` and push `(k, 0)` into a queue.
4. While the queue is not empty:
   - Pop `(node, time)`
   - If `time > dist[node]`, skip it (outdated path)
   - For each neighbor:
     - If `time + weight < dist[neighbor]`:
       - Update `dist[neighbor]`
       - Push `(neighbor, newTime)` into the queue
5. Take the maximum value in `dist`.
6. If any node is unreachable (`∞`), return `-1`; otherwise return the max time.

::tabs-start

```python
class Solution:
    def networkDelayTime(self, times, n, k):
        adj = defaultdict(list)
        for u, v, w in times:
            adj[u].append((v, w))

        dist = {node: float("inf") for node in range(1, n + 1)}
        q = deque([(k, 0)])
        dist[k] = 0

        while q:
            node, time = q.popleft()
            if dist[node] < time:
                continue
            for nei, w in adj[node]:
                if time + w < dist[nei]:
                    dist[nei] = time + w
                    q.append((nei, time + w))

        res = max(dist.values())
        return res if res < float('inf') else -1
```

```java
public class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        Map<Integer, List<int[]>> adj = new HashMap<>();
        for (int i = 1; i <= n; i++) adj.put(i, new ArrayList<>());
        for (int[] time : times) {
            adj.get(time[0]).add(new int[] {time[1], time[2]});
        }
        Map<Integer, Integer> dist = new HashMap<>();
        for (int i = 1; i <= n; i++) dist.put(i, Integer.MAX_VALUE);
        dist.put(k, 0);

        Queue<int[]> q = new LinkedList<>();
        q.offer(new int[] {k, 0});

        while (!q.isEmpty()) {
            int[] curr = q.poll();
            int node = curr[0], time = curr[1];
            if (dist.get(node) < time) {
                continue;
            }
            for (int[] nei : adj.get(node)) {
                int nextNode = nei[0], weight = nei[1];
                if (time + weight < dist.get(nextNode)) {
                    dist.put(nextNode, time + weight);
                    q.offer(new int[] {nextNode, time + weight});
                }
            }
        }

        int res = Collections.max(dist.values());
        return res == Integer.MAX_VALUE ? -1 : res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} times
   * @param {number} n
   * @param {number} k
   * @return {number}
   */
  networkDelayTime(times: number[][], n: number, k: number): number {
    const adj: { [key: number]: number[][] } = {};
    for (let i = 1; i <= n; i++) adj[i] = [];
    for (const [u, v, w] of times) {
      adj[u].push([v, w]);
    }

    const dist: { [key: number]: number } = {};
    for (let i = 1; i <= n; i++) dist[i] = Infinity;
    dist[k] = 0;

    const q = new Queue([[k, 0]]);

    while (!q.isEmpty()) {
      const [node, time]: number[] = q.pop();
      if (dist[node] < time) continue;
      for (const [nei, w] of adj[node]) {
        if (time + w < dist[nei]) {
          dist[nei] = time + w;
          q.push([nei, time + w]);
        }
      }
    }

    let res = Math.max(...Object.values(dist));
    return res === Infinity ? -1 : res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$ in average case, $O(V * E)$ in worst case.
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 5. Dijkstra's Algorithm

### Intuition

**Dijkstra's Algorithm** finds the shortest time from the source node `k` to all other nodes when all edge weights are **non-negative**.

The key idea:

- Always expand the node that currently has the **smallest known time**
- Once a node is picked from the min-heap, its shortest time is **final**
- Use a **min-heap (priority queue)** to always process the closest node next

By doing this, we gradually spread the signal in increasing order of time.

### Algorithm

1. Build an adjacency list from `times`.
2. Use a min-heap initialized with `(0, k)` (time, node).
3. Maintain a `visited` set to avoid reprocessing nodes.
4. While the heap is not empty:
   - Pop the node with the smallest time.
   - If already `visited`, skip.
   - Mark it `visited` and update the current time.
   - Push all unvisited neighbors with updated times into the heap.
5. If all `n` nodes are `visited`, return the maximum time used.
6. Otherwise, return `-1` (some nodes are unreachable).

::tabs-start

```python
class Solution:
    def networkDelayTime(self, times: List[List[int]], n: int, k: int) -> int:
        edges = collections.defaultdict(list)
        for u, v, w in times:
            edges[u].append((v, w))

        minHeap = [(0, k)]
        visit = set()
        t = 0
        while minHeap:
            w1, n1 = heapq.heappop(minHeap)
            if n1 in visit:
                continue
            visit.add(n1)
            t = w1

            for n2, w2 in edges[n1]:
                if n2 not in visit:
                    heapq.heappush(minHeap, (w1 + w2, n2))
        return t if len(visit) == n else -1
```

```java
public class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        Map<Integer, List<int[]>> edges = new HashMap<>();
        for (int[] time : times) {
            edges.computeIfAbsent(time[0],
            key -> new ArrayList<>()).add(new int[]{time[1], time[2]});
        }

        PriorityQueue<int[]> minHeap = new PriorityQueue<>(
                                       Comparator.comparingInt(a -> a[0]));
        minHeap.offer(new int[]{0, k});

        Set<Integer> visited = new HashSet<>();
        int t = 0;
        while (!minHeap.isEmpty()) {
            int[] curr = minHeap.poll();
            int w1 = curr[0], n1 = curr[1];
            if (visited.contains(n1)) {
                continue;
            }
            visited.add(n1);
            t = w1;

            if (edges.containsKey(n1)) {
                for (int[] next : edges.get(n1)) {
                    int n2 = next[0], w2 = next[1];
                    if (!visited.contains(n2)) {
                        minHeap.offer(new int[]{w1 + w2, n2});
                    }
                }
            }
        }

        return visited.size() == n ? t : -1;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} times
   * @param {number} n
   * @param {number} k
   * @return {number}
   */
  networkDelayTime(times: number[][], n: number, k: number): number {
    const edges = new Map<number, number[][]>();
    for (let i = 1; i <= n; i++) {
      edges.set(i, []);
    }
    for (const [u, v, w] of times) {
      edges.get(u)!.push([v, w]);
    }

    const minHeap = new MinPriorityQueue((entry: number[]) => entry[0]);
    minHeap.enqueue([0, k]);

    const visit = new Set<number>();
    let t = 0;

    while (!minHeap.isEmpty()) {
      const [w1, n1]: number[] = minHeap.dequeue();
      if (visit.has(n1)) continue;
      visit.add(n1);
      t = w1;

      for (const [n2, w2] of edges.get(n1)!) {
        if (!visit.has(n2)) {
          minHeap.enqueue([w1 + w2, n2]);
        }
      }
    }

    return visit.size === n ? t : -1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(E \log V)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## Common Pitfalls

### Returning Max Instead of Checking Unreachable Nodes

The answer is the maximum time to reach any node, but only if all nodes are reachable. Some solutions return the maximum distance without first checking if any node remains at infinity. This returns an incorrect large value instead of -1 when nodes are unreachable.

### Using 1-Based vs 0-Based Indexing

Nodes are numbered from 1 to n, not 0 to n-1. Mixing up indexing when building the adjacency list or distance array causes out-of-bounds errors or skipped nodes. Consistently use either 1-based arrays of size n+1 or subtract 1 from all node numbers.

### Revisiting Nodes Without Proper Checks

In Dijkstra's algorithm, once a node is finalized (popped from the min-heap), its shortest distance is determined. Processing the same node again wastes time and can cause issues in some implementations. Always skip nodes that have already been visited or whose current distance exceeds the known shortest.
