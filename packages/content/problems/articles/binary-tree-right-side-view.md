## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Trees** - Understanding tree node structure and tree traversal concepts
- **Depth First Search (DFS)** - Recursive traversal with depth tracking to identify the first node at each level
- **Breadth First Search (BFS)** - Level-order traversal using a queue to process nodes level by level

## 1. Depth First Search

### Intuition

To see the **right side** of a tree, at each depth we only care about the **first node we encounter when looking from the right**.

If we perform DFS by visiting:

1. **Right child first**, then
2. Left child

…then the **first node we reach at every depth** is the visible right-side node.

We store that node the moment we first reach that depth.

### Algorithm

1. Create an empty list `res` to store the right-side values.
2. Define a `dfs` function that takes a `node` and its `depth`.
3. In the `dfs`:
   - If the `node` is `null` → return.
   - If `depth == len(res)` → this is the first node at this depth → append its value.
   - Recursively visit the right child first.
   - Then recursively visit the left child.
4. Start `dfs` from the root at depth `0`.
5. Return `res`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:
        res = []

        def dfs(node, depth):
            if not node:
                return None
            if depth == len(res):
                res.append(node.val)

            dfs(node.right, depth + 1)
            dfs(node.left, depth + 1)

        dfs(root, 0)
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
    List<Integer> res = new ArrayList<>();

    public List<Integer> rightSideView(TreeNode root) {
        dfs(root, 0);
        return res;
    }

    private void dfs(TreeNode node, int depth) {
        if (node == null) {
            return;
        }

        if (res.size() == depth) {
            res.add(node.val);
        }

        dfs(node.right, depth + 1);
        dfs(node.left, depth + 1);
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number[]}
   */
  rightSideView(root: TreeNode | null): number[] {
    let res: number[] = [];

    function dfs(node: TreeNode | null, depth: number): void {
      if (!node) return;

      if (res.length === depth) {
        res.push(node.val);
      }

      dfs(node.right, depth + 1);
      dfs(node.left, depth + 1);
    }

    dfs(root, 0);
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

In BFS we explore the tree level by level.  
If we look at each level from **left to right**, the **last node we encounter at that level** is the one visible from the right side.

So for every level:

- Traverse all nodes.
- Remember the **rightmost node**.
- Add it to the answer.

### Algorithm

1. If the tree is empty → return an empty list.
2. Initialize a queue with the root.
3. While the queue is not empty:
   - Determine how many nodes are in the current level (`level_size`).
   - For each node in the level:
     - Pop it from the queue.
     - Update `rightmost_node` to this node.
     - Push its left child, then right child (if they exist).
   - After finishing the level, append `rightmost_node`'s value to the result.
4. Return the result list.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:
        res = []
        q = deque([root])

        while q:
            rightSide = None
            qLen = len(q)

            for i in range(qLen):
                node = q.popleft()
                if node:
                    rightSide = node
                    q.append(node.left)
                    q.append(node.right)
            if rightSide:
                res.append(rightSide.val)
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
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        Queue<TreeNode> q = new LinkedList<>();
        q.offer(root);

        while (!q.isEmpty()) {
            TreeNode rightSide = null;
            int qLen = q.size();

            for (int i = 0; i < qLen; i++) {
                TreeNode node = q.poll();
                if (node != null) {
                    rightSide = node;
                    q.offer(node.left);
                    q.offer(node.right);
                }
            }
            if (rightSide != null) {
                res.add(rightSide.val);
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
   * @return {number[]}
   */
  rightSideView(root: TreeNode | null): number[] {
    const res: number[] = [];
    const q = new Queue();

    q.push(root);

    while (!q.isEmpty()) {
      let rightSide: TreeNode | null = null;
      const qLen = q.size();

      for (let i = 0; i < qLen; i++) {
        const node: TreeNode | null = q.pop();
        if (node) {
          rightSide = node;
          q.push(node.left);
          q.push(node.right);
        }
      }
      if (rightSide) {
        res.push(rightSide.val);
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

### Only Traversing Right Children

The rightmost visible node at each level is not always in the right subtree. When the right subtree is shorter than the left, deeper left nodes become visible from the right.

```python
# Wrong: misses left nodes visible at deeper levels
def dfs(node):
    if node:
        res.append(node.val)
        dfs(node.right)  # must also check node.left
```

### Using DFS With Left-First Traversal Without Adjustment

In DFS, if you visit left children before right children, you must update (not just set) the result for each depth. Otherwise, only left-side nodes are captured.

```python
# Wrong with left-first DFS: captures left side, not right
if depth == len(res):
    res.append(node.val)  # never updates if left visited first
```

### Forgetting to Track Level Size in BFS

In BFS, you must process all nodes at the current level before moving to the next. Without tracking the level size, you cannot determine which node is rightmost at each level.
