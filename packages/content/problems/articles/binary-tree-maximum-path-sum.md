## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Tree Structure** - Understanding nodes, left/right children, and tree traversal
- **Depth-First Search (DFS)** - Recursively visiting all nodes in a tree
- **Recursion with Return Values** - Functions that both compute results and return values to parent calls
- **Handling Negative Numbers** - Knowing when to exclude negative contributions from sums
- **Global vs Local State** - Tracking a global maximum while computing local path values

## 1. Depth First Search

### Intuition

For each node, consider it as the **highest point** of a potential path.
A path can pass through a node as:

**left-subtree → node → right-subtree**

So for every node we need two things:

1. **Maximum downward path** from its left child
2. **Maximum downward path** from its right child

A downward path ends at that child and goes only downward (no turning back up).
This is computed using `getMax()`.

Then we compute the best full path through this node:

```
node.val + leftDown + rightDown
```

We try this for **every node** using `DFS` and update the global answer.

### Algorithm

1. Use `DFS` to visit each node.
2. At each node:
   - Compute the max downward path from the left subtree.
   - Compute the max downward path from the right subtree.
   - Update the result with
     `node.val + leftDown + rightDown`
3. The helper `getMax(node)` returns the best downward path:
   - Compute `node.val + max(leftDown, rightDown)`
   - Return `0` if it is negative (since negative paths should be ignored).
4. Return the global maximum path sum.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        res = -float('inf')
        def dfs(root):
            nonlocal res
            if not root:
                return
            left = self.getMax(root.left)
            right = self.getMax(root.right)
            res =max(res, root.val + left + right)
            dfs(root.left)
            dfs(root.right)
        dfs(root)
        return res

    def getMax(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0

        left = self.getMax(root.left)
        right = self.getMax(root.right)
        path = root.val + max(left, right)
        return max(0, path)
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
    int res = Integer.MIN_VALUE;

    public int maxPathSum(TreeNode root) {
        dfs(root);
        return res;
    }

    private int getMax(TreeNode root) {
        if (root == null) return 0;
        int left = getMax(root.left);
        int right = getMax(root.right);
        int path = root.val + Math.max(left, right);
        return Math.max(0, path);
    }

    private void dfs(TreeNode root) {
        if (root == null) return;
        int left = getMax(root.left);
        int right = getMax(root.right);
        res = Math.max(res, root.val + left + right);
        dfs(root.left);
        dfs(root.right);
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number}
   */
  maxPathSum(root: TreeNode | null): number {
    let res = -Infinity;

    function getMax(root: TreeNode | null): number {
      if (!root) return 0;
      let left = getMax(root.left);
      let right = getMax(root.right);
      let path = root.val + Math.max(left, right);
      return Math.max(0, path);
    }

    function dfs(root: TreeNode | null): void {
      if (!root) return;
      let left = getMax(root.left);
      let right = getMax(root.right);
      res = Math.max(res, root.val + left + right);
      dfs(root.left);
      dfs(root.right);
    }

    dfs(root);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 2. Depth First Search (Optimal)

### Intuition

In the maximum path sum problem, a _path_ can start and end anywhere in the tree, but it must go **downward** at each step (parent → child).

For every node, two values matter:

1. **Max Downward Path** starting at this node
   - This path can only go to _one_ side (left or right).
   - Used by the parent to extend the path upward.
   - Computed as:

     ```
     node.val + max(leftDown, rightDown)
     ```

2. **Max Path Through This Node**
   - This can include **both** left and right downward paths:

     ```
     node.val + leftDown + rightDown
     ```
   - This may form the global maximum path.

While computing `DFS`:

- If a downward path sum is negative, we drop it (take `0`), because adding negative values only makes the path worse.
- At each node, update the global maximum using the "path through this node".
- Return the best downward path to the parent.

This ensures each node is visited once — **O(n)** optimal time.

### Algorithm

1. Maintain a global result `res`, initialized with the root’s value.
2. Define `dfs(node)`:
   - If node is `None`, return `0`.
   - Recursively compute:

     ```
     leftMax = dfs(node.left)
     rightMax = dfs(node.right)
     ```
   - Ignore negative downward paths:

     ```
     leftMax = max(leftMax, 0)
     rightMax = max(rightMax, 0)
     ```
   - Update global result with the best path _through_ node:

     ```
     res = max(res, node.val + leftMax + rightMax)
     ```
   - Return the best "extendable" downward path:

     ```
     node.val + max(leftMax, rightMax)
     ```

3. Call `dfs(root)` and return `res`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        res = [root.val]

        def dfs(root):
            if not root:
                return 0

            leftMax = dfs(root.left)
            rightMax = dfs(root.right)
            leftMax = max(leftMax, 0)
            rightMax = max(rightMax, 0)

            res[0] = max(res[0], root.val + leftMax + rightMax)
            return root.val + max(leftMax, rightMax)

        dfs(root)
        return res[0]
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

    public int maxPathSum(TreeNode root) {
        int[] res = new int[]{root.val};
        dfs(root, res);
        return res[0];
    }

    private int dfs(TreeNode root, int[] res) {
        if (root == null) {
            return 0;
        }

        int leftMax = Math.max(dfs(root.left, res), 0);
        int rightMax = Math.max(dfs(root.right, res), 0);

        res[0] = Math.max(res[0], root.val + leftMax + rightMax);
        return root.val + Math.max(leftMax, rightMax);
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number}
   */
  maxPathSum(root: TreeNode | null): number {
    const res = [root!.val];
    this.dfs(root, res);
    return res[0];
  }

  /**
   * @param {TreeNode} root
   * @param {number[]} res
   * @return {number}
   */
  dfs(root: TreeNode | null, res: number[]): number {
    if (root === null) {
      return 0;
    }

    const leftMax = Math.max(this.dfs(root.left, res), 0);
    const rightMax = Math.max(this.dfs(root.right, res), 0);

    res[0] = Math.max(res[0], root.val + leftMax + rightMax);
    return root.val + Math.max(leftMax, rightMax);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Initializing Result to Zero Instead of Negative Infinity

When all node values are negative, the maximum path sum is still negative. Initializing the result to 0 causes incorrect answers for trees with all negative values.

```python
# Wrong: fails for trees like [-3]
res = 0  # should be: res = float('-inf') or root.val
```

### Forgetting to Clamp Negative Subtree Contributions to Zero

A subtree with negative sum should not be included in the path. Failing to take `max(0, subtree_sum)` adds negative values that reduce the total.

```python
# Wrong: includes negative contributions
leftMax = dfs(root.left)  # should be: max(dfs(root.left), 0)
```

### Returning the Full Path Sum Instead of Single-Branch Sum

The recursive function must return only one branch (left OR right) to the parent, not both. Returning `node.val + leftMax + rightMax` allows invalid paths that fork at multiple nodes.

```python
# Wrong: returns both branches (creates invalid forking path)
return node.val + leftMax + rightMax
# Correct: return node.val + max(leftMax, rightMax)
```

### Not Considering Single-Node Paths

A valid path can be just one node. The algorithm must consider `node.val` alone as a potential maximum, especially when both subtrees contribute negative values.

### Confusing Path Sum With Downward Path

The maximum path can go through any node as the "turning point" (left subtree -> node -> right subtree). This is different from paths that only go downward from root to leaf.
