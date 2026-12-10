## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Trees** - Understanding tree structure, nodes, left/right children, and null nodes
- **Recursion** - Both solutions rely on recursive tree traversal patterns
- **Tree Height Calculation** - Computing the height of a subtree recursively
- **Depth First Search (DFS)** - Postorder traversal for the optimized solution

## 1. Brute Force

### Intuition

A tree is balanced if **every node’s left and right subtree heights differ by at most 1**.

The brute-force approach directly follows the definition:

- For every node, compute the height of its left subtree.
- Compute the height of its right subtree.
- Check if their difference is ≤ 1.
- Recursively repeat this check for all nodes.

### Algorithm

1. If the current node is `null`, the subtree is balanced.
2. Compute:
   - `leftHeight = height(left subtree)`
   - `rightHeight = height(right subtree)`
3. If `abs(leftHeight - rightHeight) > 1`, return `false`.
4. Recursively check if:
   - left subtree is balanced
   - right subtree is balanced
5. If all checks pass, return `true`.

Height function:

- If node is `null` → return `0`
- Otherwise → `1 + max(height(left), height(right))`

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def isBalanced(self, root: Optional[TreeNode]) -> bool:
        if not root:
            return True

        left = self.height(root.left)
        right = self.height(root.right)
        if abs(left - right) > 1:
            return False
        return self.isBalanced(root.left) and self.isBalanced(root.right)

    def height(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0

        return 1 + max(self.height(root.left), self.height(root.right))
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
    public boolean isBalanced(TreeNode root) {
        if (root == null) return true;

        int left = height(root.left);
        int right = height(root.right);
        if (Math.abs(left - right) > 1) return false;
        return isBalanced(root.left) && isBalanced(root.right);
    }

    public int height(TreeNode root) {
        if (root == null) {
            return 0;
        }

        return 1 + Math.max(height(root.left), height(root.right));
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {boolean}
   */
  isBalanced(root: TreeNode | null): boolean {
    if (root === null) return true;

    let left = this.height(root.left);
    let right = this.height(root.right);
    if (Math.abs(left - right) > 1) return false;
    return this.isBalanced(root.left) && this.isBalanced(root.right);
  }

  /**
   * @param {TreeNode} root
   * @return {number}
   */
  height(root: TreeNode | null): number {
    if (root === null) {
      return 0;
    }

    return 1 + Math.max(this.height(root.left), this.height(root.right));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 2. Depth First Search

### Intuition

The brute-force solution wastes time by repeatedly recomputing subtree heights.  
We fix this by doing **one DFS that returns two things at once** for every node:

1. **Is the subtree balanced?** (`True`/`False`)
2. **What is its height?**

This way, each subtree is processed only once.  
If at any node the height difference > 1, we mark it as unbalanced and stop worrying about deeper levels.

### Algorithm

1. Write a DFS function that:
   - Returns `[isBalanced, height]`.
2. For each node:
   - Recursively get results from left and right children.
   - A node is balanced if:
     - Left subtree is balanced
     - Right subtree is balanced
     - Height difference ≤ `1`
3. Height of the current node = `1 + max(leftHeight, rightHeight)`
4. Run DFS on the root and return the `isBalanced` value.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def isBalanced(self, root: Optional[TreeNode]) -> bool:
        def dfs(root):
            if not root:
                return [True, 0]

            left, right = dfs(root.left), dfs(root.right)
            balanced = left[0] and right[0] and abs(left[1] - right[1]) <= 1
            return [balanced, 1 + max(left[1], right[1])]

        return dfs(root)[0]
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

    public boolean isBalanced(TreeNode root) {
        return dfs(root)[0] == 1;
    }

    private int[] dfs(TreeNode root) {
        if (root == null) {
            return new int[]{1, 0};
        }

        int[] left = dfs(root.left);
        int[] right = dfs(root.right);

        boolean balanced = (left[0] == 1 && right[0] == 1) &&
                            (Math.abs(left[1] - right[1]) <= 1);
        int height = 1 + Math.max(left[1], right[1]);

        return new int[]{balanced ? 1 : 0, height};
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {boolean}
   */
  isBalanced(root: TreeNode | null): boolean {
    return this.dfs(root)[0] === 1;
  }

  /**
   * @param {TreeNode} root
   * @return {number[]}
   */
  dfs(root: TreeNode | null): number[] {
    if (!root) {
      return [1, 0];
    }

    const left = this.dfs(root.left);
    const right = this.dfs(root.right);

    const balanced = left[0] === 1 && right[0] === 1 && Math.abs(left[1] - right[1]) <= 1;
    const height = 1 + Math.max(left[1], right[1]);

    return [balanced ? 1 : 0, height];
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

## 3. Iterative DFS

### Intuition

The recursive DFS solution computes height and balance in one postorder traversal.  
This iterative version does **the same thing**, but simulates recursion using a stack.

The idea:

- We must visit each node **after** its children (postorder).
- Once both children of a node are processed, we already know their heights.
- Then we:
  1. Check if the height difference ≤ `1`
  2. Save the node's height (`1 + max(left, right)`)

If any node is unbalanced, return `false` immediately.

### Algorithm

1. Use a stack to simulate postorder traversal.
2. Use a dictionary/map (`depths`) to store the height of each visited node.
3. For each node:
   - Traverse left until possible.
   - When left is done, try right.
   - When both children are done:
     - Get their heights from `depths`.
     - If the difference > `1` → tree is unbalanced → return `false`.
     - Compute current node height and store it.
4. If the traversal completes without violations → return `true`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def isBalanced(self, root):
        stack = []
        node = root
        last = None
        depths = {}

        while stack or node:
            if node:
                stack.append(node)
                node = node.left
            else:
                node = stack[-1]
                if not node.right or last == node.right:
                    stack.pop()
                    left = depths.get(node.left, 0)
                    right = depths.get(node.right, 0)

                    if abs(left - right) > 1:
                        return False

                    depths[node] = 1 + max(left, right)
                    last = node
                    node = None
                else:
                    node = node.right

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
    public boolean isBalanced(TreeNode root) {
        Stack<TreeNode> stack = new Stack<>();
        TreeNode node = root, last = null;
        Map<TreeNode, Integer> depths = new HashMap<>();

        while (!stack.isEmpty() || node != null) {
            if (node != null) {
                stack.push(node);
                node = node.left;
            } else {
                node = stack.peek();
                if (node.right == null || last == node.right) {
                    stack.pop();
                    int left = depths.getOrDefault(node.left, 0);
                    int right = depths.getOrDefault(node.right, 0);
                    if (Math.abs(left - right) > 1) return false;
                    depths.put(node, 1 + Math.max(left, right));
                    last = node;
                    node = null;
                } else {
                    node = node.right;
                }
            }
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {boolean}
   */
  isBalanced(root: TreeNode | null): boolean {
    let stack: TreeNode[] = [];
    let node: TreeNode | null = root,
      last: TreeNode | null = null;
    let depths = new Map<TreeNode | null, number>();

    while (stack.length > 0 || node !== null) {
      if (node !== null) {
        stack.push(node);
        node = node.left;
      } else {
        node = stack[stack.length - 1];
        if (node.right === null || last === node.right) {
          stack.pop();
          let left = depths.get(node.left) || 0;
          let right = depths.get(node.right) || 0;
          if (Math.abs(left - right) > 1) return false;
          depths.set(node, 1 + Math.max(left, right));
          last = node;
          node = null;
        } else {
          node = node.right;
        }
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

### Only Checking the Root Node

A tree is balanced only if every node (not just the root) has subtrees with heights differing by at most 1. Checking only the root misses imbalanced subtrees deeper in the tree.

```python
# Wrong: only checking root's children
return abs(height(root.left) - height(root.right)) <= 1
# Right: recursively check all nodes
return abs(left - right) <= 1 and isBalanced(root.left) and isBalanced(root.right)
```

### Returning Height of 0 for Leaf Nodes

A leaf node has height 1, not 0. Returning 0 for leaves causes off-by-one errors in height calculations. The base case should return 0 only for null nodes.

```python
# Wrong: returning 0 for leaves
if not root.left and not root.right:
    return 0
# Right: null nodes return 0, leaves return 1
if not root:
    return 0
return 1 + max(height(root.left), height(root.right))
```
