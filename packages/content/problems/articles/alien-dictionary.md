## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Building adjacency lists from relationships between elements
- **Topological Sort** - Ordering nodes in a directed acyclic graph based on dependencies
- **Depth First Search (DFS)** - Recursive graph traversal with cycle detection using visited states
- **Kahn's Algorithm (BFS)** - Iterative topological sort using in-degree counting
- **String Comparison** - Extracting ordering rules by comparing adjacent strings character by character

## 1. Depth First Search

### Intuition

The words are already sorted in an unknown alphabet order.  
So when you compare two **adjacent** words, the **first position where they differ** tells you a rule about letter order:

- If `w1[j] != w2[j]`, then `w1[j]` must come **before** `w2[j]` in the alien alphabet (`w1[j]` -> `w2[j]`).

All these rules form a **directed graph** (letters = nodes, “comes before” = directed edge).  
Now the problem becomes: **find a topological ordering** of this graph.

DFS helps in two ways:

- Build the ordering (postorder append).
- Detect cycles (if there’s a cycle, no valid alphabet exists).

Also, special invalid case:

- If `w1` is longer but `w2` is a prefix of `w1` (like `"abc"` before `"ab"`), that's impossible - return `""`.

### Algorithm

1. Build a graph with every unique character as a node.
2. For each pair of adjacent words:
   - If `w1` starts with `w2` and `len(w1) > len(w2)`, return `""`.
   - Otherwise, find the first differing character and add edge `w1[j]` -> `w2[j]`.
3. Run `dfs` from every character:
   - Use 3-state tracking (commonly done with a map):
     - **visiting** (in current recursion path) - cycle if seen again
     - **visited** (fully processed) - skip
     - **unvisited**
   - After exploring all neighbors, add the character to result (postorder).
4. Reverse the result list to get the alien alphabet order.
5. If any `dfs` finds a cycle, return `""`; else return the joined string.

::tabs-start

```python
class Solution:
    def foreignDictionary(self, words: List[str]) -> str:
        adj = {c: set() for w in words for c in w}

        for i in range(len(words) - 1):
            w1, w2 = words[i], words[i + 1]
            minLen = min(len(w1), len(w2))
            if len(w1) > len(w2) and w1[:minLen] == w2[:minLen]:
                return ""
            for j in range(minLen):
                if w1[j] != w2[j]:
                    adj[w1[j]].add(w2[j])
                    break

        visited = {}
        res = []

        def dfs(char):
            if char in visited:
                return visited[char]

            visited[char] = True

            for neighChar in adj[char]:
                if dfs(neighChar):
                    return True

            visited[char] = False
            res.append(char)

        for char in adj:
            if dfs(char):
                return ""

        res.reverse()
        return "".join(res)
```

