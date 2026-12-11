## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Search Tree (BST) Properties** - Understanding that in a BST, left subtree values are smaller and right subtree values are larger than the root
- **Tree Traversal (DFS)** - Ability to traverse binary trees using depth-first search, particularly inorder traversal
- **Inorder Traversal** - Knowing that inorder traversal of a BST produces values in sorted (ascending) order

## 1. Brute Force (DFS)

### Intuition

The most straightforward approach is to compare every pair of nodes in the tree. For each node, we traverse the entire tree to find the minimum absolute difference between this node's value and any other node's value. While simple to understand, this approach doesn't leverage the BST property and results in redundant comparisons.

### Algorithm

1. Define a helper function `dfs(node)` that returns the minimum difference involving any node in the subtree rooted at `node`.
2. For each node visited, call another helper `dfs1(root, node)` that traverses the entire tree and computes the minimum difference between `node` and every other node.
3. Recursively compute the minimum for left and right subtrees.
4. Return the overall minimum difference found.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def minDiffInBST(self, root: Optional[TreeNode]) -> int:
        def dfs(node):
            if not node:
                return float("inf")
            res = dfs1(root, node)
            res = min(res, dfs(node.left))
            res = min(res, dfs(node.right))
            return res

        def dfs1(root, node):
            if not root:
                return float("inf")

            res = float("inf")
            if root != node:
                res = abs(root.val - node.val)
            res = min(res, dfs1(root.left, node))
            res = min(res, dfs1(root.right, node))
            return res

        return dfs(root)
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
    public int minDiffInBST(TreeNode root) {
        return dfs(root, root);
    }

    private int dfs(TreeNode root, TreeNode node) {
        if (node == null) {
            return Integer.MAX_VALUE;
        }
        int res = dfs1(root, node);
        res = Math.min(res, dfs(root, node.left));
        res = Math.min(res, dfs(root, node.right));
        return res;
    }

    private int dfs1(TreeNode root, TreeNode node) {
        if (root == null) {
            return Integer.MAX_VALUE;
        }
        int res = Integer.MAX_VALUE;
        if (root != node) {
            res = Math.abs(root.val - node.val);
        }
        res = Math.min(res, dfs1(root.left, node));
        res = Math.min(res, dfs1(root.right, node));
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number}
   */
  minDiffInBST(root: TreeNode | null): number {
    const dfs = (node: TreeNode | null): number => {
      if (!node) {
        return Infinity;
      }
      let res = dfs1(root, node);
      res = Math.min(res, dfs(node.left));
      res = Math.min(res, dfs(node.right));
      return res;
    };

    const dfs1 = (root: TreeNode | null, node: TreeNode): number => {
      if (!root) {
        return Infinity;
      }
      let res = Infinity;
      if (root !== node) {
        res = Math.abs(root.val - node.val);
      }
      res = Math.min(res, dfs1(root.left, node));
      res = Math.min(res, dfs1(root.right, node));
      return res;
    };

    return dfs(root);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 2. Inorder Traversal

### Intuition

In a BST, an inorder traversal visits nodes in sorted order. The minimum difference between any two nodes must occur between consecutive elements in this sorted sequence. So we perform an inorder traversal to collect all values into an array, then scan through the array to find the minimum difference between adjacent elements.

### Algorithm

1. Perform an inorder traversal (left, root, right) and collect all node values into an array.
2. The array is now sorted in ascending order.
3. Iterate through the array and compute the difference between each pair of adjacent elements.
4. Track and return the minimum difference found.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def minDiffInBST(self, root: Optional[TreeNode]) -> int:
        arr = []

        def dfs(node):
            if not node:
                return
            dfs(node.left)
            arr.append(node.val)
            dfs(node.right)

        dfs(root)
        res = arr[1] - arr[0]
        for i in range(2, len(arr)):
            res = min(res, arr[i] - arr[i - 1])
        return res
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
    public int minDiffInBST(TreeNode root) {
        List<Integer> arr = new ArrayList<>();

        dfs(root, arr);
        int res = arr.get(1) - arr.get(0);
        for (int i = 2; i < arr.size(); i++) {
            res = Math.min(res, arr.get(i) - arr.get(i - 1));
        }
        return res;
    }

    private void dfs(TreeNode node, List<Integer> arr) {
        if (node == null) {
            return;
        }
        dfs(node.left, arr);
        arr.add(node.val);
        dfs(node.right, arr);
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number}
   */
  minDiffInBST(root: TreeNode | null): number {
    const arr: number[] = [];

    const dfs = (node: TreeNode | null): void => {
      if (!node) return;
      dfs(node.left);
      arr.push(node.val);
      dfs(node.right);
    };

    dfs(root);
    let res = arr[1] - arr[0];
    for (let i = 2; i < arr.length; i++) {
      res = Math.min(res, arr[i] - arr[i - 1]);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Inorder Traversal (Space Optimized)

### Intuition

Instead of storing all values in an array and then finding the minimum difference, we can compute the answer during the traversal itself. We keep track of the previously visited node during the inorder walk. At each step, we compare the current node's value with the previous node's value (since they are consecutive in sorted order) and update the minimum difference on the fly.

### Algorithm

1. Maintain a `prev` pointer to track the previously visited node during inorder traversal.
2. Initialize `res` to infinity.
3. Perform inorder traversal:
   - Recurse on the left subtree.
   - If `prev` exists, update `res` with `min(res, current.val - prev.val)`.
   - Set `prev` to the current node.
   - Recurse on the right subtree.
4. Return `res`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def minDiffInBST(self, root: Optional[TreeNode]) -> int:
        prev, res = None, float("inf")

        def dfs(node):
            nonlocal prev, res
            if not node:
                return

            dfs(node.left)
            if prev:
                res = min(res, node.val - prev.val)
            prev = node
            dfs(node.right)

        dfs(root)
        return res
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
    private TreeNode prev = null;
    private int res = Integer.MAX_VALUE;

    public int minDiffInBST(TreeNode root) {
        dfs(root);
        return res;
    }

    private void dfs(TreeNode node) {
        if (node == null) return;

        dfs(node.left);
        if (prev != null) {
            res = Math.min(res, node.val - prev.val);
        }
        prev = node;
        dfs(node.right);
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number}
   */
  minDiffInBST(root: TreeNode | null): number {
    let prev: TreeNode | null = null;
    let res = Infinity;

    const dfs = (node: TreeNode | null): void => {
      if (!node) return;

      dfs(node.left);
      if (prev !== null) {
        res = Math.min(res, node.val - prev.val);
      }
      prev = node;
      dfs(node.right);
    };

    dfs(root);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for recursion stack.

## 4. Iterative DFS (Inorder Traversal)

### Intuition

The recursive inorder traversal can be converted to an iterative version using an explicit stack. This avoids recursion overhead and gives us more control over the traversal. The logic remains the same: we visit nodes in sorted order and compare each node with its predecessor.

### Algorithm

1. Initialize an empty stack and set `cur` to the root. Maintain `prev` to track the previous node.
2. While the stack is not empty or `cur` is not `null`:
   - Push all left descendants of `cur` onto the stack.
   - Pop a node from the stack.
   - If `prev` exists, update the minimum difference.
   - Set `prev` to the current node and move `cur` to the right child.
3. Return the minimum difference found.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def minDiffInBST(self, root: Optional[TreeNode]) -> int:
        stack, prev, res = [], None, float("inf")
        cur = root

        while stack or cur:
            while cur:
                stack.append(cur)
                cur = cur.left

            cur = stack.pop()
            if prev:
                res = min(res, cur.val - prev.val)
            prev = cur
            cur = cur.right

        return res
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
    public int minDiffInBST(TreeNode root) {
        Stack<TreeNode> stack = new Stack<>();
        TreeNode prev = null;
        int res = Integer.MAX_VALUE;
        TreeNode cur = root;

        while (!stack.isEmpty() || cur != null) {
            while (cur != null) {
                stack.push(cur);
                cur = cur.left;
            }

            cur = stack.pop();
            if (prev != null) {
                res = Math.min(res, cur.val - prev.val);
            }
            prev = cur;
            cur = cur.right;
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number}
   */
  minDiffInBST(root: TreeNode | null): number {
    let stack: TreeNode[] = [];
    let prev: TreeNode | null = null;
    let res = Infinity;
    let cur = root;

    while (stack.length > 0 || cur !== null) {
      while (cur !== null) {
        stack.push(cur);
        cur = cur.left;
      }

      cur = stack.pop()!;
      if (prev !== null) {
        res = Math.min(res, cur.val - prev.val);
      }
      prev = cur;
      cur = cur.right;
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 5. Morris Traversal

### Intuition

Morris traversal allows us to perform inorder traversal without using a stack or recursion, achieving O(1) extra space. The idea is to temporarily modify the tree by creating links from predecessor nodes back to their successors, allowing us to navigate the tree without additional memory. We traverse the tree, comparing consecutive values as before.

### Algorithm

1. Initialize `cur` to the root and `prevVal` to track the value of the previous node visited.
2. While `cur` is not `null`:
   - If `cur` has no left child:
     - Process `cur` (compare with `prevVal` and update minimum).
     - Update `prevVal` and move to the right child.
   - Else, find the inorder predecessor (rightmost node in left subtree):
     - If the predecessor's right pointer is `null`, set it to `cur` and move left.
     - If the predecessor's right pointer is `cur`, restore it to `null`, process `cur`, update `prevVal`, and move right.
3. Return the minimum difference found.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def minDiffInBST(self, root: Optional[TreeNode]) -> int:
        prevVal = res = float("inf")
        cur = root

        while cur:
            if not cur.left:
                if prevVal != float("inf"):
                    res = min(res, cur.val - prevVal)
                prevVal = cur.val
                cur = cur.right
            else:
                prev = cur.left
                while prev.right and prev.right != cur:
                    prev = prev.right

                if not prev.right:
                    prev.right = cur
                    cur = cur.left
                else:
                    prev.right = None
                    if prevVal != float("inf"):
                        res = min(res, cur.val - prevVal)
                    prevVal = cur.val
                    cur = cur.right

        return res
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
    public int minDiffInBST(TreeNode root) {
        int prevVal = Integer.MAX_VALUE, res = Integer.MAX_VALUE;
        TreeNode cur = root;

        while (cur != null) {
            if (cur.left == null) {
                if (prevVal != Integer.MAX_VALUE) {
                    res = Math.min(res, cur.val - prevVal);
                }
                prevVal = cur.val;
                cur = cur.right;
            } else {
                TreeNode prev = cur.left;
                while (prev.right != null && prev.right != cur) {
                    prev = prev.right;
                }

                if (prev.right == null) {
                    prev.right = cur;
                    cur = cur.left;
                } else {
                    prev.right = null;
                    if (prevVal != Integer.MAX_VALUE) {
                        res = Math.min(res, cur.val - prevVal);
                    }
                    prevVal = cur.val;
                    cur = cur.right;
                }
            }
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number}
   */
  minDiffInBST(root: TreeNode | null): number {
    let prevVal = Infinity,
      res = Infinity;
    let cur = root;

    while (cur !== null) {
      if (cur.left === null) {
        if (prevVal !== Infinity) {
          res = Math.min(res, cur.val - prevVal);
        }
        prevVal = cur.val;
        cur = cur.right;
      } else {
        let prev = cur.left;
        while (prev.right !== null && prev.right !== cur) {
          prev = prev.right;
        }

        if (prev.right === null) {
          prev.right = cur;
          cur = cur.left;
        } else {
          prev.right = null;
          if (prevVal !== Infinity) {
            res = Math.min(res, cur.val - prevVal);
          }
          prevVal = cur.val;
          cur = cur.right;
        }
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$ extra space.

## Common Pitfalls

### Not Leveraging BST Properties

The most common mistake is treating this as a generic binary tree problem and comparing all pairs of nodes, resulting in O(n^2) time complexity. The BST property guarantees that inorder traversal produces a sorted sequence, so the minimum difference must occur between consecutive elements. Always use inorder traversal to reduce complexity to O(n).

### Comparing Non-Adjacent Elements

In a sorted sequence, the minimum difference is always between adjacent elements. Some implementations incorrectly compare non-adjacent pairs or track global minimum/maximum values instead of the previous node, missing the optimal answer or overcomplicating the solution.
