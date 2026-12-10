## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation (Adjacency List)** - Building and traversing a directed graph from edge pairs
- **Depth First Search (DFS)** - Recursive and iterative graph traversal with backtracking
- **Eulerian Path** - Understanding when a path exists that uses every edge exactly once (Hierholzer's Algorithm)
- **Sorting** - Needed to ensure lexicographically smallest result when multiple paths exist

## 1. Depth First Search

### Intuition

We must build an itinerary that:

- starts from `"JFK"`
- uses **every ticket exactly once**
- is **lexicographically smallest** among all valid itineraries.

This DFS solution tries destinations in sorted order.
At each airport `src`, we **choose one outgoing ticket**, remove it (so it can't be reused), and continue DFS.
If we reach a dead end before using all tickets, we **backtrack**: undo the choice and try the next destination.

Sorting tickets ensures the first complete valid path we find is the smallest lexicographically.

### Algorithm

1. Sort `tickets` lexicographically.
2. Build an adjacency list `adj[src] = list of destinations` in sorted order.
3. Start `res = ["JFK"]`.
4. Run DFS from `"JFK"`:
   - If `len(res) == len(tickets) + 1`, all tickets are used → return `true`.
   - For each possible destination `v` from `src` (in order):
     - Remove that edge (`src -> v`) from `adj[src]` (use the ticket).
     - Append `v` to `res`.
     - If DFS from `v` succeeds, return `true`.
     - Otherwise backtrack:
       - Remove `v` from `res`
       - Insert the destination back into `adj[src]` at the same position.
5. Return `res`.

::tabs-start

```python
class Solution:
    def findItinerary(self, tickets: List[List[str]]) -> List[str]:
        adj = {src: [] for src, dst in tickets}
        tickets.sort()
        for src, dst in tickets:
            adj[src].append(dst)

        res = ["JFK"]
        def dfs(src):
            if len(res) == len(tickets) + 1:
                return True
            if src not in adj:
                return False

            temp = list(adj[src])
            for i, v in enumerate(temp):
                adj[src].pop(i)
                res.append(v)
                if dfs(v): return True
                adj[src].insert(i, v)
                res.pop()
            return False

        dfs("JFK")
        return res
```

```java
public class Solution {
    public List<String> findItinerary(List<List<String>> tickets) {
        Map<String, List<String>> adj = new HashMap<>();
        for (List<String> ticket : tickets) {
            adj.putIfAbsent(ticket.get(0), new ArrayList<>());
        }

        tickets.sort((a, b) -> a.get(1).compareTo(b.get(1)));
        for (List<String> ticket : tickets) {
            adj.get(ticket.get(0)).add(ticket.get(1));
        }

        List<String> res = new ArrayList<>();
        res.add("JFK");

        if (dfs("JFK", res, adj, tickets.size() + 1)) {
            return res;
        }
        return new ArrayList<>();
    }

    private boolean dfs(String src, List<String> res,
                        Map<String, List<String>> adj, int targetLen) {
        if (res.size() == targetLen) {
            return true;
        }

        if (!adj.containsKey(src)) {
            return false;
        }

        List<String> temp = new ArrayList<>(adj.get(src));
        for (int i = 0; i < temp.size(); i++) {
            String v = temp.get(i);
            adj.get(src).remove(i);
            res.add(v);
            if (dfs(v, res, adj, targetLen)) return true;
            adj.get(src).add(i, v);
            res.remove(res.size() - 1);
        }
        return false;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[][]} tickets
   * @return {string[]}
   */
  findItinerary(tickets: string[][]): string[] {
    const adj: { [key: string]: string[] } = {};
    for (const [src, dst] of tickets) {
      if (!adj[src]) adj[src] = [];
    }

    tickets.sort();
    for (const [src, dst] of tickets) {
      adj[src].push(dst);
    }

    const res = ['JFK'];
    const dfs = (src: string): boolean => {
      if (res.length === tickets.length + 1) return true;
      if (!adj[src]) return false;

      const temp = [...adj[src]];
      for (let i = 0; i < temp.length; i++) {
        const v = temp[i];
        adj[src].splice(i, 1);
        res.push(v);
        if (dfs(v)) return true;
        res.pop();
        adj[src].splice(i, 0, v);
      }
      return false;
    };

    dfs('JFK');
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(E * V)$
- Space complexity: $O(E * V)$

> Where $E$ is the number of tickets (edges) and $V$ is the number of airports (vertices).

## 2. Hierholzer's Algorithm (Recursion)

### Intuition

This problem is an **Eulerian Path** problem:  
we must use **every ticket exactly once** and form a valid path starting from `"JFK"`.

**Hierholzer's Algorithm** builds such a path by:

- always taking an available edge,
- going as deep as possible,
- and adding airports to the answer **only when no outgoing edges remain**.

To ensure the **lexicographically smallest** itinerary:

- we sort tickets,
- and always pick the smallest destination first.

The key idea:

> **Build the path in reverse while backtracking.**

### Algorithm

1. Build an adjacency list where each airport maps to its destinations.
2. Sort tickets in reverse lexicographical order and push destinations so we can pop the smallest later.
3. Start DFS from `"JFK"`:
   - While there are outgoing edges:
     - Remove one destination and DFS into it.
   - When no edges remain, add the current airport to the result.
4. Reverse the result list to get the correct itinerary.

::tabs-start

```python
class Solution:
    def findItinerary(self, tickets: List[List[str]]) -> List[str]:
        adj = defaultdict(list)
        for src, dst in sorted(tickets)[::-1]:
            adj[src].append(dst)

        res = []
        def dfs(src):
            while adj[src]:
                dst = adj[src].pop()
                dfs(dst)
            res.append(src)

        dfs('JFK')
        return res[::-1]
```

```java
public class Solution {
    public List<String> findItinerary(List<List<String>> tickets) {
        Map<String, PriorityQueue<String>> adj = new HashMap<>();
        for (List<String> ticket : tickets) {
            String src = ticket.get(0);
            String dst = ticket.get(1);
            adj.computeIfAbsent(src, k -> new PriorityQueue<>()).offer(dst);
        }

        List<String> res = new ArrayList<>();
        dfs(adj, "JFK", res);

        Collections.reverse(res);
        return res;
    }

    private void dfs(Map<String, PriorityQueue<String>> adj,
                     String src, List<String> res) {
        PriorityQueue<String> queue = adj.get(src);
        while (queue != null && !queue.isEmpty()) {
            String dst = queue.poll();
            dfs(adj, dst, res);
        }
        res.add(src);
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[][]} tickets
   * @return {string[]}
   */
  findItinerary(tickets: string[][]): string[] {
    const adj = new Map<string, string[]>();
    const res: string[] = [];

    tickets
      .sort()
      .reverse()
      .forEach(([src, dst]) => {
        if (!adj.has(src)) adj.set(src, []);
        adj.get(src)!.push(dst);
      });

    function dfs(src: string): void {
      while (adj.has(src) && adj.get(src)!.length > 0) {
        const dst = adj.get(src)!.pop()!;
        dfs(dst);
      }
      res.push(src);
    }

    dfs('JFK');
    return res.reverse();
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(E\log E)$
- Space complexity: $O(E)$

> Where $E$ is the number of tickets (edges) and $V$ is the number of airports (vertices).

## 3. Hierholzer's Algorithm (Iteration)

### Intuition

This is the **iterative version of Hierholzer’s Algorithm** for finding an **Eulerian Path**.

We must:

- use **every ticket exactly once**,
- start from `"JFK"`,
- and return the **lexicographically smallest** valid itinerary.

Instead of recursion, we simulate the DFS using a **stack**:

- Keep moving forward while tickets exist.
- When stuck (no outgoing flights), **backtrack** and record the airport.

Key idea:

> **Airports are added to the answer only when they have no remaining outgoing edges.**

### Algorithm

1. Build an adjacency list from tickets.
2. Sort tickets in **reverse lexicographical order** so popping gives the smallest destination.
3. Initialize a stack with `"JFK"`.
4. While the stack is not empty:
   - Look at the top airport:
     - If it has outgoing flights, pop one and push the destination.
     - Otherwise, pop the airport and add it to the result.
5. Reverse the result to get the final itinerary.

::tabs-start

```python
class Solution:
    def findItinerary(self, tickets: List[List[str]]) -> List[str]:
        adj = defaultdict(list)
        for src, dst in sorted(tickets)[::-1]:
            adj[src].append(dst)

        stack = ["JFK"]
        res = []

        while stack:
            curr = stack[-1]
            if not adj[curr]:
                res.append(stack.pop())
            else:
                stack.append(adj[curr].pop())

        return res[::-1]
```

```java
public class Solution {
    public List<String> findItinerary(List<List<String>> tickets) {
        Map<String, PriorityQueue<String>> adj = new HashMap<>();
        for (List<String> ticket : tickets) {
            adj.computeIfAbsent(ticket.get(0),
            k -> new PriorityQueue<>()).add(ticket.get(1));
        }

        LinkedList<String> res = new LinkedList<>();
        Stack<String> stack = new Stack<>();
        stack.push("JFK");

        while (!stack.isEmpty()) {
            String curr = stack.peek();
            if (!adj.containsKey(curr) || adj.get(curr).isEmpty()) {
                res.addFirst(stack.pop());
            } else {
                stack.push(adj.get(curr).poll());
            }
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[][]} tickets
   * @return {string[]}
   */
  findItinerary(tickets: string[][]): string[] {
    const adj = new Map<string, string[]>();
    tickets
      .sort()
      .reverse()
      .forEach(([src, dst]) => {
        if (!adj.has(src)) adj.set(src, []);
        adj.get(src)!.push(dst);
      });

    const res: string[] = [];
    const stack = ['JFK'];

    while (stack.length > 0) {
      let curr = stack[stack.length - 1];
      if (!adj.has(curr) || adj.get(curr)!.length === 0) {
        res.unshift(stack.pop()!);
      } else {
        stack.push(adj.get(curr)!.pop()!);
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(E\log E)$
- Space complexity: $O(E)$

> Where $E$ is the number of tickets (edges) and $V$ is the number of airports (vertices).

## Common Pitfalls

### Not Starting from JFK

The problem explicitly states the journey must begin from "JFK". Forgetting to initialize the traversal from "JFK" or accidentally starting from a different airport will produce an invalid itinerary.

### Forgetting to Use Each Ticket Exactly Once

Each ticket represents a one-time-use flight. Failing to remove or mark tickets as used after consuming them leads to infinite loops or itineraries that reuse the same flight multiple times.

### Sorting in Wrong Order for Hierholzer's Algorithm

Hierholzer's algorithm requires processing destinations in reverse lexicographical order (when using a stack/pop approach) so that popping gives the smallest destination. Sorting in ascending order without reversing, or using the wrong data structure, produces lexicographically incorrect results.

### Not Reversing the Result in Post-Order Traversal

In Hierholzer's algorithm, airports are added to the result when backtracking (post-order), which builds the path in reverse. Forgetting to reverse the final result returns the itinerary in wrong order.

### Confusing Dead Ends with Valid Endpoints

In the DFS backtracking approach, reaching an airport with no outgoing flights does not necessarily mean failure. It could be the valid end of the Eulerian path. Only return failure if you cannot use all tickets, not simply because you reached a node with no remaining edges.
