## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Trees** - Understanding tree structure with left and right children
- **Tree Traversal (DFS/BFS)** - Visiting nodes recursively or iteratively using stacks/queues
- **Recursion** - Comparing subtrees and handling base cases with null nodes

## 1. Depth First Search

### Intuition

Two trees are flip equivalent if we can make them identical by swapping the left and right children of some nodes. At each node, the subtrees either match directly (left with left, right with right) or match when flipped (left with right, right with left). We recursively check both possibilities.

### Algorithm

1. Base case: If either node is `null`, return `true` only if both are `null`.
2. If the values of the two nodes differ, return `false`.
3. Recursively check two scenarios:
   - No flip: left subtrees match AND right subtrees match.
   - Flip: left of tree1 matches right of tree2 AND right of tree1 matches left of tree2.
4. Return `true` if either scenario succeeds.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def flipEquiv(self, root1: Optional[TreeNode], root2: Optional[TreeNode]) -> bool:
        if not root1 or not root2:
            return not root1 and not root2
        if root1.val != root2.val:
            return False

        return (
                self.flipEquiv(root1.left, root2.left) and
                self.flipEquiv(root1.right, root2.right) or
                self.flipEquiv(root1.left, root2.right) and
                self.flipEquiv(root1.right, root2.left)
            )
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
    public boolean flipEquiv(TreeNode root1, TreeNode root2) {
        if (root1 == null || root2 == null)
            return root1 == null && root2 == null;
        if (root1.val != root2.val)
            return false;

        return (flipEquiv(root1.left, root2.left) &&
                flipEquiv(root1.right, root2.right) ||
                flipEquiv(root1.left, root2.right) &&
                flipEquiv(root1.right, root2.left));
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root1
   * @param {TreeNode} root2
   * @return {boolean}
   */
  flipEquiv(root1: TreeNode | null, root2: TreeNode | null): boolean {
    if (!root1 || !root2) return !root1 && !root2;
    if (root1.val !== root2.val) return false;

    return (
      (this.flipEquiv(root1.left, root2.left) && this.flipEquiv(root1.right, root2.right)) ||
      (this.flipEquiv(root1.left, root2.right) && this.flipEquiv(root1.right, root2.left))
    );
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for recursion stack.

## 2. Breadth First Search

### Intuition

We can solve this iteratively using a queue to process node pairs level by level. For each pair of nodes, we check if their values match. Then we determine whether to compare children directly or in flipped order by checking which pairing makes the left children's values match.

### Algorithm

1. Initialize a queue with the pair `(root1, root2)`.
2. While the queue is not empty:
   - Dequeue a pair of nodes.
   - If either is `null`, check that both are `null`. If not, return `false`.
   - If their values differ, return `false`.
   - Determine child pairing: if both left children exist and have equal values, or both are `null`, pair children directly. Otherwise, pair them in flipped order.
   - Enqueue the appropriate child pairs.
3. Return `true` if all pairs are processed successfully.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def flipEquiv(self, root1: Optional[TreeNode], root2: Optional[TreeNode]) -> bool:
        q = deque([(root1, root2)])

        while q:
            node1, node2 = q.popleft()
            if not node1 or not node2:
                if node1 != node2:
                    return False
                continue

            if node1.val != node2.val:
                return False

            if ((node1.right and node2.right and
                 node1.right.val == node2.right.val) or
                (not node1.right and not node2.right)
            ):
                q.append((node1.left, node2.left))
                q.append((node1.right, node2.right))
            else:
                q.append((node1.left, node2.right))
                q.append((node1.right, node2.left))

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
    public boolean flipEquiv(TreeNode root1, TreeNode root2) {
        Queue<TreeNode[]> q = new LinkedList<>();
        q.offer(new TreeNode[]{root1, root2});

        while (!q.isEmpty()) {
            TreeNode[] pair = q.poll();
            TreeNode node1 = pair[0], node2 = pair[1];

            if (node1 == null || node2 == null) {
                if (node1 != node2) return false;
                continue;
            }

            if (node1.val != node2.val) return false;

            if ((node1.left != null && node2.left != null &&
                 node1.left.val == node2.left.val) ||
                (node1.left == null && node2.left == null)) {
                q.offer(new TreeNode[]{node1.left, node2.left});
                q.offer(new TreeNode[]{node1.right, node2.right});
            } else {
                q.offer(new TreeNode[]{node1.left, node2.right});
                q.offer(new TreeNode[]{node1.right, node2.left});
            }
        }

        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root1
   * @param {TreeNode} root2
   * @return {boolean}
   */
  flipEquiv(root1: TreeNode | null, root2: TreeNode | null): boolean {
    let q = new Queue([[root1, root2]]);

    while (!q.isEmpty()) {
      let [node1, node2]: (TreeNode | null)[] = q.pop();

      if (!node1 || !node2) {
        if (node1 !== node2) return false;
        continue;
      }

      if (node1.val !== node2.val) return false;

      if (
        (node1.left && node2.left && node1.left.val === node2.left.val) ||
        (!node1.left && !node2.left)
      ) {
        q.push([node1.left, node2.left]);
        q.push([node1.right, node2.right]);
      } else {
        q.push([node1.left, node2.right]);
        q.push([node1.right, node2.left]);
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

## 3. Iterative DFS

### Intuition

This is the iterative version of the recursive DFS approach, using an explicit stack instead of the call stack. We process node pairs from the stack, checking values and pushing child pairs in the appropriate order (direct or flipped).

### Algorithm

1. Initialize a stack with the pair `(root1, root2)`.
2. While the stack is not empty:
   - Pop a pair of nodes.
   - If either is `null`, verify both are `null`. If not, return `false`.
   - If their values differ, return `false`.
   - Determine child pairing: if left children match (both `null` or same value), push direct pairs. Otherwise, push flipped pairs.
3. Return `true` if all pairs are processed successfully.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def flipEquiv(self, root1: Optional[TreeNode], root2: Optional[TreeNode]) -> bool:
        stack = [(root1, root2)]

        while stack:
            node1, node2 = stack.pop()

            if not node1 or not node2:
                if node1 != node2:
                    return False
                continue

            if node1.val != node2.val:
                return False

            if ((node1.left and node2.left and
                 node1.left.val == node2.left.val) or
                (not node1.left and not node2.left)
            ):
                stack.append((node1.left, node2.left))
                stack.append((node1.right, node2.right))
            else:
                stack.append((node1.left, node2.right))
                stack.append((node1.right, node2.left))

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
    public boolean flipEquiv(TreeNode root1, TreeNode root2) {
        Stack<TreeNode[]> stack = new Stack<>();
        stack.push(new TreeNode[]{root1, root2});

        while (!stack.isEmpty()) {
            TreeNode[] pair = stack.pop();
            TreeNode node1 = pair[0], node2 = pair[1];

            if (node1 == null || node2 == null) {
                if (node1 != node2) return false;
                continue;
            }

            if (node1.val != node2.val) return false;

            if ((node1.left != null && node2.left != null &&
                 node1.left.val == node2.left.val) ||
                (node1.left == null && node2.left == null)) {
                stack.push(new TreeNode[]{node1.left, node2.left});
                stack.push(new TreeNode[]{node1.right, node2.right});
            } else {
                stack.push(new TreeNode[]{node1.left, node2.right});
                stack.push(new TreeNode[]{node1.right, node2.left});
            }
        }

        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root1
   * @param {TreeNode} root2
   * @return {boolean}
   */
  flipEquiv(root1: TreeNode | null, root2: TreeNode | null): boolean {
    let stack: (TreeNode | null)[][] = [[root1, root2]];

    while (stack.length > 0) {
      let [node1, node2] = stack.pop()!;

      if (!node1 || !node2) {
        if (node1 !== node2) return false;
        continue;
      }

      if (node1.val !== node2.val) return false;

      if (
        (node1.left && node2.left && node1.left.val === node2.left.val) ||
        (!node1.left && !node2.left)
      ) {
        stack.push([node1.left, node2.left]);
        stack.push([node1.right, node2.right]);
      } else {
        stack.push([node1.left, node2.right]);
        stack.push([node1.right, node2.left]);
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

### Forgetting to Check Both Flip Orderings

A common mistake is only checking if the trees match directly without considering the flipped case. The problem allows flipping at any node, so you must check both scenarios: (1) left matches left AND right matches right, OR (2) left matches right AND right matches left. Missing either case will produce incorrect results.

### Incorrect Null Handling in Base Cases

When comparing nodes, both null checks must be handled carefully. If only one node is null (but not both), the trees cannot be equivalent. Returning `true` when only one is null, or forgetting to handle the case where both are null, leads to incorrect behavior.

### Not Checking Node Values Before Recursing

Before exploring children, you must verify that the current nodes have the same value. Skipping this check and directly comparing children can cause false positives when nodes at the same position have different values but happen to have structurally similar subtrees.
