## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building adjacency lists from edge pairs to represent directed graphs
- **Depth-First Search (DFS)** - Recursive graph traversal for path finding and reachability queries
- **Topological Sort (Kahn's Algorithm)** - BFS-based approach using indegree to process nodes in dependency order
- **Memoization** - Caching computed results to avoid redundant DFS traversals
- **Floyd-Warshall Algorithm** - Dynamic programming approach for computing transitive closure in O(V^3) time

## 1. Brute Force (DFS)

### Intuition

To check if course A is a prerequisite of course B, we need to determine if there is a path from A to B in the prerequisite graph. A depth-first search starting from A can explore all courses reachable from A. If we reach B during this traversal, then A is indeed a prerequisite of B.

### Algorithm

1. Build an adjacency list from the prerequisites, where each course points to its direct successors.
2. For each query `(u, v)`, run a DFS starting from `u`.
3. In the DFS, if we reach `v`, return `true`.
4. Otherwise, recursively explore all neighbors and return `true` if any path reaches `v`.
5. If no path is found, return `false`.

::tabs-start

```python
class Solution:
    def checkIfPrerequisite(self, numCourses: int, prerequisites: List[List[int]], queries: List[List[int]]) -> List[bool]:
        adj = [[] for _ in range(numCourses)]
        for u, v in prerequisites:
            adj[u].append(v)

        def dfs(node, target):
            if node == target:
                return True
            for nei in adj[node]:
                if dfs(nei, target):
                    return True
            return False

        res = []
        for u, v in queries:
            res.append(dfs(u, v))
        return res
```

```java
public class Solution {
    private List<Integer>[] adj;

    public List<Boolean> checkIfPrerequisite(int numCourses, int[][] prerequisites, int[][] queries) {
        adj = new ArrayList[numCourses];
        for (int i = 0; i < numCourses; i++) adj[i] = new ArrayList<>();
        for (int[] pre : prerequisites) adj[pre[0]].add(pre[1]);

        List<Boolean> res = new ArrayList<>();
        for (int[] query : queries) {
            res.add(dfs(query[0], query[1]));
        }
        return res;
    }

    private boolean dfs(int node, int target) {
        if (node == target) return true;
        for (int nei : adj[node]) {
            if (dfs(nei, target)) return true;
        }
        return false;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} numCourses
   * @param {number[][]} prerequisites
   * @param {number[][]} queries
   * @return {boolean[]}
   */
  checkIfPrerequisite(
    numCourses: number,
    prerequisites: number[][],
    queries: number[][],
  ): boolean[] {
    const adj: number[][] = Array.from({ length: numCourses }, () => []);
    for (const [u, v] of prerequisites) {
      adj[u].push(v);
    }

    const dfs = (node: number, target: number): boolean => {
      if (node === target) return true;
      for (const nei of adj[node]) {
        if (dfs(nei, target)) return true;
      }
      return false;
    };

    const res: boolean[] = [];
    for (const [u, v] of queries) {
      res.push(dfs(u, v));
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((V + E) * m)$
- Space complexity: $O(V + E + m)$

> Where $m$ is the number of queries, $V$ is the number of courses, and $E$ is the number of prerequisites.

## 2. Depth First Search (Hash Set)

### Intuition

Instead of running DFS for every query, we can precompute all prerequisites for each course. For each course, we use DFS to find all courses that are prerequisites (directly or indirectly) and store them in a set. Then answering any query becomes a simple set lookup.

### Algorithm

1. Build an adjacency list where each course points to its direct prerequisites.
2. For each course, run DFS to collect all reachable prerequisites into a set.
3. Cache these sets to avoid recomputation.
4. Each course's prerequisite set includes itself and all prerequisites of its direct prerequisites.
5. For each query `(u, v)`, check if `u` is in the prerequisite set of `v`.

::tabs-start

```python
class Solution:
    def checkIfPrerequisite(self, numCourses: int, prerequisites: List[List[int]], queries: List[List[int]]) -> List[bool]:
        adj = defaultdict(list)
        for prereq, crs in prerequisites:
            adj[crs].append(prereq)

        def dfs(crs):
            if crs not in prereqMap:
                prereqMap[crs] = set()
                for prereq in adj[crs]:
                    prereqMap[crs] |= dfs(prereq)
                prereqMap[crs].add(crs)
            return prereqMap[crs]

        prereqMap = {}
        for crs in range(numCourses):
            dfs(crs)

        res = []
        for u, v in queries:
            res.append(u in prereqMap[v])
        return res
```

```java
public class Solution {
    private List<Integer>[] adj;
    private Map<Integer, Set<Integer>> prereqMap;

    public List<Boolean> checkIfPrerequisite(int numCourses, int[][] prerequisites, int[][] queries) {
        adj = new ArrayList[numCourses];
        prereqMap = new HashMap<>();
        for (int i = 0; i < numCourses; i++) adj[i] = new ArrayList<>();
        for (int[] pre : prerequisites) adj[pre[1]].add(pre[0]);

        for (int crs = 0; crs < numCourses; crs++) dfs(crs);

        List<Boolean> res = new ArrayList<>();
        for (int[] query : queries) {
            res.add(prereqMap.get(query[1]).contains(query[0]));
        }
        return res;
    }

    private Set<Integer> dfs(int crs) {
        if (prereqMap.containsKey(crs)) return prereqMap.get(crs);
        Set<Integer> prereqs = new HashSet<>();
        for (int pre : adj[crs]) {
            prereqs.addAll(dfs(pre));
        }
        prereqs.add(crs);
        prereqMap.put(crs, prereqs);
        return prereqs;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} numCourses
   * @param {number[][]} prerequisites
   * @param {number[][]} queries
   * @return {boolean[]}
   */
  checkIfPrerequisite(
    numCourses: number,
    prerequisites: number[][],
    queries: number[][],
  ): boolean[] {
    const adj: number[][] = Array.from({ length: numCourses }, () => []);
    const prereqMap = new Map<number, Set<number>>();

    for (const [pre, crs] of prerequisites) {
      adj[crs].push(pre);
    }

    const dfs = (crs: number): Set<number> => {
      if (prereqMap.has(crs)) {
        return prereqMap.get(crs)!;
      }
      const prereqs = new Set<number>();
      for (const pre of adj[crs]) {
        for (const p of dfs(pre)) prereqs.add(p);
      }
      prereqs.add(crs);
      prereqMap.set(crs, prereqs);
      return prereqs;
    };

    for (let crs = 0; crs < numCourses; crs++) {
      dfs(crs);
    }
    return queries.map(([u, v]) => prereqMap.get(v)!.has(u));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V * (V + E) + m)$
- Space complexity: $O(V ^ 2 + E + m)$

> Where $m$ is the number of queries, $V$ is the number of courses, and $E$ is the number of prerequisites.

## 3. Depth First Search (Memoization)

### Intuition

We can optimize by memoizing the result for each pair of courses. When checking if course `A` is a prerequisite of course `B`, we store the result so that future queries for the same pair can be answered instantly. This avoids redundant graph traversals for repeated or similar queries.

### Algorithm

1. Build an adjacency list where each course points to its direct prerequisites.
2. Create a 2D memoization array initialized to `-1` (unknown).
3. For each query `(u, v)`, run DFS to check if `u` is a prerequisite of `v`.
4. During DFS, if the result for `(course, prereq)` is already computed, return it.
5. Otherwise, check all direct prerequisites. If any of them is the target or leads to the target, mark and return `true`.
6. If no path exists, mark and return `false`.

::tabs-start

```python
class Solution:
    def checkIfPrerequisite(self, numCourses: int, prerequisites: List[List[int]], queries: List[List[int]]) -> List[bool]:
        adj = [[] for _ in range(numCourses)]
        isPrereq = [[-1] * numCourses for _ in range(numCourses)]
        for prereq, crs in prerequisites:
            adj[crs].append(prereq)
            isPrereq[crs][prereq] = True

        def dfs(crs, prereq):
            if isPrereq[crs][prereq] != -1:
                return isPrereq[crs][prereq] == 1

            for pre in adj[crs]:
                if pre == prereq or dfs(pre, prereq):
                    isPrereq[crs][prereq] = 1
                    return True

            isPrereq[crs][prereq] = 0
            return False

        res = []
        for u, v in queries:
            res.append(dfs(v, u))
        return res
```

```java
public class Solution {
    private List<Integer>[] adj;
    private int[][] isPrereq;

    public List<Boolean> checkIfPrerequisite(int numCourses, int[][] prerequisites, int[][] queries) {
        adj = new ArrayList[numCourses];
        isPrereq = new int[numCourses][numCourses];
        for (int i = 0; i < numCourses; i++) {
            adj[i] = new ArrayList<>();
            Arrays.fill(isPrereq[i], -1);
        }

        for (int[] pre : prerequisites) {
            adj[pre[1]].add(pre[0]);
            isPrereq[pre[1]][pre[0]] = 1;
        }

        List<Boolean> res = new ArrayList<>();
        for (int[] query : queries) {
            res.add(dfs(query[1], query[0]));
        }
        return res;
    }

    private boolean dfs(int crs, int prereq) {
        if (isPrereq[crs][prereq] != -1) {
            return isPrereq[crs][prereq] == 1;
        }
        for (int pre : adj[crs]) {
            if (pre == prereq || dfs(pre, prereq)) {
                isPrereq[crs][prereq] = 1;
                return true;
            }
        }
        isPrereq[crs][prereq] = 0;
        return false;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} numCourses
   * @param {number[][]} prerequisites
   * @param {number[][]} queries
   * @return {boolean[]}
   */
  checkIfPrerequisite(
    numCourses: number,
    prerequisites: number[][],
    queries: number[][],
  ): boolean[] {
    const adj: number[][] = Array.from({ length: numCourses }, () => []);
    const isPrereq: number[][] = Array.from({ length: numCourses }, () =>
      Array(numCourses).fill(-1),
    );
    for (const [prereq, crs] of prerequisites) {
      adj[crs].push(prereq);
      isPrereq[crs][prereq] = 1;
    }

    const dfs = (crs: number, prereq: number): boolean => {
      if (isPrereq[crs][prereq] !== -1) {
        return isPrereq[crs][prereq] === 1;
      }
      for (const pre of adj[crs]) {
        if (pre === prereq || dfs(pre, prereq)) {
          isPrereq[crs][prereq] = 1;
          return true;
        }
      }
      isPrereq[crs][prereq] = 0;
      return false;
    };

    return queries.map(([u, v]) => dfs(v, u));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V * (V + E) + m)$
- Space complexity: $O(V ^ 2 + E + m)$

> Where $m$ is the number of queries, $V$ is the number of courses, and $E$ is the number of prerequisites.

## 4. Topological Sort (Kahn's Algorithm)

### Intuition

Using topological sort, we process courses in an order where all prerequisites of a course are processed before the course itself. When we process a course, we propagate all its prerequisites to its successors. This way, each course accumulates the complete set of all courses that must be taken before it.

### Algorithm

1. Build an adjacency list and compute the `indegree` for each course.
2. Initialize a queue with all courses having `indegree` `0`.
3. For each course processed:
   - For each successor, add the current course and all its prerequisites to the successor's prerequisite set.
   - Decrement the successor's `indegree` and add to queue if it becomes `0`.
4. After processing all courses, each course has a complete set of its prerequisites.
5. For each query `(u, v)`, check if `u` is in the prerequisite set of `v`.

::tabs-start

```python
class Solution:
    def checkIfPrerequisite(self, numCourses: int, prerequisites: List[List[int]], queries: List[List[int]]) -> List[bool]:
        adj = [set() for _ in range(numCourses)]
        indegree = [0] * numCourses
        isPrereq = [set() for _ in range(numCourses)]

        for pre, crs in prerequisites:
            adj[pre].add(crs)
            indegree[crs] += 1

        q = deque([i for i in range(numCourses) if indegree[i] == 0])

        while q:
            node = q.popleft()
            for neighbor in adj[node]:
                isPrereq[neighbor].add(node)
                isPrereq[neighbor].update(isPrereq[node])
                indegree[neighbor] -= 1
                if indegree[neighbor] == 0:
                    q.append(neighbor)

        return [u in isPrereq[v] for u, v in queries]
```

```java
public class Solution {
    public List<Boolean> checkIfPrerequisite(int numCourses, int[][] prerequisites, int[][] queries) {
        List<Set<Integer>> adj = new ArrayList<>();
        List<Set<Integer>> isPrereq = new ArrayList<>();
        int[] indegree = new int[numCourses];
        for (int i = 0; i < numCourses; i++) {
            adj.add(new HashSet<>());
            isPrereq.add(new HashSet<>());
        }

        for (int[] pre : prerequisites) {
            adj.get(pre[0]).add(pre[1]);
            indegree[pre[1]]++;
        }

        Queue<Integer> q = new LinkedList<>();
        for (int i = 0; i < numCourses; i++) {
            if (indegree[i] == 0) q.offer(i);
        }

        while (!q.isEmpty()) {
            int node = q.poll();
            for (int neighbor : adj.get(node)) {
                isPrereq.get(neighbor).add(node);
                isPrereq.get(neighbor).addAll(isPrereq.get(node));
                indegree[neighbor]--;
                if (indegree[neighbor] == 0) q.offer(neighbor);
            }
        }

        List<Boolean> res = new ArrayList<>();
        for (int[] query : queries) {
            res.add(isPrereq.get(query[1]).contains(query[0]));
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} numCourses
   * @param {number[][]} prerequisites
   * @param {number[][]} queries
   * @return {boolean[]}
   */
  checkIfPrerequisite(
    numCourses: number,
    prerequisites: number[][],
    queries: number[][],
  ): boolean[] {
    const adj: Set<number>[] = Array.from({ length: numCourses }, () => new Set());
    const isPrereq: Set<number>[] = Array.from({ length: numCourses }, () => new Set());
    const indegree: number[] = Array(numCourses).fill(0);

    for (const [pre, crs] of prerequisites) {
      adj[pre].add(crs);
      indegree[crs]++;
    }

    const q = new Queue();
    for (let i = 0; i < numCourses; i++) {
      if (indegree[i] === 0) q.push(i);
    }

    while (!q.isEmpty()) {
      const node: number = q.pop();
      for (const neighbor of adj[node]) {
        isPrereq[neighbor].add(node);
        for (const it of isPrereq[node]) {
          isPrereq[neighbor].add(it);
        }
        indegree[neighbor]--;
        if (indegree[neighbor] === 0) q.push(neighbor);
      }
    }

    return queries.map(([u, v]) => isPrereq[v].has(u));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V * (V + E) + m)$
- Space complexity: $O(V ^ 2 + E + m)$

> Where $m$ is the number of queries, $V$ is the number of courses, and $E$ is the number of prerequisites.

## 5. Floyd Warshall Algorithm

### Intuition

The Floyd-Warshall algorithm finds all-pairs reachability in a graph. We can adapt it to find transitive closure: if there is a path from `A` to `B` through any intermediate course `K`, then `A` is a prerequisite of `B`. After running the algorithm, we have direct `O(1)` lookup for any pair.

### Algorithm

1. Create a 2D boolean matrix initialized to `false`.
2. Mark direct prerequisites as `true` in the matrix.
3. For each intermediate course `k`, iterate through all pairs `(i, j)`.
4. If there is a path from `i` to `k` and from `k` to `j`, mark the path from `i` to `j` as `true`.
5. For each query `(u, v)`, simply return the value at `matrix[u][v]`.

::tabs-start

```python
class Solution:
    def checkIfPrerequisite(self, numCourses: int, prerequisites: List[List[int]], queries: List[List[int]]) -> List[bool]:
        res = []
        adj = [[False] * numCourses for _ in range(numCourses)]

        for pre, crs in prerequisites:
            adj[pre][crs] = True

        for k in range(numCourses):
            for i in range(numCourses):
                for j in range(numCourses):
                    adj[i][j] = adj[i][j] or (adj[i][k] and adj[k][j])

        for u, v in queries:
            res.append(adj[u][v])

        return res
```

```java
public class Solution {
    public List<Boolean> checkIfPrerequisite(int numCourses, int[][] prerequisites, int[][] queries) {
        boolean[][] adj = new boolean[numCourses][numCourses];
        List<Boolean> res = new ArrayList<>();

        for (int[] pre : prerequisites) {
            adj[pre[0]][pre[1]] = true;
        }

        for (int k = 0; k < numCourses; k++) {
            for (int i = 0; i < numCourses; i++) {
                for (int j = 0; j < numCourses; j++) {
                    adj[i][j] = adj[i][j] || (adj[i][k] && adj[k][j]);
                }
            }
        }

        for (int[] q : queries) {
            res.add(adj[q[0]][q[1]]);
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} numCourses
   * @param {number[][]} prerequisites
   * @param {number[][]} queries
   * @return {boolean[]}
   */
  checkIfPrerequisite(
    numCourses: number,
    prerequisites: number[][],
    queries: number[][],
  ): boolean[] {
    let adj: boolean[][] = Array.from({ length: numCourses }, () => Array(numCourses).fill(false));
    let res: boolean[] = [];

    for (let [pre, crs] of prerequisites) {
      adj[pre][crs] = true;
    }

    for (let k = 0; k < numCourses; k++) {
      for (let i = 0; i < numCourses; i++) {
        for (let j = 0; j < numCourses; j++) {
          adj[i][j] = adj[i][j] || (adj[i][k] && adj[k][j]);
        }
      }
    }

    for (let [u, v] of queries) {
      res.push(adj[u][v]);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V ^ 3 + E + m)$
- Space complexity: $O(V ^ 2 + E + m)$

> Where $m$ is the number of queries, $V$ is the number of courses, and $E$ is the number of prerequisites.

## Common Pitfalls

### Confusing Edge Direction

A common mistake is building the graph with edges pointing in the wrong direction. The prerequisite `[a, b]` means course `a` must be taken before course `b`, so `a -> b`. Reversing this leads to incorrect reachability results.

```python
# Wrong: edge points from course to prerequisite
for pre, crs in prerequisites:
    adj[crs].append(pre)  # Incorrect for "is a prerequisite of" queries

# Correct: edge points from prerequisite to course
for pre, crs in prerequisites:
    adj[pre].append(crs)  # Now adj[u] contains courses that u is a prerequisite of
```

### Rerunning DFS for Every Query Without Memoization

Running a fresh DFS for each query without caching results leads to repeated work. With many queries, this causes TLE. Always memoize visited pairs or precompute the full transitive closure.

```python
# Inefficient: no memoization
def dfs(node, target):
    if node == target:
        return True
    for nei in adj[node]:
        if dfs(nei, target):
            return True
    return False

# Each query starts from scratch - O(V+E) per query
```

### Not Handling Disconnected Nodes

Courses with no prerequisites and no dependents are still valid nodes. Forgetting to initialize them in your adjacency list or prerequisite map causes KeyError or incorrect results when they appear in queries.
