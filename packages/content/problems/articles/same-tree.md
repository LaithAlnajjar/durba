## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary tree structure** - Understanding nodes with left/right children and null references
- **Tree traversal (DFS)** - Recursively visiting nodes in a binary tree
- **Recursion** - Using recursive function calls to process tree structures
- **Base case handling** - Properly handling null nodes as termination conditions

## 1. Depth First Search

### Intuition

Two binary trees are the same if:

1. Their structure is identical.
2. Their corresponding nodes have the same values.

So at every position:

- If both nodes are `null` → they match.
- If one is `null` but the other isn't → mismatch.
- If both exist but values differ → mismatch.
- Otherwise, compare their left subtrees and right subtrees recursively.

This is a direct structural + value-based DFS comparison.

### Algorithm

1. If both `p` and `q` are `null`, return `true`.
2. If only one is `null`, return `false`.
3. If their values differ, return `false`.
4. Recursively compare:
   - `p.left` with `q.left`
   - `p.right` with `q.right`
5. Return `true` only if both subtree comparisons are `true`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        if not p and not q:
            return True
        if p and q and p.val == q.val:
            return self.isSameTree(p.left, q.left) and self.isSameTree(p.right, q.right)
        else:
            return False
```

```java
/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode() {}
 *     TreeNode(int val) { this.val = val; }
 *     TreeNode(int val, TreeNode left, TreeNode right) {
 *         this.val = val;
 *         this.left = left;
 *         this.right = right;
 *     }
 * }
 */