```java
public class Solution {
    private Map<Character, Set<Character>> adj;
    private Map<Character, Boolean> visited;
    private List<Character> result;

    public String foreignDictionary(String[] words) {
        adj = new HashMap<>();
        for (String word : words) {
            for (char c : word.toCharArray()) {
                adj.putIfAbsent(c, new HashSet<>());
            }
        }

        for (int i = 0; i < words.length - 1; i++) {
            String w1 = words[i], w2 = words[i + 1];
            int minLen = Math.min(w1.length(), w2.length());
            if (w1.length() > w2.length() &&
                w1.substring(0, minLen).equals(w2.substring(0, minLen))) {
                return "";
            }
            for (int j = 0; j < minLen; j++) {
                if (w1.charAt(j) != w2.charAt(j)) {
                    adj.get(w1.charAt(j)).add(w2.charAt(j));
                    break;
                }
            }
        }

        visited = new HashMap<>();
        result = new ArrayList<>();
        for (char c : adj.keySet()) {
            if (dfs(c)) {
                return "";
            }
        }

        Collections.reverse(result);
        StringBuilder sb = new StringBuilder();
        for (char c : result) {
            sb.append(c);
        }
        return sb.toString();
    }

    private boolean dfs(char ch) {
        if (visited.containsKey(ch)) {
            return visited.get(ch);
        }

        visited.put(ch, true);
        for (char next : adj.get(ch)) {
            if (dfs(next)) {
                return true;
            }
        }
        visited.put(ch, false);
        result.add(ch);
        return false;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} words
   * @returns {string}
   */
  foreignDictionary(words: string[]): string {
    const adj: { [key: string]: Set<string> } = {};
    for (const word of words) {
      for (const char of word) {
        adj[char] = new Set();
      }
    }

    for (let i = 0; i < words.length - 1; i++) {
      const w1 = words[i];
      const w2 = words[i + 1];
      const minLen = Math.min(w1.length, w2.length);
      if (w1.length > w2.length && w1.slice(0, minLen) === w2.slice(0, minLen)) {
        return '';
      }
      for (let j = 0; j < minLen; j++) {
        if (w1[j] !== w2[j]) {
          adj[w1[j]].add(w2[j]);
          break;
        }
      }
    }

    const visited: { [key: string]: boolean } = {};
    const res: string[] = [];

    const dfs = (char: string): boolean => {
      if (char in visited) return visited[char];
      visited[char] = true;

      for (const neighChar of adj[char]) {
        if (dfs(neighChar)) return true;
      }

      visited[char] = false;
      res.push(char);
      return false;
    };

    for (const char in adj) {
      if (dfs(char)) return '';
    }

    res.reverse();
    return res.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(N + V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of unique characters, $E$ is the number of edges and $N$ is the sum of lengths of all the strings.

## 2. Topological Sort (Kahn's Algorithm)

### Intuition

From the sorted alien words, each pair of adjacent words gives you a **letter-order rule** at the first mismatching character:

- if `w1[j] != w2[j]`, then `w1[j]` -> `w2[j]` (meaning `w1[j]` comes before `w2[j]`).

These rules form a **directed graph**. The alien alphabet is just a **topological ordering** of this graph.

Kahn's algorithm (BFS topological sort) works by:

- Counting how many prerequisites each letter has (`indegree`).
- Always picking letters with `indegree = 0` (no unmet prerequisites) and "removing" them from the graph.

If there's a **cycle**, some letters will never reach `indegree` `0`, so we won't be able to output all letters.

Also invalid input case:

- If a longer word comes before its own prefix (e.g., `"abc"` before `"ab"`), ordering is impossible.

### Algorithm

1. Create a graph node for **every unique character** in all words.
2. For each adjacent pair `(w1, w2)`:
   - If `w1` starts with `w2` and `len(w1) > len(w2)`, return `""`.
   - Find the first index `j` where they differ and add edge `w1[j]` -> `w2[j]` (only once).
   - Increase `indegree[w2[j]]` when you add a new edge.
3. Push all characters with `indegree = 0` into a queue.
4. While the queue is not empty:
   - Pop a character, add it to the answer.
   - For each neighbor, decrement its `indegree`.
   - If a neighbor becomes `0`, push it into the queue.
5. If the answer contains fewer characters than total unique characters, a cycle exists - return `""`.
6. Otherwise, join the answer list and return it.

::tabs-start

```python
class Solution:
    def foreignDictionary(self, words):
        adj = {c: set() for w in words for c in w}
        indegree = {c: 0 for c in adj}

        for i in range(len(words) - 1):
            w1, w2 = words[i], words[i + 1]
            minLen = min(len(w1), len(w2))
            if len(w1) > len(w2) and w1[:minLen] == w2[:minLen]:
                return ""
            for j in range(minLen):
                if w1[j] != w2[j]:
                    if w2[j] not in adj[w1[j]]:
                        adj[w1[j]].add(w2[j])
                        indegree[w2[j]] += 1
                    break

        q = deque([c for c in indegree if indegree[c] == 0])
        res = []

        while q:
            char = q.popleft()
            res.append(char)
            for neighbor in adj[char]:
                indegree[neighbor] -= 1
                if indegree[neighbor] == 0:
                    q.append(neighbor)

        if len(res) != len(indegree):
            return ""

        return "".join(res)
