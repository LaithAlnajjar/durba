## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Trees** - Understanding tree structure, nodes, and null children
- **Breadth-First Search (BFS)** - Level-order traversal using a queue to process nodes
- **Depth-First Search (DFS)** - Recursive tree traversal and tracking node indices
- **Queue Data Structure** - FIFO operations for level-by-level tree processing

## 1. Breadth First Search

### Intuition

In a complete binary tree, all nodes are as far left as possible, with no gaps. If we traverse level by level and encounter a null node, all subsequent nodes in the traversal must also be null. If we find any non-null node after a null, the tree is not complete.

### Algorithm

1. Initialize a queue with the root node.
2. Process nodes in BFS order:
   - Dequeue a node and add its left and right children (even if null) to the queue.
   - If the dequeued node is `null`, drain the remaining queue.
   - If any non-null node appears after a `null`, return `false`.
3. Return `true` if the entire queue is processed without finding a non-null after `null`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def isCompleteTree(self, root: Optional[TreeNode]) -> bool:
        q = deque([root])
        while q:
            node = q.popleft()
            if node:
                q.append(node.left)
                q.append(node.right)
            else:
                while q:
                    if q.popleft():
                        return False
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
    public boolean isCompleteTree(TreeNode root) {
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);

        while (!q.isEmpty()) {
            TreeNode node = q.poll();
            if (node != null) {
                q.add(node.left);
                q.add(node.right);
            } else {
                while (!q.isEmpty()) {
                    if (q.poll() != null) {
                        return false;
                    }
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
  isCompleteTree(root: TreeNode | null): boolean {
    const queue = new Queue([root]);

    while (!queue.isEmpty()) {
      const node: TreeNode | null = queue.pop();
      if (node) {
        queue.push(node.left);
        queue.push(node.right);
      } else {
        while (!queue.isEmpty()) {
          if (queue.pop()) {
            return false;
          }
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

## 2. Breadth First Search (Optimal)

### Intuition

This is a cleaner version of the BFS approach. Instead of draining the queue after seeing `null`, we use a flag to track whether a `null` has been seen. If we encounter a non-null node after the flag is set, the tree is incomplete.

### Algorithm

1. Initialize a queue with the root and a boolean flag `nullSeen` = `false`.
2. Process each node from the queue:
   - If the node is non-null and `nullSeen` is `true`, return `false`.
   - If the node is non-null, add both children to the queue.
   - If the node is `null`, set `nullSeen` = `true`.
3. Return `true` after processing all nodes.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def isCompleteTree(self, root: Optional[TreeNode]) -> bool:
        q = deque([root])
        nullSeen = False
        while q:
            node = q.popleft()
            if node:
                if nullSeen:
                    return False
                q.append(node.left)
                q.append(node.right)
            else:
                nullSeen = True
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
    public boolean isCompleteTree(TreeNode root) {
        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);
        boolean nullSeen = false;

        while (!q.isEmpty()) {
            TreeNode node = q.poll();
            if (node != null) {
                if (nullSeen) return false;
                q.add(node.left);
                q.add(node.right);
            } else {
                nullSeen = true;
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
  isCompleteTree(root: TreeNode | null): boolean {
    const queue = new Queue([root]);
    let nullSeen = false;

    while (!queue.isEmpty()) {
      const node: TreeNode | null = queue.pop();
      if (node) {
        if (nullSeen) return false;
        queue.push(node.left);
        queue.push(node.right);
      } else {
        nullSeen = true;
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

## 3. Depth First Search (Two Pass)

### Intuition

A complete binary tree with `n` nodes has a specific property: if we number nodes starting from 0 (root) where a node at index `i` has children at 2`i`+1 and 2`i`+2, then every node's index must be less than `n`. First count all nodes, then verify that no node has an index >= `n`.

### Algorithm

1. First pass: Count the total number of nodes in the tree using DFS.
2. Second pass: Perform DFS with indices, starting from (root, 0).
   - If a node is `null`, return `true`.
   - If a node's index >= total count, return `false` (gap exists).
   - Recursively check left child (index 2`i`+1) and right child (index 2`i`+2).
3. Return `true` if all nodes pass the index check.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def isCompleteTree(self, root: Optional[TreeNode]) -> bool:
        def dfs(node, index, n):
            if not node:
                return True
            if index >= n:
                return False

            left = dfs(node.left, 2 * index + 1, n)
            right = dfs(node.right, 2 * index + 2, n)
            return left and right

        def countNodes(node):
            if not node:
                return 0
            return 1 + countNodes(node.left) + countNodes(node.right)

        n = countNodes(root)
        return dfs(root, 0, n)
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
    private int countNodes(TreeNode root) {
        if (root == null) return 0;
        return 1 + countNodes(root.left) + countNodes(root.right);
    }

    private boolean dfs(TreeNode node, int index, int n) {
        if (node == null) return true;
        if (index >= n) return false;
        return dfs(node.left, 2 * index + 1, n) && dfs(node.right, 2 * index + 2, n);
    }

    public boolean isCompleteTree(TreeNode root) {
        int n = countNodes(root);
        return dfs(root, 0, n);
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {boolean}
   */
  isCompleteTree(root: TreeNode | null): boolean {
    const countNodes = (node: TreeNode | null): number => {
      if (!node) return 0;
      return 1 + countNodes(node.left) + countNodes(node.right);
    };

    const dfs = (node: TreeNode | null, index: number, n: number): boolean => {
      if (!node) return true;
      if (index >= n) return false;
      return dfs(node.left, 2 * index + 1, n) && dfs(node.right, 2 * index + 2, n);
    };

    const n = countNodes(root);
    return dfs(root, 0, n);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for recursion stack.

## 4. Depth First Search (Optimal)

### Intuition

We can verify completeness in a single DFS pass by tracking the tree's height and whether we have seen a "short" path (one that ends before the maximum depth). In a complete tree, all paths to null nodes at the deepest level must appear before any paths ending one level higher, when traversing left to right.

### Algorithm

1. Track the tree height (initialized to 0) and a flag `nullSeen` (for detecting gaps).
2. Perform DFS, tracking the current height:
   - When reaching a `null` node, set `treeHgt` if not set.
   - If the `null` is at height (`treeHgt` - 1), mark `nullSeen` = `true`.
   - If the `null` is at `treeHgt` after `nullSeen` is `true`, return `false` (gap detected).
3. Recursively check left then right children.
4. Return `true` if no gaps are detected.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def isCompleteTree(self, root: Optional[TreeNode]) -> bool:
        treeHgt = 0
        nullSeen = False

        def dfs(node, hgt):
            nonlocal treeHgt, nullSeen
            if not node:
                if treeHgt == 0:
                    treeHgt = hgt
                elif hgt == treeHgt - 1:
                    nullSeen = True
                elif hgt != treeHgt:
                    return False
                return not (hgt == treeHgt and nullSeen)

            return dfs(node.left, hgt + 1) and dfs(node.right, hgt + 1)

        return dfs(root, 0)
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
    private int treeHgt = 0;
    private boolean nullSeen = false;

    private boolean dfs(TreeNode node, int hgt) {
        if (node == null) {
            if (treeHgt == 0) {
                treeHgt = hgt;
            } else if (hgt == treeHgt - 1) {
                nullSeen = true;
            } else if (hgt != treeHgt) {
                return false;
            }
            return !(hgt == treeHgt && nullSeen);
        }

        return dfs(node.left, hgt + 1) && dfs(node.right, hgt + 1);
    }

    public boolean isCompleteTree(TreeNode root) {
        return dfs(root, 0);
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {boolean}
   */
  isCompleteTree(root: TreeNode | null): boolean {
    let treeHgt = 0;
    let nullSeen = false;

    const dfs = (node: TreeNode | null, hgt: number): boolean => {
      if (!node) {
        if (treeHgt === 0) {
          treeHgt = hgt;
        } else if (hgt === treeHgt - 1) {
          nullSeen = true;
        } else if (hgt !== treeHgt) {
          return false;
        }
        return !(hgt === treeHgt && nullSeen);
      }

      return dfs(node.left, hgt + 1) && dfs(node.right, hgt + 1);
    };

    return dfs(root, 0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for recursion stack.

## Common Pitfalls

### Not Adding Null Children to Queue

When using BFS, both left and right children must be added to the queue even if they are null. Skipping null children prevents detection of gaps in the tree, since the null marker is needed to identify when a non-null node appears after a gap.

```python
# Wrong: only adds non-null children
if node.left:
    q.append(node.left)
# Correct: always add both children
q.append(node.left)
q.append(node.right)
```

### Checking Only Immediate Children for Completeness

A tree can have a missing left child but present right child, which violates completeness. Simply checking if both children exist misses cases where a null appears in the middle of a level.

```python
# Wrong: only checks current node's children
if node.left is None and node.right is not None:
    return False
# Correct: track if any null seen, then check for non-null after
if node and nullSeen:
    return False
```

### Wrong Index Formula in DFS Approach

When using array-based indexing (root at 0, children at 2i+1 and 2i+2), using incorrect formulas causes false positives. A common mistake is using 2i and 2i+1, which corresponds to 1-indexed arrays instead of 0-indexed.

```python
# Wrong: 1-indexed formula with 0-indexed array
left_child = 2 * index
right_child = 2 * index + 1
# Correct: 0-indexed formula
left_child = 2 * index + 1
right_child = 2 * index + 2
```
