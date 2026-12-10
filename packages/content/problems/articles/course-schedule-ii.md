## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building adjacency lists from edge pairs to represent directed graphs
- **Depth-First Search (DFS)** - Recursive graph traversal for exploring all paths and detecting cycles
- **Topological Sort** - Ordering nodes in a directed acyclic graph (DAG) so dependencies come first
- **Cycle Detection** - Identifying cycles in directed graphs using visited/visiting state tracking

## 1. Cycle Detection (DFS)

### Intuition

Each course is a **node**, and each prerequisite is a **directed edge**.  
We want an order of courses such that all prerequisites of a course are taken **before** it.

Using **DFS**, we:

- Detect cycles (which make it impossible to finish all courses)
- Add a course to the result **after** all its prerequisites are processed  
  (this naturally gives a valid topological order)

### Algorithm

1. Build a graph where each course points to its prerequisites.
2. Use two sets:
   - `cycle` - tracks the current DFS path (for cycle detection)
   - `visit` - tracks fully processed courses
3. For each course, run DFS:
   - If the course is already in `cycle`, a cycle exists - return empty list
   - DFS all prerequisites first
   - After processing prerequisites, add the course to the result
4. If all DFS calls succeed, return the result list (valid course order)

::tabs-start

```python
class Solution:
    def findOrder(self, numCourses: int, prerequisites: List[List[int]]) -> List[int]:
        prereq = {c: [] for c in range(numCourses)}
        for crs, pre in prerequisites:
            prereq[crs].append(pre)

        output = []
        visit, cycle = set(), set()

        def dfs(crs):
            if crs in cycle:
                return False
            if crs in visit:
                return True

            cycle.add(crs)
            for pre in prereq[crs]:
                if dfs(pre) == False:
                    return False
            cycle.remove(crs)
            visit.add(crs)
            output.append(crs)
            return True

        for c in range(numCourses):
            if dfs(c) == False:
                return []
        return output
```

```java
public class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        Map<Integer, List<Integer>> prereq = new HashMap<>();
        for (int[] pair : prerequisites) {
            prereq.computeIfAbsent(pair[0],
                k -> new ArrayList<>()).add(pair[1]);
        }

        List<Integer> output = new ArrayList<>();
        Set<Integer> visit = new HashSet<>();
        Set<Integer> cycle = new HashSet<>();

        for (int course = 0; course < numCourses; course++) {
            if (!dfs(course, prereq, visit, cycle, output)) {
                return new int[0];
            }
        }

        int[] result = new int[numCourses];
        for (int i = 0; i < numCourses; i++) {
            result[i] = output.get(i);
        }
        return result;
    }

    private boolean dfs(int course, Map<Integer, List<Integer>> prereq,
                        Set<Integer> visit, Set<Integer> cycle,
                        List<Integer> output) {

        if (cycle.contains(course)) {
            return false;
        }
        if (visit.contains(course)) {
            return true;
        }

        cycle.add(course);
        for (int pre : prereq.getOrDefault(course, Collections.emptyList())) {
            if (!dfs(pre, prereq, visit, cycle, output)) {
                return false;
            }
        }
        cycle.remove(course);
        visit.add(course);
        output.add(course);
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} numCourses
   * @param {number[][]} prerequisites
   * @return {number[]}
   */
  findOrder(numCourses: number, prerequisites: number[][]): number[] {
    const prereq = new Map<number, number[]>();
    for (const [course, pre] of prerequisites) {
      if (!prereq.has(course)) {
        prereq.set(course, []);
      }
      prereq.get(course)!.push(pre);
    }

    const output: number[] = [];
    const visit = new Set<number>();
    const cycle = new Set<number>();

    for (let c = 0; c < numCourses; c++) {
      if (!this.dfs(c, prereq, visit, cycle, output)) {
        return [];
      }
    }

    return output;
  }

  /**
   * @param {number} course
   * @param {Map} prereq
   * @param {Set} visit
   * @param {Set} cycle
   * @param {number[]} output
   * @return {boolean}
   */
  dfs(
    course: number,
    prereq: Map<number, number[]>,
    visit: Set<number>,
    cycle: Set<number>,
    output: number[],
  ): boolean {
    if (cycle.has(course)) {
      return false;
    }
    if (visit.has(course)) {
      return true;
    }

    cycle.add(course);
    for (const pre of prereq.get(course) || []) {
      if (!this.dfs(pre, prereq, visit, cycle, output)) {
        return false;
      }
    }
    cycle.delete(course);
    visit.add(course);
    output.push(course);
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
A course can be taken only when **all its prerequisites are completed**.

Kahn's Algorithm works by:

- Always taking courses with **no remaining prerequisites** (`indegree = 0`)
- Removing them from the graph
- Gradually unlocking other courses

If at the end some courses are still locked, it means a **cycle exists**, so no valid order is possible.

### Algorithm

1. Build a graph and compute `indegree` for each course
   (`indegree` = number of prerequisites).
2. Add all courses with `indegree = 0` to a queue.
3. While the queue is not empty:
   - Remove a course and add it to the result.
   - Reduce the `indegree` of its dependent courses.
   - If any dependent course reaches `indegree = 0`, add it to the queue.
4. If all courses are processed, return the result (reverse if edges were stored as course - prerequisite).
5. Otherwise, return an empty list (cycle detected).

::tabs-start

```python
class Solution:
    def findOrder(self, numCourses: int, prerequisites: List[List[int]]) -> List[int]:
        indegree = [0] * numCourses
        adj = [[] for i in range(numCourses)]
        for src, dst in prerequisites:
            indegree[dst] += 1
            adj[src].append(dst)

        q = deque()
        for n in range(numCourses):
            if indegree[n] == 0:
                q.append(n)

        finish, output = 0, []
        while q:
            node = q.popleft()
            output.append(node)
            finish += 1
            for nei in adj[node]:
                indegree[nei] -= 1
                if indegree[nei] == 0:
                    q.append(nei)

        if finish != numCourses:
            return []
        return output[::-1]
