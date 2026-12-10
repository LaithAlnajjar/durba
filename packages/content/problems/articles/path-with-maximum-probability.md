## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building adjacency lists to represent weighted undirected graphs
- **Dijkstra's Algorithm** - Finding optimal paths using a priority queue (max-heap for this problem)
- **Priority Queue / Heap** - Efficiently extracting the maximum or minimum element
- **Bellman-Ford Algorithm** - Relaxing edges iteratively to find optimal paths

## 1. Dijkstra's Algorithm - I

### Intuition

This problem asks for the path with maximum probability, which is similar to finding the shortest path but with multiplication instead of addition. Since probabilities are between 0 and 1, multiplying them gives smaller values, so we want to maximize the product. Dijkstra's algorithm works here because we can negate probabilities (or use a max-heap) to always process the most promising path first. Once we reach the destination, we have found the optimal path.

### Algorithm

1. Build an adjacency list where each node maps to its neighbors and the corresponding edge probabilities.
2. Use a max-heap (priority queue) to always process the node with the highest probability first. Start with probability `1.0` at the source node.
3. Avoid redundant work by either marking nodes as visited once processed, or by keeping the best known probability for each node and skipping stale heap entries.
4. For each node popped from the heap, if it is the destination, return the current probability.
5. Otherwise, for each eligible neighbor, compute the new probability by multiplying the current probability with the edge probability, and push it to the heap.
6. If the destination is never reached, return `0`.

::tabs-start

```python
class Solution:
    def maxProbability(self, n: int, edges: List[List[int]], succProb: List[float], start_node: int, end_node: int) -> float:
        adj = collections.defaultdict(list)
        for i in range(len(edges)):
            src, dst = edges[i]
            adj[src].append((dst, succProb[i]))
            adj[dst].append((src, succProb[i]))

        pq = [(-1, start_node)]
        visit = set()

        while pq:
            prob, cur = heapq.heappop(pq)
            visit.add(cur)

            if cur == end_node:
                return -prob

            for nei, edgeProb in adj[cur]:
                if nei not in visit:
                    heapq.heappush(pq, (prob * edgeProb, nei))

        return 0.0
```

```java
public class Solution {
    public double maxProbability(int n, int[][] edges, double[] succProb, int start_node, int end_node) {
        List<Pair>[] adj = new ArrayList[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();

        for (int i = 0; i < edges.length; i++) {
            int src = edges[i][0], dst = edges[i][1];
            adj[src].add(new Pair(dst, succProb[i]));
            adj[dst].add(new Pair(src, succProb[i]));
        }

        double[] maxProb = new double[n];
        maxProb[start_node] = 1.0;
        PriorityQueue<Pair> pq = new PriorityQueue<>((a, b) -> Double.compare(b.prob, a.prob));
        pq.offer(new Pair(start_node, 1.0));

        while (!pq.isEmpty()) {
            Pair top = pq.poll();
            int node = top.node;
            double curr_prob = top.prob;

            if (node == end_node) return curr_prob;
            if (curr_prob < maxProb[node]) continue;

            for (Pair nei : adj[node]) {
                double new_prob = curr_prob * nei.prob;
                if (new_prob > maxProb[nei.node]) {
                    maxProb[nei.node] = new_prob;
                    pq.offer(new Pair(nei.node, new_prob));
                }
            }
        }

        return 0.0;
    }

    static class Pair {
        int node;
        double prob;

        Pair(int node, double prob) {
            this.node = node;
            this.prob = prob;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @param {number[]} succProb
   * @param {number} start_node
   * @param {number} end_node
   * @return {number}
   */
  maxProbability(
    n: number,
    edges: number[][],
    succProb: number[],
    start_node: number,
    end_node: number,
  ): number {
    let adj = new Map<number, number[][]>();
    for (let i = 0; i < n; i++) adj.set(i, []);

    for (let i = 0; i < edges.length; i++) {
      let [src, dst] = edges[i];
      adj.get(src)!.push([dst, succProb[i]]);
      adj.get(dst)!.push([src, succProb[i]]);
    }

    let pq = new MaxPriorityQueue((x: number[]) => x[0]);
    pq.enqueue([1.0, start_node]);
    let visited = new Set<number>();

    while (!pq.isEmpty()) {
      let [prob, cur]: number[] = pq.dequeue();
      visited.add(cur);

      if (cur === end_node) return prob;

      for (let [nei, edgeProb] of adj.get(cur)!) {
        if (!visited.has(nei)) {
          pq.enqueue([prob * edgeProb, nei]);
        }
      }
    }

    return 0.0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((V + E) \log V)$
- Space complexity: $O(V + E)$

> Where $V$ is the number nodes and $E$ is the number of edges.

## 2. Dijkstra's Algorithm - II

### Intuition

This is a refined version of Dijkstra's algorithm that tracks the maximum probability to reach each node. Instead of just using a visited set, we maintain an array storing the best probability found so far for each node. This allows us to skip processing a node if we have already found a better path to it, reducing unnecessary work.

### Algorithm

1. Build an adjacency list mapping each node to its neighbors and edge probabilities.
2. Initialize a `maxProb` array where `maxProb[i]` stores the highest probability to reach node `i`. Set `maxProb[start] = 1.0`.
3. Use a max-heap starting with `(1.0, start_node)`.
4. For each node popped from the heap, if it is the destination, return the probability. If the current probability is worse than the recorded best (`curr_prob < maxProb[node]`), skip it.
5. For each neighbor, compute the new probability. If it improves the best known probability for that neighbor, update the array and push the neighbor to the heap.
6. Return `0` if the destination is unreachable.

::tabs-start

```python
class Solution:
    def maxProbability(self, n: int, edges: List[List[int]], succProb: List[float], start_node: int, end_node: int) -> float:
        adj = [[] for _ in range(n)]
        for i in range(len(edges)):
            src, dst = edges[i]
            adj[src].append((dst, succProb[i]))
            adj[dst].append((src, succProb[i]))

        maxProb = [0] * n
        maxProb[start_node] = 1.0
        pq = [(-1.0, start_node)]

        while pq:
            curr_prob, node = heapq.heappop(pq)
            curr_prob *= -1

            if node == end_node:
                return curr_prob
            if curr_prob < maxProb[node]:
                continue

            for nei, edge_prob in adj[node]:
                new_prob = curr_prob * edge_prob
                if new_prob > maxProb[nei]:
                    maxProb[nei] = new_prob
                    heapq.heappush(pq, (-new_prob, nei))

        return 0.0
