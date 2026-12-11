## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Search Tree Properties** - Understanding that left subtree values are smaller and right subtree values are larger than the node's value
- **Tree Traversal** - Ability to navigate through a tree using recursion or iteration
- **Recursion (optional)** - One approach uses recursive calls to traverse down the tree until the split point is found

## 1. Recursion

### Intuition

We are working with a **Binary Search Tree (BST)**, so:

- All values in the **left subtree** of a node are **smaller** than the node’s value.
- All values in the **right subtree** are **greater** than the node’s value.

For two nodes `p` and `q`:

- If **both** values are smaller than the current node -> both must lie in the **left subtree**.
- If **both** values are greater than the current node -> both must lie in the **right subtree**.
- Otherwise, the current node is the **split point** where one node is on the left and the other is on the right (or one is equal to the current node).
  That split point is the **Lowest Common Ancestor (LCA)**.

### Algorithm

1. Start from the `root`.
2. While at a node:
   - If both `p` and `q` have values **less than** the current node's value:
     - Move to the **left child**.
   - Else if both `p` and `q` have values **greater than** the current node's value:
     - Move to the **right child**.
   - Otherwise:
     - The current node is the **LCA** -> return it.
3. If the tree is empty, return `null`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def lowestCommonAncestor(self, root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
        if not root or not p or not q:
            return None
        if (max(p.val, q.val) < root.val):
            return self.lowestCommonAncestor(root.left, p, q)
        elif (min(p.val, q.val) > root.val):
            return self.lowestCommonAncestor(root.right, p, q)
        else:
            return root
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
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || p == null || q == null) {
            return null;
        }
        if (Math.max(p.val, q.val) < root.val) {
            return lowestCommonAncestor(root.left, p, q);
        } else if (Math.min(p.val, q.val) > root.val) {
            return lowestCommonAncestor(root.right, p, q);
        } else {
            return root;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @param {TreeNode} p
   * @param {TreeNode} q
   * @return {TreeNode}
   */
  lowestCommonAncestor(
    root: TreeNode | null,
    p: TreeNode | null,
    q: TreeNode | null,
  ): TreeNode | null {
    if (!root || !p || !q) {
      return null;
    }
    if (Math.max(p.val, q.val) < root.val) {
      return this.lowestCommonAncestor(root.left, p, q);
    } else if (Math.min(p.val, q.val) > root.val) {
      return this.lowestCommonAncestor(root.right, p, q);
    } else {
      return root;
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(h)$
- Space complexity: $O(h)$

> Where $h$ is the height of the tree.

## 2. Iteration

### Intuition

This is the iterative version of finding the **Lowest Common Ancestor (LCA)** in a **Binary Search Tree (BST)**.
Because a BST is ordered:

- Left subtree < node < right subtree

We can decide **where both nodes lie** just by comparing values.

- If `p` and `q` are both **greater** than the current node -> move **right**.
- If they are both **smaller** -> move **left**.
- If they split (one on each side) or one equals the current node ->
  **current node is the LCA**, because it's the first node where their paths diverge.

This avoids recursion and simply walks down the tree until the split point is found.

### Algorithm

1. Set `cur = root`.
2. While `cur` is not `null`:
   - If `p.val` and `q.val` are both **greater** than `cur.val` -> go right.
   - Else if both are **smaller** -> go left.
   - Otherwise:
     - You've found the **first node** where their paths separate -> return `cur` (the LCA).
3. Return `null` if tree is empty (should not happen for valid input).

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def lowestCommonAncestor(self, root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
        cur = root

        while cur:
            if p.val > cur.val and q.val > cur.val:
                cur = cur.right
            elif p.val < cur.val and q.val < cur.val:
                cur = cur.left
            else:
                return cur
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
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        TreeNode cur = root;

        while (cur != null) {
            if (p.val > cur.val && q.val > cur.val) {
                cur = cur.right;
            } else if (p.val < cur.val && q.val < cur.val) {
                cur = cur.left;
            } else {
                return cur;
            }
        }
        return null;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @param {TreeNode} p
   * @param {TreeNode} q
   * @return {TreeNode}
   */
  lowestCommonAncestor(root: TreeNode | null, p: TreeNode, q: TreeNode): TreeNode | null {
    let cur = root;

    while (cur) {
      if (p.val > cur.val && q.val > cur.val) {
        cur = cur.right;
      } else if (p.val < cur.val && q.val < cur.val) {
        cur = cur.left;
      } else {
        return cur;
      }
    }
    return null;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(h)$
- Space complexity: $O(1)$

> Where $h$ is the height of the tree.

## Common Pitfalls

### Ignoring BST Properties

A common mistake is treating this problem like a general binary tree LCA problem. In a BST, values are ordered (left < node < right), which allows us to determine the direction to search based on value comparisons alone. Using a generic DFS approach that checks both subtrees wastes time and ignores the BST structure that makes O(h) solutions possible.

### Incorrect Comparison Logic

When comparing `p` and `q` values against the current node, be careful with the boundary conditions. The LCA is found when the current node's value lies between `p.val` and `q.val` (inclusive). A common bug is using strict inequalities everywhere, which fails when `p` or `q` equals the current node. Remember: if `p.val <= root.val <= q.val` (or vice versa), the current node is the LCA.