```

```java
public class Solution {
    public String foreignDictionary(String[] words) {
        Map<Character, Set<Character>> adj = new HashMap<>();
        Map<Character, Integer> indegree = new HashMap<>();

        for (String word : words) {
            for (char c : word.toCharArray()) {
                adj.putIfAbsent(c, new HashSet<>());
                indegree.putIfAbsent(c, 0);
            }
        }

        for (int i = 0; i < words.length - 1; i++) {
            String w1 = words[i];
            String w2 = words[i + 1];
            int minLen = Math.min(w1.length(), w2.length());
            if (w1.length() > w2.length() &&
                w1.substring(0, minLen).equals(w2.substring(0, minLen))) {
                return "";
            }
            for (int j = 0; j < minLen; j++) {
                if (w1.charAt(j) != w2.charAt(j)) {
                    if (!adj.get(w1.charAt(j)).contains(w2.charAt(j))) {
                        adj.get(w1.charAt(j)).add(w2.charAt(j));
                        indegree.put(w2.charAt(j),
                                     indegree.get(w2.charAt(j)) + 1);
                    }
                    break;
                }
            }
        }

        Queue<Character> q = new LinkedList<>();
        for (char c : indegree.keySet()) {
            if (indegree.get(c) == 0) {
                q.offer(c);
            }
        }

        StringBuilder res = new StringBuilder();
        while (!q.isEmpty()) {
            char char_ = q.poll();
            res.append(char_);
            for (char neighbor : adj.get(char_)) {
                indegree.put(neighbor, indegree.get(neighbor) - 1);
                if (indegree.get(neighbor) == 0) {
                    q.offer(neighbor);
                }
            }
        }

        if (res.length() != indegree.size()) {
            return "";
        }

        return res.toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} words
   * @returns {string}
   */
  foreignDictionary(words: string[]): string {
    let adj: { [key: string]: Set<string> } = {};
    let indegree: { [key: string]: number } = {};
    for (let w of words) {
      for (let c of w) {
        adj[c] = new Set();
        indegree[c] = 0;
      }
    }

    for (let i = 0; i < words.length - 1; i++) {
      let w1 = words[i],
        w2 = words[i + 1];
      let minLen = Math.min(w1.length, w2.length);
      if (w1.length > w2.length && w1.slice(0, minLen) === w2.slice(0, minLen)) {
        return '';
      }
      for (let j = 0; j < minLen; j++) {
        if (w1[j] !== w2[j]) {
          if (!adj[w1[j]].has(w2[j])) {
            adj[w1[j]].add(w2[j]);
            indegree[w2[j]] += 1;
          }
          break;
        }
      }
    }

    let q = new Queue();
    for (let c in indegree) {
      if (indegree[c] === 0) {
        q.push(c);
      }
    }

    let res: string[] = [];
    while (!q.isEmpty()) {
      let char: string = q.pop();
      res.push(char);
      for (let neighbor of adj[char]) {
        indegree[neighbor] -= 1;
        if (indegree[neighbor] === 0) {
          q.push(neighbor);
        }
      }
    }

    if (res.length !== Object.keys(indegree).length) {
      return '';
    }

    return res.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(N + V + E)$
- Space complexity: $O(V + E)$

> Where $V$ is the number of unique characters, $E$ is the number of edges and $N$ is the sum of lengths of all the strings.

## Common Pitfalls

### Missing the Invalid Prefix Case

When a longer word appears before its own prefix (e.g., `"abc"` before `"ab"`), this is an invalid ordering that cannot exist in any alphabet. Failing to detect this case and return an empty string leads to incorrect results or undefined behavior.

### Only Comparing Adjacent Words Partially

The ordering information comes from the first differing character between adjacent words. A common mistake is comparing all differing characters or only comparing the first characters. You must find the first position where characters differ and extract exactly one edge from that comparison.

### Not Including All Characters in the Result

Characters that appear in the words but have no ordering constraints (no incoming or outgoing edges) must still appear in the final alphabet. Forgetting to initialize nodes for all unique characters causes some letters to be missing from the output.

### Incorrect Cycle Detection in DFS

The three-state visited tracking (unvisited, visiting, visited) is crucial for detecting cycles. Using only two states (visited/unvisited) cannot distinguish between a back edge (cycle) and a cross edge (already processed node). This leads to either false cycle detection or missing actual cycles.

### Adding Duplicate Edges

When the same character pair appears from multiple adjacent word comparisons, adding duplicate edges inflates the indegree count in Kahn's algorithm, preventing nodes from ever reaching zero indegree. Use a set to track existing edges before adding new ones.