class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) {
            return true;
        }
        if (p != null && q != null && p.val == q.val) {
            return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
        } else {
            return false;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} p
   * @param {TreeNode} q
   * @return {boolean}
   */
  isSameTree(p: TreeNode | null, q: TreeNode | null): boolean {
    if (!p && !q) {
      return true;
    }
    if (p && q && p.val === q.val) {
      return this.isSameTree(p.left, q.left) && this.isSameTree(p.right, q.right);
    } else {
      return false;
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(h)$
  - Best Case ([balanced tree](https://www.geeksforgeeks.org/balanced-binary-tree/)): $O(log(n))$
  - Worst Case ([degenerate tree](https://www.geeksforgeeks.org/introduction-to-degenerate-binary-tree/)): $O(n)$

> Where $n$ is the number of nodes in the tree and $h$ is the height of the tree.

## 2. Iterative DFS

### Intuition

Instead of using recursion, we can use an explicit stack to compare the two trees.
Each stack entry contains a pair of nodes—one from each tree—that should match.

For every pair:

- If both are `null`, they match → continue.
- If only one is `null`, or their values differ → trees are not the same.
- If they match, push their children in the same order:
  - Left child pair
  - Right child pair

If we finish processing all pairs with no mismatch, the trees are identical.

### Algorithm

1. Initialize a stack with the pair `(p, q)`.
2. While the stack is not empty:
   - Pop a pair `(node1, node2)`.
   - If both are `null`, continue.
   - If exactly one is `null`, return `false`.
   - If `node1.val != node2.val`, return `false`.
   - Push:
     - `(node1.left, node2.left)`
     - `(node1.right, node2.right)`
3. After the loop finishes, return `true` (all nodes matched).

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        stack = [(p, q)]

        while stack:
            node1, node2 = stack.pop()

            if not node1 and not node2:
                continue
            if not node1 or not node2 or node1.val != node2.val:
                return False

            stack.append((node1.right, node2.right))
            stack.append((node1.left, node2.left))

        return True
```

```java
/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode() {}
 *     TreeNode(int val) { this.val = val; }
 *     TreeNode(int val, TreeNode left, TreeNode right) {
 *         this.val = val;
 *         this.left = left;
 *         this.right = right;
 *     }
 * }
 */

public class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        Stack<TreeNode[]> stack = new Stack<>();
        stack.push(new TreeNode[]{p, q});

        while (!stack.isEmpty()) {
            TreeNode[] nodes = stack.pop();
            TreeNode node1 = nodes[0], node2 = nodes[1];

            if (node1 == null && node2 == null) continue;
            if (node1 == null || node2 == null || node1.val != node2.val) {
                return false;
            }
            stack.push(new TreeNode[]{node1.right, node2.right});
            stack.push(new TreeNode[]{node1.left, node2.left});
        }

        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} p
   * @param {TreeNode} q
   * @return {boolean}
   */
  isSameTree(p: TreeNode | null, q: TreeNode | null): boolean {
    const stack: [TreeNode | null, TreeNode | null][] = [[p, q]];

    while (stack.length) {
      const [node1, node2] = stack.pop()!;

      if (!node1 && !node2) continue;
      if (!node1 || !node2 || node1.val !== node2.val) {
        return false;
      }
      stack.push([node1.right, node2.right]);
      stack.push([node1.left, node2.left]);
    }

    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Breadth First Search

### Intuition

BFS (level-order traversal) lets us compare the two trees **level by level**.
We maintain two queues—one for each tree. At every step, we remove a pair of nodes
that should match:

- If both nodes are `null`, they match → continue.
- If only one is `null`, or their values differ → trees are not the same.
- If they match, we push their children into their respective queues
  **in the same order**: left child first, then right child.

### Algorithm

1. Initialize two queues:
   - `q1` containing the root of the first tree.
   - `q2` containing the root of the second tree.
2. While both queues are non-empty:
   - Pop one node from each queue: `nodeP`, `nodeQ`.
   - If both are `null`, continue.
   - If only one is `null`, return `false`.
   - If their values differ, return `false`.
   - Enqueue their children:
     - Left children of both trees.
     - Right children of both trees.
3. After BFS completes with no mismatch, return `true`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        q1 = deque([p])
        q2 = deque([q])

        while q1 and q2:
            for _ in range(len(q1)):
                nodeP = q1.popleft()
                nodeQ = q2.popleft()

                if nodeP is None and nodeQ is None:
                    continue
                if nodeP is None or nodeQ is None or nodeP.val != nodeQ.val:
                    return False

                q1.append(nodeP.left)
                q1.append(nodeP.right)
                q2.append(nodeQ.left)
                q2.append(nodeQ.right)

        return True
```

```java
/**
 * Definition for a binary tree node.
 * public class TreeNode {
 *     int val;
 *     TreeNode left;
 *     TreeNode right;
 *     TreeNode() {}
 *     TreeNode(int val) { this.val = val; }
 *     TreeNode(int val, TreeNode left, TreeNode right) {
 *         this.val = val;
 *         this.left = left;
 *         this.right = right;
 *     }
 * }
 */

public class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        Queue<TreeNode> q1 = new LinkedList<>();
        Queue<TreeNode> q2 = new LinkedList<>();
        q1.add(p);
        q2.add(q);

        while (!q1.isEmpty() && !q2.isEmpty()) {
            for (int i = q1.size(); i > 0; i--) {
                TreeNode nodeP = q1.poll();
                TreeNode nodeQ = q2.poll();

                if (nodeP == null && nodeQ == null) continue;
                if (nodeP == null || nodeQ == null || nodeP.val != nodeQ.val)
                    return false;

                q1.add(nodeP.left);
                q1.add(nodeP.right);
                q2.add(nodeQ.left);
                q2.add(nodeQ.right);
            }
        }

        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} p
   * @param {TreeNode} q
   * @return {boolean}
   */
  isSameTree(p: TreeNode | null, q: TreeNode | null): boolean {
    const q1 = new Queue();
    const q2 = new Queue();
    q1.push(p);
    q2.push(q);

    while (!q1.isEmpty() && !q2.isEmpty()) {
      for (let i = q1.size(); i > 0; i--) {
        let nodeP: TreeNode | null = q1.pop();
        let nodeQ: TreeNode | null = q2.pop();

        if (nodeP === null && nodeQ === null) continue;
        if (nodeP === null || nodeQ === null || nodeP.val !== nodeQ.val) {
          return false;
        }

        q1.push(nodeP.left);
        q1.push(nodeP.right);
        q2.push(nodeQ.left);
        q2.push(nodeQ.right);
      }
    }

    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Incorrect Null Check Order

A common mistake is checking node values before verifying both nodes exist. If one node is `null` and you access its value, you get a null pointer exception. Always check if both nodes are `null` first, then if exactly one is `null`, before comparing values.

### Comparing Only Values Without Structure

Some solutions compare just the values using traversals like inorder or preorder, ignoring tree structure. Two trees can have identical traversal sequences but different structures. You must verify both the values and the structural positions match at every node.