```

```java
public class Solution {
    public double maxProbability(int n, int[][] edges, double[] succProb, int start_node, int end_node) {
        List<Pair>[] adj = new ArrayList[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();

        for (int i = 0; i < edges.length; i++) {
            int src = edges[i][0], dst = edges[i][1];
            adj[src].add(new Pair(dst, succProb[i]));
            adj[dst].add(new Pair(src, succProb[i]));
        }

        double[] maxProb = new double[n];
        maxProb[start_node] = 1.0;
        PriorityQueue<Pair> pq = new PriorityQueue<>((a, b) -> Double.compare(b.prob, a.prob));
        pq.offer(new Pair(start_node, 1.0));

        while (!pq.isEmpty()) {
            Pair top = pq.poll();
            int node = top.node;
            double curr_prob = top.prob;

            if (node == end_node) return curr_prob;
            if (curr_prob < maxProb[node]) continue;

            for (Pair nei : adj[node]) {
                double new_prob = curr_prob * nei.prob;
                if (new_prob > maxProb[nei.node]) {
                    maxProb[nei.node] = new_prob;
                    pq.offer(new Pair(nei.node, new_prob));
                }
            }
        }

        return 0.0;
    }

    static class Pair {
        int node;
        double prob;

        Pair(int node, double prob) {
            this.node = node;
            this.prob = prob;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @param {number[]} succProb
   * @param {number} start_node
   * @param {number} end_node
   * @return {number}
   */
  maxProbability(
    n: number,
    edges: number[][],
    succProb: number[],
    start_node: number,
    end_node: number,
  ): number {
    let adj: number[][][] = Array.from({ length: n }, () => []);
    for (let i = 0; i < edges.length; i++) {
      let [src, dst] = edges[i];
      adj[src].push([dst, succProb[i]]);
      adj[dst].push([src, succProb[i]]);
    }

    let maxProb: number[] = Array(n).fill(0);
    maxProb[start_node] = 1.0;
    let pq = new MaxPriorityQueue((x: number[]) => x[1]);
    pq.enqueue([start_node, 1.0]);

    while (!pq.isEmpty()) {
      let [node, curr_prob]: number[] = pq.dequeue();

      if (node === end_node) return curr_prob;
      if (curr_prob < maxProb[node]) continue;

      for (let [nei, edge_prob] of adj[node]) {
        let new_prob = curr_prob * edge_prob;
        if (new_prob > maxProb[nei]) {
          maxProb[nei] = new_prob;
          pq.enqueue([nei, new_prob]);
        }
      }
    }

    return 0.0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((V + E) \log V)$
- Space complexity: $O(V + E)$

> Where $V$ is the number nodes and $E$ is the number of edges.

## 3. Bellman Ford Algorithm

### Intuition

The Bellman-Ford algorithm can find the best path by relaxing all edges repeatedly. For this problem, we relax edges to maximize probability instead of minimizing distance. Since the graph is undirected, we check both directions for each edge. The algorithm runs for at most `n` iterations, but we can stop early if no updates occur in a round, meaning we have found the optimal solution.

### Algorithm

1. Initialize a `maxProb` array with all zeros except `maxProb[start] = 1.0`.
2. For up to `n` iterations, iterate through all edges.
3. For each edge `(src, dst)` with probability `p`, try to relax in both directions: if `maxProb[src] * p > maxProb[dst]`, update `maxProb[dst]`, and vice versa.
4. Track whether any update occurred. If no updates happen in an iteration, break early.
5. Return `maxProb[end_node]`.

::tabs-start

```python
class Solution:
    def maxProbability(self, n: int, edges: List[List[int]], succProb: List[float], start_node: int, end_node: int) -> float:
        maxProb = [0.0] * n
        maxProb[start_node] = 1.0

        for i in range(n):
            updated = False
            for j in range(len(edges)):
                src, dst = edges[j]
                if maxProb[src] * succProb[j] > maxProb[dst]:
                    maxProb[dst] = maxProb[src] * succProb[j]
                    updated = True

                if maxProb[dst] * succProb[j] > maxProb[src]:
                    maxProb[src] = maxProb[dst] * succProb[j]
                    updated = True

            if not updated:
                break

        return maxProb[end_node]
```

```java
public class Solution {
    public double maxProbability(int n, int[][] edges, double[] succProb, int start_node, int end_node) {
        double[] maxProb = new double[n];
        maxProb[start_node] = 1.0;

        for (int i = 0; i < n; i++) {
            boolean updated = false;
            for (int j = 0; j < edges.length; j++) {
                int src = edges[j][0], dst = edges[j][1];

                if (maxProb[src] * succProb[j] > maxProb[dst]) {
                    maxProb[dst] = maxProb[src] * succProb[j];
                    updated = true;
                }

                if (maxProb[dst] * succProb[j] > maxProb[src]) {
                    maxProb[src] = maxProb[dst] * succProb[j];
                    updated = true;
                }
            }
            if (!updated) break;
        }

        return maxProb[end_node];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @param {number[]} succProb
   * @param {number} start_node
   * @param {number} end_node
   * @return {number}
   */
  maxProbability(
    n: number,
    edges: number[][],
    succProb: number[],
    start_node: number,
    end_node: number,
  ): number {
    let maxProb: number[] = new Array(n).fill(0.0);
    maxProb[start_node] = 1.0;

    for (let i = 0; i < n; i++) {
      let updated = false;
      for (let j = 0; j < edges.length; j++) {
        let [src, dst] = edges[j];

        if (maxProb[src] * succProb[j] > maxProb[dst]) {
          maxProb[dst] = maxProb[src] * succProb[j];
          updated = true;
        }

        if (maxProb[dst] * succProb[j] > maxProb[src]) {
          maxProb[src] = maxProb[dst] * succProb[j];
          updated = true;
        }
      }
      if (!updated) break;
    }

    return maxProb[end_node];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V * E)$
- Space complexity: $O(V)$

> Where $V$ is the number nodes and $E$ is the number of edges.

## 4. Shortest Path Faster Algorithm

### Intuition

SPFA is an optimization of Bellman-Ford that uses a queue to process only nodes whose distances (or probabilities) have changed. Instead of iterating through all edges in every round, we only process edges from nodes that might lead to improvements. This can be significantly faster in practice, especially for sparse graphs.

### Algorithm

1. Build an adjacency list and initialize `maxProb` array with `maxProb[start] = 1.0`.
2. Use a queue and add the start node. Maintain a boolean array to track which nodes are currently in the queue.
3. While the queue is not empty, dequeue a node and mark it as no longer in the queue.
4. For each neighbor, compute the new probability. If it improves the neighbor's best probability, update it.
5. If the neighbor is not already in the queue, add it and mark it as in the queue.
6. Return `maxProb[end_node]`.

::tabs-start

```python
class Solution:
    def maxProbability(self, n: int, edges: List[List[int]], succProb: List[float], start_node: int, end_node: int) -> float:
        adj = [[] for _ in range(n)]
        for i in range(len(edges)):
            src, dst = edges[i]
            adj[src].append((dst, succProb[i]))
            adj[dst].append((src, succProb[i]))

        maxProb = [0.0] * n
        maxProb[start_node] = 1.0
        q = deque([start_node])

        while q:
            node = q.popleft()

            for nei, edge_prob in adj[node]:
                new_prob = maxProb[node] * edge_prob
                if new_prob > maxProb[nei]:
                    maxProb[nei] = new_prob
                    q.append(nei)

        return maxProb[end_node]
```

```java
public class Solution {
    public double maxProbability(int n, int[][] edges, double[] succProb, int start_node, int end_node) {
        List<Pair>[] adj = new ArrayList[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();

        for (int i = 0; i < edges.length; i++) {
            int src = edges[i][0], dst = edges[i][1];
            adj[src].add(new Pair(dst, succProb[i]));
            adj[dst].add(new Pair(src, succProb[i]));
        }

        double[] maxProb = new double[n];
        maxProb[start_node] = 1.0;
        Queue<Integer> q = new LinkedList<>();
        q.offer(start_node);

        while (!q.isEmpty()) {
            int node = q.poll();

            for (Pair nei : adj[node]) {
                double newProb = maxProb[node] * nei.prob;
                if (newProb > maxProb[nei.node]) {
                    maxProb[nei.node] = newProb;
                    q.offer(nei.node);
                }
            }
        }

        return maxProb[end_node];
    }

    static class Pair {
        int node;
        double prob;

        Pair(int node, double prob) {
            this.node = node;
            this.prob = prob;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} edges
   * @param {number[]} succProb
   * @param {number} start_node
   * @param {number} end_node
   * @return {number}
   */
  maxProbability(
    n: number,
    edges: number[][],
    succProb: number[],
    start_node: number,
    end_node: number,
  ): number {
    let adj: number[][][] = Array.from({ length: n }, () => []);
    for (let i = 0; i < edges.length; i++) {
      let [src, dst] = edges[i];
      adj[src].push([dst, succProb[i]]);
      adj[dst].push([src, succProb[i]]);
    }

    let maxProb: number[] = new Array(n).fill(0.0);
    maxProb[start_node] = 1.0;
    const q = new Queue([start_node]);

    while (!q.isEmpty()) {
      let node: number = q.pop();

      for (let [nei, edgeProb] of adj[node]) {
        let newProb = maxProb[node] * edgeProb;
        if (newProb > maxProb[nei]) {
          maxProb[nei] = newProb;
          q.push(nei);
        }
      }
    }

    return maxProb[end_node];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V * E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number nodes and $E$ is the number of edges.

## Common Pitfalls

### Using Min-Heap Instead of Max-Heap

Unlike shortest path problems where we minimize distance, this problem requires maximizing probability. Using a min-heap (the default in most languages) will process low-probability paths first, leading to incorrect results or inefficiency. Always use a max-heap or negate the probabilities when using a min-heap.

In Rust, be careful when using `to_bits()` as a heap key. Storing `Reverse((-prob).to_bits())` does not order probabilities like a numeric max-heap, and can pop a lower probability before a higher one. Since probabilities are non-negative, storing `prob.to_bits()` in a `BinaryHeap` preserves the needed order.

### Reversing the Stale-State Check

When using a `maxProb` array, a heap entry is stale only when its probability is lower than the best probability already recorded for that node. The check should be `curr_prob < maxProb[node]`, not `curr_prob > maxProb[node]`.

### Initializing Start Probability to Zero

The starting node should have a probability of `1.0` (certainty), not `0.0`. Multiplying any edge probability by zero will always yield zero, preventing the algorithm from finding any valid path. Initialize `maxProb[start_node] = 1.0` before beginning the search.

### Forgetting the Graph is Undirected

Each edge connects two nodes bidirectionally, so you must add both directions to the adjacency list. Forgetting to add the reverse edge means some paths will be unreachable, potentially missing the optimal solution or returning zero when a valid path exists.