```

```java
public class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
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
        int[] output = new int[numCourses];
        while (!q.isEmpty()) {
            int node = q.poll();
            output[numCourses - finish - 1] = node;
            finish++;
            for (int nei : adj.get(node)) {
                indegree[nei]--;
                if (indegree[nei] == 0) {
                    q.add(nei);
                }
            }
        }

        if (finish != numCourses) {
            return new int[0];
        }
        return output;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} numCourses
   * @param {number[][]} prerequisites
   * @return {number[]}
   */
  findOrder(numCourses: number, prerequisites: number[][]): number[] {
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
    let output: number[] = Array(numCourses);
    while (!q.isEmpty()) {
      let node: number = q.pop();
      output[numCourses - finish - 1] = node;
      finish++;
      for (let nei of adj[node]) {
        indegree[nei]--;
        if (indegree[nei] === 0) {
          q.push(nei);
        }
      }
    }

    if (finish !== numCourses) {
      return [];
    }
    return output;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of courses and $E$ is the number of prerequisites.

## 3. Topological Sort (DFS)

### Intuition

We want an order of courses such that **every course appears after its prerequisites**.
This approach mixes **Topological Sorting** with **DFS-style traversal**.

The idea is:

- Start from courses that have **no prerequisites** (`indegree = 0`)
- Once we take a course, we "remove" it by decreasing the `indegree` of courses that depend on it
- When a dependent course's `indegree` becomes `0`, it is now safe to take, so we continue DFS from it

If we can visit all courses this way, a valid order exists.
If not, a **cycle** is present, making it impossible.

### Algorithm

1. Build a directed graph from prerequisites and compute `indegree` for each course.
2. For every course with `indegree = 0`, start a DFS.
3. In DFS:
   - Add the current course to the result.
   - Decrease `indegree` of its neighbors.
   - If any neighbor's `indegree` becomes `0`, recursively DFS on it.
4. After traversal:
   - If result contains all courses, return it.
   - Otherwise, return an empty list (cycle detected).

::tabs-start

```python
class Solution:
    def findOrder(self, numCourses: int, prerequisites: List[List[int]]) -> List[int]:
        adj = [[] for i in range(numCourses)]
        indegree = [0] * numCourses
        for nxt, pre in prerequisites:
            indegree[nxt] += 1
            adj[pre].append(nxt)

        output = []

        def dfs(node):
            output.append(node)
            indegree[node] -= 1
            for nei in adj[node]:
                indegree[nei] -= 1
                if indegree[nei] == 0:
                    dfs(nei)

        for i in range(numCourses):
            if indegree[i] == 0:
                dfs(i)

        return output if len(output) == numCourses else []
```

```java
public class Solution {
    private List<Integer> output = new ArrayList<>();
    private int[] indegree;
    private List<List<Integer>> adj;

    private void dfs(int node) {
        output.add(node);
        indegree[node]--;
        for (int nei : adj.get(node)) {
            indegree[nei]--;
            if (indegree[nei] == 0) {
                dfs(nei);
            }
        }
    }

    public int[] findOrder(int numCourses, int[][] prerequisites) {
        adj = new ArrayList<>();
        for (int i = 0; i < numCourses; i++) {
            adj.add(new ArrayList<>());
        }
        indegree = new int[numCourses];
        for (int[] pre : prerequisites) {
            indegree[pre[0]]++;
            adj.get(pre[1]).add(pre[0]);
        }

        for (int i = 0; i < numCourses; i++) {
            if (indegree[i] == 0) {
                dfs(i);
            }
        }

        if (output.size() != numCourses) return new int[0];
        int[] res = new int[output.size()];
        for (int i = 0; i < output.size(); i++) {
            res[i] = output.get(i);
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
   * @return {number[]}
   */
  findOrder(numCourses: number, prerequisites: number[][]): number[] {
    let adj: number[][] = Array.from({ length: numCourses }, () => []);
    let indegree: number[] = Array(numCourses).fill(0);

    for (let [nxt, pre] of prerequisites) {
      indegree[nxt]++;
      adj[pre].push(nxt);
    }

    let output: number[] = [];

    const dfs = (node: number): void => {
      output.push(node);
      indegree[node]--;
      for (let nei of adj[node]) {
        indegree[nei]--;
        if (indegree[nei] === 0) {
          dfs(nei);
        }
      }
    };

    for (let i = 0; i < numCourses; i++) {
      if (indegree[i] === 0) {
        dfs(i);
      }
    }

    return output.length === numCourses ? output : [];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of courses and $E$ is the number of prerequisites.

## Common Pitfalls

### Confusing Cycle Detection with Visited Tracking

In DFS-based topological sort, you need two separate tracking mechanisms: one for nodes currently in the DFS path (for cycle detection) and one for fully processed nodes. Using only one set leads to either false cycle detection or infinite loops.

```python
# Wrong: Using single visited set
def dfs(course):
    if course in visited:
        return False  # Incorrectly treats revisit as cycle
    visited.add(course)
    for pre in prereq[course]:
        if not dfs(pre):
            return False
    return True

# Correct: Separate cycle and visit tracking
def dfs(course):
    if course in cycle:  # Currently in path = cycle
        return False
    if course in visit:  # Already processed = skip
        return True
    cycle.add(course)
    for pre in prereq[course]:
        if not dfs(pre):
            return False
    cycle.remove(course)
    visit.add(course)
    return True
```

### Building the Graph in the Wrong Direction

The prerequisite pair `[a, b]` means "to take course `a`, you must first take course `b`". Building edges in the wrong direction results in an incorrect topological order.

```python
# Wrong: Edge direction reversed
for crs, pre in prerequisites:
    adj[pre].append(crs)  # This builds "pre -> crs" but for Kahn's we may need opposite

# The correct direction depends on your algorithm:
# For DFS that adds after processing: course -> prerequisites
# For Kahn's: prerequisite -> course (then reverse) or course -> prerequisite
```

### Forgetting to Handle Disconnected Courses

Courses with no prerequisites and no dependents still need to be included in the output. Forgetting to iterate over all courses means some valid courses might be missing from the result.

```python
# Wrong: Only processing courses that appear in prerequisites
for crs, pre in prerequisites:
    # Only touches courses mentioned in prerequisites

# Correct: Process all courses from 0 to numCourses-1
for i in range(numCourses):
    if indegree[i] == 0:
        queue.append(i)
```
