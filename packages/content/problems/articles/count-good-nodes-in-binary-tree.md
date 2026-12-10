## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Trees** - Understanding tree node structures with left and right children
- **Depth First Search (DFS)** - Traversing trees recursively while passing state (max value) down each path
- **Breadth First Search (BFS)** - Level-order traversal using a queue with associated path information

## 1. Depth First Search

### Intuition

A node is “good” if on the path from the root to that node, **no earlier node has a value greater than it**.  
So while traversing the tree, we just need to carry the **maximum value seen so far** on the current path.

If the current node’s value ≥ that maximum → it is a good node.

### Algorithm

1. Start DFS from the root and store the root's value as the current `maxSoFar`.
2. At each node:
   - If `node.val >= maxSoFar`, count it as a good node.
   - Update `maxSoFar = max(maxSoFar, node.val)`.
3. Recursively explore:
   - Left child with updated `maxSoFar`
   - Right child with updated `maxSoFar`
4. Sum the counts from left and right and return the total.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def goodNodes(self, root: TreeNode) -> int:

        def dfs(node, maxVal):
            if not node:
                return 0

            res = 1 if node.val >= maxVal else 0
            maxVal = max(maxVal, node.val)
            res += dfs(node.left, maxVal)
            res += dfs(node.right, maxVal)
            return res

        return dfs(root, root.val)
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

    public int goodNodes(TreeNode root) {
        return dfs(root, root.val);
    }

    private int dfs(TreeNode node, int maxVal) {
        if (node == null) {
            return 0;
        }

        int res = (node.val >= maxVal) ? 1 : 0;
        maxVal = Math.max(maxVal, node.val);
        res += dfs(node.left, maxVal);
        res += dfs(node.right, maxVal);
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
  goodNodes(root: TreeNode | null): number {
    return this.dfs(root, root!.val);
  }

  /**
   * @param {TreeNode} node
   * @param {number} maxVal
   * @return {number}
   */
  dfs(node: TreeNode | null, maxVal: number): number {
    if (!node) {
      return 0;
    }

    let res = node.val >= maxVal ? 1 : 0;
    maxVal = Math.max(maxVal, node.val);
    res += this.dfs(node.left, maxVal);
    res += this.dfs(node.right, maxVal);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Breadth First Search

### Intuition

A node is “good” if along the path from the root to that node, **no earlier node has a value greater than it**.  
Using BFS, we can traverse level by level while carrying the **maximum value seen so far** for each path.  
Whenever we visit a node, we compare its value with that max — if it's greater or equal, this node is good.

Each child inherits the updated maximum of its own path.

### Algorithm

1. Use a queue that stores pairs: `(node, maxSoFarOnPath)`.
2. Start by pushing `(root, -infinity)` into the queue.
3. While the queue is not empty:
   - Pop one `(node, maxVal)`.
   - If `node.val >= maxVal`, increase the good-node count.
   - For each child:
     - Push `(child, max(maxVal, node.val))` into the queue.
4. Return the total count.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def goodNodes(self, root: TreeNode) -> int:
        res = 0
        q = deque()

        q.append((root,-float('inf')))

        while q:
            node,maxval = q.popleft()
            if node.val >= maxval:
                res += 1

            if node.left:
                q.append((node.left,max(maxval,node.val)))

            if node.right:
                q.append((node.right,max(maxval,node.val)))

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
    public int goodNodes(TreeNode root) {
        int res = 0;
        Queue<Pair<TreeNode, Integer>> q = new LinkedList<>();
        q.offer(new Pair<>(root, Integer.MIN_VALUE));

        while (!q.isEmpty()) {
            Pair<TreeNode, Integer> pair = q.poll();
            TreeNode node = pair.getKey();
            int maxval = pair.getValue();
            if (node.val >= maxval) {
                res++;
            }
            if (node.left != null) {
                q.offer(new Pair<>(node.left, Math.max(maxval, node.val)));
            }
            if (node.right != null) {
                q.offer(new Pair<>(node.right, Math.max(maxval, node.val)));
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
  goodNodes(root: TreeNode | null): number {
    let res = 0;
    let q = new Queue();
    q.push([root, -Infinity]);

    while (!q.isEmpty()) {
      let [node, maxval]: [TreeNode, number] = q.pop();
      if (node.val >= maxval) {
        res++;
      }
      if (node.left) {
        q.push([node.left, Math.max(maxval, node.val)]);
      }
      if (node.right) {
        q.push([node.right, Math.max(maxval, node.val)]);
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Using Strictly Greater Than Instead of Greater Than or Equal

A node is "good" if its value is greater than OR EQUAL to all ancestors. Using `node.val > maxVal` instead of `node.val >= maxVal` causes the root and equal-valued paths to be missed.

### Initializing maxVal Too High

Starting with `maxVal = 0` or `maxVal = root.val` can cause issues with negative values. Initialize with negative infinity or the root's value to correctly count the root as a good node.

```python
# Wrong: misses root if root.val < 0
dfs(root, 0)

# Correct: root is always good
dfs(root, float('-inf'))
```

### Sharing maxVal Across Sibling Subtrees

The maximum value must be tracked per-path, not globally. Updating a shared variable instead of passing the new max to each recursive call causes incorrect comparisons across different branches.
