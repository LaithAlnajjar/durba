## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Representation** - Understanding adjacency lists and how nodes connect to neighbors
- **DFS/BFS Traversal** - Traversing all nodes in a graph using depth-first or breadth-first search
- **Hash Maps** - Using a map to track visited nodes and prevent infinite loops in cyclic graphs

## 1. Depth First Search

### Intuition

The graph may contain **cycles**, so we cannot simply copy nodes recursively without remembering what we've already copied.  
To handle this, we use a **map (old → new)**:

- When we first see a node, we create its copy.
- If we see the same node again, we reuse the already-created copy.
- This avoids infinite loops and ensures each node is cloned exactly once.

Depth First Search (DFS) helps us explore and clone all connected nodes.

### Algorithm

1. If the input node is `null`, return `null`.
2. Create a map to store original nodes -> cloned nodes.
3. Start DFS from the given node:
   - If the node is already in the map, return its clone.
   - Create a new node with the same value.
   - Store it in the map.
   - Recursively clone all neighbors and add them to the clone’s neighbor list.
4. Return the cloned node corresponding to the starting node.

::tabs-start

```python
"""
# Definition for a Node.
class Node:
    def __init__(self, val = 0, neighbors = None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []
"""

class Solution:
    def cloneGraph(self, node: Optional['Node']) -> Optional['Node']:
        oldToNew = {}

        def dfs(node):
            if node in oldToNew:
                return oldToNew[node]

            copy = Node(node.val)
            oldToNew[node] = copy
            for nei in node.neighbors:
                copy.neighbors.append(dfs(nei))
            return copy

        return dfs(node) if node else None
```

```java
/*
Definition for a Node.
class Node {
    public int val;
    public List<Node> neighbors;
    public Node() {
        val = 0;
        neighbors = new ArrayList<Node>();
    }
    public Node(int _val) {
        val = _val;
        neighbors = new ArrayList<Node>();
    }
    public Node(int _val, ArrayList<Node> _neighbors) {
        val = _val;
        neighbors = _neighbors;
    }
}
*/

public class Solution {
    public Node cloneGraph(Node node) {
        Map<Node, Node> oldToNew = new HashMap<>();

        return dfs(node, oldToNew);
    }

    private Node dfs(Node node, Map<Node, Node> oldToNew) {
        if (node == null) {
            return null;
        }

        if (oldToNew.containsKey(node)) {
            return oldToNew.get(node);
        }

        Node copy = new Node(node.val);
        oldToNew.put(node, copy);

        for (Node nei : node.neighbors) {
            copy.neighbors.add(dfs(nei, oldToNew));
        }

        return copy;
    }
}
```

```typescript
class Solution {
  /**
   * @param {Node} node
   * @return {Node}
   */
  cloneGraph(node: Node | null): Node | null {
    const oldToNew = new Map<Node, Node>();
    return this.dfs(node, oldToNew);
  }

  /**
   * @param {Node} node
   * @param {Map} oldToNew
   * @return {Node}
   */
  dfs(node: Node | null, oldToNew: Map<Node, Node>): Node | null {
    if (node === null) {
      return null;
    }

    if (oldToNew.has(node)) {
      return oldToNew.get(node)!;
    }

    const copy = new Node(node.val);
    oldToNew.set(node, copy);

    for (const nei of node.neighbors) {
      copy.neighbors.push(this.dfs(nei, oldToNew));
    }

    return copy;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## 2. Breadth First Search

### Intuition

The graph can have **cycles**, so while cloning we must avoid creating duplicate nodes or looping forever.  
Using **Breadth First Search (BFS)**, we explore the graph level by level and keep a **map from original nodes to their clones**.

- When a node is first seen, create its clone and store it in the map.
- For every neighbor, ensure its clone exists, then connect the cloned nodes.
- The map guarantees each node is cloned only once.

### Algorithm

1. If the input node is `null`, return `null`.
2. Create a map to store original node -> cloned node.
3. Initialize a queue with the starting node and create its clone.
4. While the queue is not empty:
   - Pop a node.
   - For each of its neighbors:
     - If the neighbor is not cloned yet, clone it and add it to the queue.
     - Add the cloned neighbor to the current node’s clone neighbor list.
5. Return the cloned version of the starting node.

::tabs-start

```python
"""
# Definition for a Node.
class Node:
    def __init__(self, val = 0, neighbors = None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []
"""

