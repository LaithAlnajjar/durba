## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building adjacency lists from edge pairs to represent directed graphs
- **Depth-First Search (DFS)** - Recursive graph traversal for exploring dependencies and detecting cycles
- **Topological Sort (Kahn's Algorithm)** - BFS-based approach using indegree to determine if a valid ordering exists
- **Cycle Detection** - Tracking nodes in the current recursion path to identify back edges indicating cycles

## 1. Cycle Detection (DFS)

### Intuition

Each course is a node, and each prerequisite is a **directed edge**.  
You can finish all courses **only if there is no cycle** in this directed graph.

A cycle means:

- Course A needs B
- B needs C
- C needs A  
  So you’re stuck forever.

We use **DFS with cycle detection**:

- While doing DFS, keep track of courses in the **current recursion path**.
- If we visit a course already in the current path → **cycle found**.
- If a course has no prerequisites left, it’s safe.

### Algorithm

1. Build a graph where each course points to its prerequisites.
2. Use a `visiting` set to track the current DFS path.
3. For each course:
   - Run DFS.
   - If the course is already in `visiting`, return `false` (cycle).
   - Recursively DFS its prerequisites.
4. After successfully processing a course, clear its prerequisite list (mark as done).
5. If all courses are processed without cycles, return `true`.

::tabs-start

```python
class Solution:
    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:
        # Map each course to its prerequisites
        preMap = {i: [] for i in range(numCourses)}
        for crs, pre in prerequisites:
            preMap[crs].append(pre)

        # Store all courses along the current DFS path
        visiting = set()

        def dfs(crs):
            if crs in visiting:
                # Cycle detected
                return False
            if preMap[crs] == []:
                return True

            visiting.add(crs)
            for pre in preMap[crs]:
                if not dfs(pre):
                    return False
            visiting.remove(crs)
            preMap[crs] = []
            return True

        for c in range(numCourses):
            if not dfs(c):
                return False
        return True
```

```java
public class Solution {
    // Map each course to its prerequisites
    private Map<Integer, List<Integer>> preMap = new HashMap<>();
    // Store all courses along the current DFS path
    private Set<Integer> visiting = new HashSet<>();

    public boolean canFinish(int numCourses, int[][] prerequisites) {
        for (int i = 0; i < numCourses; i++) {
            preMap.put(i, new ArrayList<>());
        }
        for (int[] prereq : prerequisites) {
            preMap.get(prereq[0]).add(prereq[1]);
        }

        for (int c = 0; c < numCourses; c++) {
            if (!dfs(c)) {
                return false;
            }
        }
        return true;
    }

    private boolean dfs(int crs) {
        if (visiting.contains(crs)) {
            // Cycle detected
            return false;
        }
        if (preMap.get(crs).isEmpty()) {
            return true;
        }

        visiting.add(crs);
        for (int pre : preMap.get(crs)) {
            if (!dfs(pre)) {
                return false;
            }
        }
        visiting.remove(crs);
        preMap.put(crs, new ArrayList<>());
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} numCourses
   * @param {number[][]} prerequisites
   * @return {boolean}
   */
  canFinish(numCourses: number, prerequisites: number[][]): boolean {
    const preMap = new Map<number, number[]>();
    for (let i = 0; i < numCourses; i++) {
      preMap.set(i, []);
    }
    for (let [crs, pre] of prerequisites) {
      preMap.get(crs)!.push(pre);
    }

    // Store all courses along the current DFS path
    const visiting = new Set<number>();

    const dfs = (crs: number): boolean => {
      if (visiting.has(crs)) {
        // Cycle detected
        return false;
      }
      if (preMap.get(crs)!.length === 0) {
        return true;
      }

      visiting.add(crs);
      for (let pre of preMap.get(crs)!) {
        if (!dfs(pre)) {
          return false;
        }
      }
      visiting.delete(crs);
      preMap.set(crs, []);
      return true;
    };

    for (let c = 0; c < numCourses; c++) {
      if (!dfs(c)) {
        return false;
      }
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of courses and $E$ is the number of prerequisites.

## 2. Topological Sort (Kahn's Algorithm)

### Intuition

Treat each course as a **node** and each prerequisite as a **directed edge**.
If a course has no prerequisites, it can be taken immediately.

Kahn's Algorithm repeatedly takes courses that have **zero prerequisites**.
When we finish a course, we remove its dependency effect from other courses.

- If all courses can be taken this way - **no cycle**, return `true`
- If some courses are never taken - **cycle exists**, return `false`

### Algorithm

1. Build a graph and compute `indegree` (number of prerequisites) for each course.
2. Add all courses with `indegree = 0` into a queue.
3. While the queue is not empty:
   - Remove a course from the queue.
   - Mark it as finished.
   - Reduce the `indegree` of its dependent courses.
   - If any dependent course reaches `indegree = 0`, add it to the queue.
4. After processing:
   - If finished courses == total courses - return `true`
   - Else - return `false`

::tabs-start

```python
class Solution:
    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:
        indegree = [0] * numCourses
        adj = [[] for i in range(numCourses)]
        for src, dst in prerequisites:
            indegree[dst] += 1
            adj[src].append(dst)

        q = deque()
        for n in range(numCourses):
            if indegree[n] == 0:
                q.append(n)

        finish = 0
        while q:
            node = q.popleft()
            finish += 1
            for nei in adj[node]:
                indegree[nei] -= 1
                if indegree[nei] == 0:
                    q.append(nei)

        return finish == numCourses
```

```java
public class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        int[] indegree = new int[numCourses];
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) {
            adj.add(new ArrayList<>());
        }
        for (int[] pre : prerequisites) {
            indegree[pre[1]]++;
            adj.get(pre[0]).add(pre[1]);
        }

        Queue<Integer> q = new LinkedList<>();
        for (int i = 0; i < numCourses; i++) {
            if (indegree[i] == 0) {
                q.add(i);
            }
        }

        int finish = 0;
        while (!q.isEmpty()) {
            int node = q.poll();
            finish++;
            for (int nei : adj.get(node)) {
                indegree[nei]--;
                if (indegree[nei] == 0) {
                    q.add(nei);
                }
            }
        }

        return finish == numCourses;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} numCourses
   * @param {number[][]} prerequisites
   * @return {boolean}
   */
  canFinish(numCourses: number, prerequisites: number[][]): boolean {
    let indegree: number[] = Array(numCourses).fill(0);
    let adj: number[][] = Array.from({ length: numCourses }, () => []);
    for (let [src, dst] of prerequisites) {
      indegree[dst]++;
      adj[src].push(dst);
    }

    let q = new Queue();
    for (let i = 0; i < numCourses; i++) {
      if (indegree[i] === 0) {
        q.push(i);
      }
    }

    let finish = 0;
    while (!q.isEmpty()) {
      let node: number = q.pop();
      finish++;
      for (let nei of adj[node]) {
        indegree[nei]--;
        if (indegree[nei] === 0) {
          q.push(nei);
        }
      }
    }

    return finish === numCourses;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of courses and $E$ is the number of prerequisites.

## Common Pitfalls

### Using a Single Visited Set Instead of Tracking the Current Path

A single `visited` set marks nodes as seen globally, but cycle detection requires knowing if a node is in the **current DFS path**. Without tracking the recursion path separately, you may miss cycles or falsely detect them.

```python
# Wrong: single visited set
visited = set()
def dfs(node):
    if node in visited:
        return False  # This doesn't distinguish "finished" from "in current path"
    visited.add(node)
    for nei in adj[node]:
        if not dfs(nei):
            return False
    return True

# Correct: track visiting (current path) and visited (finished)
visiting = set()
def dfs(node):
    if node in visiting:
        return False  # Cycle: node is in current recursion path
    if preMap[node] == []:
        return True   # Already processed, no cycle
    visiting.add(node)
    for nei in preMap[node]:
        if not dfs(nei):
            return False
    visiting.remove(node)
    preMap[node] = []  # Mark as processed
    return True
```

### Forgetting to Handle Disconnected Components

If you only start DFS from one node, you may miss cycles in disconnected parts of the graph. Always iterate through all courses and run DFS from each unvisited node.

```python
# Wrong: only check from course 0
return dfs(0)

# Correct: check all courses
for c in range(numCourses):
    if not dfs(c):
        return False
return True
```

### Incorrectly Building the Adjacency List

The prerequisite `[a, b]` means "to take course `a`, you must first take course `b`". Mixing up which course maps to which leads to checking the wrong dependencies and missing or falsely reporting cycles.
