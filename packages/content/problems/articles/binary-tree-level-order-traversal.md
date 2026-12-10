## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Trees** - Understanding tree node structure with left and right children
- **Depth First Search (DFS)** - Recursive traversal of tree structures
- **Breadth First Search (BFS)** - Level-by-level traversal using a queue
- **Queue Data Structure** - FIFO operations for processing nodes in order

## 1. Depth First Search

### Intuition

Level order traversal means visiting the tree **level by level**, from top to bottom.  
With DFS, instead of using a queue, we use **recursion** and pass the current depth.  
Each time we reach a node:

- If this is the first time visiting this depth, create a new list for that level.
- Add the node's value to the list for that depth.
- Recursively explore left and right children with `depth + 1`.

### Algorithm

1. Maintain an empty list `res` where `res[d]` stores all nodes at depth `d`.
2. Define a recursive function `dfs(node, depth)`:
   - If `node` is `null`, return.
   - If `res` has no list for this depth, append a new empty list.
   - Append the node's value to `res[depth]`.
   - Recurse on `node.left` with `depth + 1`.
   - Recurse on `node.right` with `depth + 1`.
3. Call `dfs(root, 0)`.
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
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        res = []

        def dfs(node, depth):
            if not node:
                return None
            if len(res) == depth:
                res.append([])

            res[depth].append(node.val)
            dfs(node.left, depth + 1)
            dfs(node.right, depth + 1)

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
    List<List<Integer>> res = new ArrayList<>();

    public List<List<Integer>> levelOrder(TreeNode root) {
        dfs(root, 0);
        return res;
    }

    private void dfs(TreeNode node, int depth) {
        if (node == null) {
            return;
        }

        if (res.size() == depth) {
            res.add(new ArrayList<>());
        }

        res.get(depth).add(node.val);
        dfs(node.left, depth + 1);
        dfs(node.right, depth + 1);
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {number[][]}
   */
  levelOrder(root: TreeNode | null): number[][] {
    let res: number[][] = [];

    /**
     * @param {TreeNode} node
     * @param {number} depth
     */
    function dfs(node: TreeNode | null, depth: number): void {
      if (!node) return;

      if (res.length === depth) {
        res.push([]);
      }

      res[depth].push(node.val);
      dfs(node.left, depth + 1);
      dfs(node.right, depth + 1);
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

Level order traversal visits a tree **level by level**, from left to right.  
BFS naturally fits this because it processes nodes in the order they appear using a **queue**.

The idea:

- Push the root into the queue.
- Repeatedly remove nodes from the queue, these form the current level.
- Add their children into the queue, these will form the next level.
- Continue until the queue is empty.

This ensures every node is visited in perfect level-order.

### Algorithm

1. If the tree is empty, return an empty list.
2. Create a queue and push the root.
3. While the queue is not empty:
   - Let `qLen` be the number of nodes currently in the queue (these nodes form one full level).
   - Create an empty list `level`.
   - Repeat `qLen` times:
     - Pop a node from the queue.
     - Add its value to `level`.
     - Push its left and right children if they exist.
   - Append `level` to the result list.
4. Return the result list containing all levels.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        res = []

        q = collections.deque()
        q.append(root)

        while q:
            qLen = len(q)
            level = []
            for i in range(qLen):
                node = q.popleft()
                if node:
                    level.append(node.val)
                    q.append(node.left)
                    q.append(node.right)
            if level:
                res.append(level)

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
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();

        Queue<TreeNode> q = new LinkedList<>();
        q.add(root);

        while (!q.isEmpty()) {
            List<Integer> level = new ArrayList<>();

            for (int i = q.size(); i > 0; i--) {
                TreeNode node = q.poll();
                if (node != null) {
                    level.add(node.val);
                    q.add(node.left);
                    q.add(node.right);
                }
            }
            if (level.size() > 0) {
                res.add(level);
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
   * @return {number[][]}
   */
  levelOrder(root: TreeNode | null): number[][] {
    let res: number[][] = [];
    if (!root) return res;

    const q = new Queue();
    q.push(root);

    while (!q.isEmpty()) {
      let level: number[] = [];

      for (let i = q.size(); i > 0; i--) {
        let node: TreeNode | null = q.pop();
        if (node !== null) {
          level.push(node.val);
          q.push(node.left);
          q.push(node.right);
        }
      }
      if (level.length > 0) {
        res.push(level);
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

### Processing Nodes Individually Instead of by Level

In BFS, you must process all nodes at the current level before moving to the next. A common mistake is to pop nodes one at a time without tracking how many belong to the current level. This causes nodes from different levels to be mixed together in the same output list.

### Not Handling the Empty Tree Case

When the root is `null`, the function should return an empty list. Forgetting this check can lead to null pointer exceptions when attempting to add the root to the queue or access its value.
