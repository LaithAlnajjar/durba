## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Tree Basics** - Understanding tree structure, nodes, and parent-child relationships
- **Depth-First Search (DFS)** - Recursive and iterative traversal techniques
- **Tree Height Calculation** - Computing the height of a subtree recursively

## 1. Brute Force

### Intuition

For any node in a tree, the longest path that goes **through** it is:

- height of left subtree + height of right subtree

So to find the tree’s diameter, we check this value **for every node**.  
We also compare it with the best diameter found in the left and right subtrees.

### Algorithm

1. If the tree is empty, return `0`.
2. For each node:
   - Compute height of its left subtree.
   - Compute height of its right subtree.
   - Compute diameter through that node = `leftHeight + rightHeight`.
3. Recursively find diameter of left subtree.
4. Recursively find diameter of right subtree.
5. The final diameter for this node is the maximum of:
   - diameter through this node
   - diameter in left subtree
   - diameter in right subtree
6. Return that maximum.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0

        leftHeight = self.maxHeight(root.left)
        rightHeight = self.maxHeight(root.right)
        diameter = leftHeight + rightHeight
        sub = max(self.diameterOfBinaryTree(root.left),
                  self.diameterOfBinaryTree(root.right))
        return max(diameter, sub)

    def maxHeight(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0

        return 1 + max(self.maxHeight(root.left), self.maxHeight(root.right))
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
    public int diameterOfBinaryTree(TreeNode root) {
        if (root == null) {
            return 0;
        }

        int leftHeight = maxHeight(root.left);
        int rightHeight = maxHeight(root.right);
        int diameter = leftHeight + rightHeight;
        int sub = Math.max(diameterOfBinaryTree(root.left),
                           diameterOfBinaryTree(root.right));
        return Math.max(diameter, sub);
    }

    public int maxHeight(TreeNode root) {
        if (root == null) {
            return 0;
        }
        return 1 + Math.max(maxHeight(root.left), maxHeight(root.right));
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number}
   */
  diameterOfBinaryTree(root: TreeNode | null): number {
    if (!root) return 0;

    let leftHeight = this.maxHeight(root.left);
    let rightHeight = this.maxHeight(root.right);
    let diameter = leftHeight + rightHeight;
    let sub = Math.max(this.diameterOfBinaryTree(root.left), this.diameterOfBinaryTree(root.right));
    return Math.max(diameter, sub);
  }

  /**
   * @param {TreeNode} root
   * @return {number}
   */
  maxHeight(root: TreeNode | null): number {
    if (!root) return 0;
    return 1 + Math.max(this.maxHeight(root.left), this.maxHeight(root.right));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 2. Depth First Search

### Intuition

The diameter of a binary tree is the **longest path between any two nodes**.  
This path _must go through some node_, and at that node the path length is:

- (left subtree height) + (right subtree height)

So while doing a DFS to compute heights, we can simultaneously track the
maximum `left + right` seen so far.
This gives the diameter in one pass without recomputing heights.

### Algorithm

1. Use DFS to compute the height of every subtree.
2. For each node during DFS:
   - Recursively get `left` height.
   - Recursively get `right` height.
   - Diameter through this node = `left + right`.
   - Update the global answer with this diameter.
3. Height returned to parent = `1 + max(left, right)`.
4. After DFS finishes, the global answer contains the diameter.

This gives an **O(n)** time solution with a single DFS traversal.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        res = 0

        def dfs(root):
            nonlocal res

            if not root:
                return 0
            left = dfs(root.left)
            right = dfs(root.right)
            res = max(res, left + right)

            return 1 + max(left, right)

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

class Solution {

    public int diameterOfBinaryTree(TreeNode root) {
        int[] res = new int[1];
        dfs(root, res);
        return res[0];
    }

    private int dfs(TreeNode root, int[] res) {
        if (root == null) {
            return 0;
        }
        int left = dfs(root.left, res);
        int right = dfs(root.right, res);
        res[0] = Math.max(res[0], left + right);
        return 1 + Math.max(left, right);
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number}
   */
  diameterOfBinaryTree(root: TreeNode | null): number {
    const res = [0];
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
    const left = this.dfs(root.left, res);
    const right = this.dfs(root.right, res);
    res[0] = Math.max(res[0], left + right);
    return 1 + Math.max(left, right);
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

Recursive DFS is the easiest way to compute diameter, but it uses the call stack.
We can simulate the same behavior **iteratively** using our own stack.

We perform a **post-order traversal**:

- Visit left subtree
- Visit right subtree
- Then process the current node

For each node, we store in a map:

- its **height**
- its **best diameter**

After both children are processed, we can compute:

- `height = 1 + max(leftHeight, rightHeight)`
- `diameter = max(leftHeight + rightHeight, leftDiameter, rightDiameter)`

This means every node is processed exactly once.

### Algorithm

1. Use a stack to simulate DFS.
2. Maintain a map storing `(height, diameter)` for each visited node.
3. For each node:
   - First push its children until you reach the bottom (post-order).
   - When both children are processed, pop the node:
     - Retrieve left and right heights/diameters.
     - Compute `height = 1 + max(leftHeight, rightHeight)` and `diameter = max(leftHeight + rightHeight, leftDiameter, rightDiameter)`.
     - Save these results in the map.
4. The final diameter is the second value stored for the root.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        stack = [root]
        mp = {None: (0, 0)}

        while stack:
            node = stack[-1]

            if node.left and node.left not in mp:
                stack.append(node.left)
            elif node.right and node.right not in mp:
                stack.append(node.right)
            else:
                node = stack.pop()

                leftHeight, leftDiameter = mp[node.left]
                rightHeight, rightDiameter = mp[node.right]

                mp[node] = (1 + max(leftHeight, rightHeight),
                           max(leftHeight + rightHeight, leftDiameter, rightDiameter))

        return mp[root][1]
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
    public int diameterOfBinaryTree(TreeNode root) {
        Map<TreeNode, int[]> mp = new HashMap<>();
        mp.put(null, new int[]{0, 0});
        Stack<TreeNode> stack = new Stack<>();
        stack.push(root);

        while (!stack.isEmpty()) {
            TreeNode node = stack.peek();

            if (node.left != null && !mp.containsKey(node.left)) {
                stack.push(node.left);
            } else if (node.right != null && !mp.containsKey(node.right)) {
                stack.push(node.right);
            } else {
                node = stack.pop();

                int[] leftData = mp.get(node.left);
                int[] rightData = mp.get(node.right);

                int leftHeight = leftData[0], leftDiameter = leftData[1];
                int rightHeight = rightData[0], rightDiameter = rightData[1];

                int height = 1 + Math.max(leftHeight, rightHeight);
                int diameter = Math.max(leftHeight + rightHeight,
                               Math.max(leftDiameter, rightDiameter));

                mp.put(node, new int[]{height, diameter});
            }
        }
        return mp.get(root)[1];
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number}
   */
  diameterOfBinaryTree(root: TreeNode | null): number {
    let stack: TreeNode[] = [root!];
    let mp = new Map<TreeNode | null, number[]>();
    mp.set(null, [0, 0]);

    while (stack.length > 0) {
      let node = stack[stack.length - 1];

      if (node.left && !mp.has(node.left)) {
        stack.push(node.left);
      } else if (node.right && !mp.has(node.right)) {
        stack.push(node.right);
      } else {
        node = stack.pop()!;

        let [leftHeight, leftDiameter] = mp.get(node.left)!;
        let [rightHeight, rightDiameter] = mp.get(node.right)!;

        let height = 1 + Math.max(leftHeight, rightHeight);
        let diameter = Math.max(leftHeight + rightHeight, Math.max(leftDiameter, rightDiameter));

        mp.set(node, [height, diameter]);
      }
    }
    return mp.get(root)![1];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Returning Diameter Instead of Height from DFS

The DFS function must return height (for the parent to use), but update the global diameter. A common mistake is returning the diameter, which breaks the height calculation for ancestors.

```python
# Wrong: return left + right (diameter)
# Correct: return 1 + max(left, right) (height)
```

### Assuming the Longest Path Goes Through the Root

The diameter may pass through any node, not just the root. A solution that only calculates `leftHeight + rightHeight` at the root will fail on trees where the longest path is entirely within a subtree.