class Solution:
    def cloneGraph(self, node: Optional['Node']) -> Optional['Node']:
        if not node:
            return None

        oldToNew = {}
        oldToNew[node] = Node(node.val)
        q = deque([node])

        while q:
            cur = q.popleft()
            for nei in cur.neighbors:
                if nei not in oldToNew:
                    oldToNew[nei] = Node(nei.val)
                    q.append(nei)
                oldToNew[cur].neighbors.append(oldToNew[nei])

        return oldToNew[node]
```

```java
/*
Definition for a Node.
class Node {
    public int val;
    public List<Node> neighbors;
    public Node() {
        val = 0;
        neighbors = new ArrayList<Node>();
    }
    public Node(int _val) {
        val = _val;
        neighbors = new ArrayList<Node>();
    }
    public Node(int _val, ArrayList<Node> _neighbors) {
        val = _val;
        neighbors = _neighbors;
    }
}
*/

public class Solution {
    public Node cloneGraph(Node node) {
        if (node == null) return null;
        Map<Node, Node> oldToNew = new HashMap<>();
        Queue<Node> q = new LinkedList<>();
        oldToNew.put(node, new Node(node.val));
        q.add(node);

        while (!q.isEmpty()) {
            Node cur = q.poll();
            for (Node nei : cur.neighbors) {
                if (!oldToNew.containsKey(nei)) {
                    oldToNew.put(nei, new Node(nei.val));
                    q.add(nei);
                }
                oldToNew.get(cur).neighbors.add(oldToNew.get(nei));
            }
        }
        return oldToNew.get(node);
    }
}
```

```typescript
class Solution {
  /**
   * @param {Node} node
   * @return {Node}
   */
  cloneGraph(node: Node | null): Node | null {
    if (!node) return null;
    const oldToNew = new Map<Node, Node>();
    const q = new Queue();
    oldToNew.set(node, new Node(node.val));
    q.push(node);

    while (!q.isEmpty()) {
      const cur: Node = q.pop();
      for (const nei of cur.neighbors) {
        if (!oldToNew.has(nei)) {
          oldToNew.set(nei, new Node(nei.val));
          q.push(nei);
        }
        oldToNew.get(cur)!.neighbors.push(oldToNew.get(nei)!);
      }
    }
    return oldToNew.get(node)!;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(V + E)$
- Space complexity: $O(V)$

> Where $V$ is the number of vertices and $E$ is the number of edges.

## Common Pitfalls

### Forgetting to Handle Cycles

Failing to track visited nodes causes infinite recursion when the graph contains cycles. Always use a map to store already-cloned nodes before processing neighbors.

```python
# Wrong: No visited tracking
def dfs(node):
    copy = Node(node.val)
    for nei in node.neighbors:
        copy.neighbors.append(dfs(nei))  # Infinite loop on cycles
    return copy
```

### Cloning the Same Node Multiple Times

Without a mapping from original to cloned nodes, the same node may be cloned multiple times, breaking the graph structure. Two neighbors pointing to the same original node should point to the same cloned node.

```python
# Wrong: Creates duplicate clones
if nei not in oldToNew:
    oldToNew[nei] = Node(nei.val)
# Must add to map BEFORE recursing to handle back-edges
```

### Adding Clone to Map After Processing Neighbors

The clone must be added to the map immediately after creation, before recursing on neighbors. Otherwise, back-edges to the current node will create a new clone instead of reusing the existing one.
