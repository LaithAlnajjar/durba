## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Trees** - Understanding tree node structure with left and right children
- **Breadth-First Search (BFS)** - Level-by-level traversal using a queue
- **Depth-First Search (DFS)** - Recursive traversal of tree structures
- **Stack-based Iteration** - Converting recursive DFS to iterative form using an explicit stack

## 1. Breadth First Search

### **Intuition**

To invert (mirror) a binary tree, every node must swap its **left** and **right** children. Using **Breadth-First Search (BFS)**, we process the tree level-by-level:

- Start from the root.
- For each node, **swap** its children.
- Then push the (new) left and right children into the queue.
- Continue until every node has been processed.

This approach ensures that every node is visited exactly once and inverted immediately when encountered.

### **Algorithm**

1. If the tree is empty, return `null`.
2. Initialize a queue and insert the `root` node.
3. While the queue is not empty:
   - Remove the front node.
   - Swap its `left` and `right` children.
   - If the `left` child exists, add it to the queue.
   - If the `right` child exists, add it to the queue.
4. After all nodes are processed, return the `root` as the inverted tree.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if not root:
            return None
        queue = deque([root])
        while queue:
            node = queue.popleft()
            node.left, node.right = node.right, node.left
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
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
    public TreeNode invertTree(TreeNode root) {
        if (root == null) {
            return null;
        }
        Queue<TreeNode> queue = new LinkedList<>();
        queue.offer(root);
        while (!queue.isEmpty()) {
            TreeNode node = queue.poll();
            TreeNode temp = node.left;
            node.left = node.right;
            node.right = temp;
            if (node.left != null) {
                queue.offer(node.left);
            }
            if (node.right != null) {
                queue.offer(node.right);
            }
        }
        return root;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {TreeNode}
   */
  invertTree(root: TreeNode | null): TreeNode | null {
    if (root == null) return null;
    const queue = new Queue([root]);
    while (!queue.isEmpty()) {
      let node: TreeNode = queue.pop();
      [node.left, node.right] = [node.right, node.left];
      if (node.left != null) queue.push(node.left);
      if (node.right != null) queue.push(node.right);
    }
    return root;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Depth First Search

### **Intuition**

Inverting a binary tree means swapping every node’s left and right subtree.  
With **Depth-First Search (DFS)**, we use recursion to invert the tree in a **top-down** manner:

- At each node, **swap** the left and right children.
- Then recursively invert the left subtree.
- Recursively invert the right subtree.

Because every subtree is itself a smaller binary tree, recursion naturally handles this structure.  
The inversion happens during the descent of the recursion, and each subtree becomes correctly mirrored.

### **Algorithm**

1. If the current node is `null`, return `null`.
2. Swap the node's `left` and `right` pointers.
3. Recursively call `dfs` on the new `left` child.
4. Recursively call `dfs` on the new `right` child.
5. Return the current node (now inverted).

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if not root: return None

        root.left, root.right = root.right, root.left

        self.invertTree(root.left)
        self.invertTree(root.right)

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
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;

        TreeNode temp = root.left;
        root.left = root.right;
        root.right = temp;

        invertTree(root.left);
        invertTree(root.right);

        return root;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {TreeNode}
   */
  invertTree(root: TreeNode | null): TreeNode | null {
    if (!root) return null;

    [root.left, root.right] = [root.right, root.left];
    this.invertTree(root.left);
    this.invertTree(root.right);

    return root;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for recursion stack.

## 3. Iterative DFS

### **Intuition**

Iterative DFS inverts a binary tree using an explicit stack instead of recursion.  
The idea is the same as recursive DFS:

- Visit a node.
- Swap its left and right children.
- Continue the process for its children.

But instead of the call stack, we use our own **stack data structure**.

The process is:

1. Push the root into the stack.
2. Pop the top node, **swap its children**.
3. Push its children onto the stack (if they exist).
4. Continue until the stack is empty.

This simulates the recursive DFS in an iterative manner and works well when recursion depth may be too large.

### **Algorithm**

1. If `root` is `null`, return `null`.
2. Initialize a stack with `root`.
3. While stack is not empty:
   - Pop a node.
   - Swap its `left` and `right` pointers.
   - If the `left` child exists, push it to the stack.
   - If the `right` child exists, push it to the stack.
4. Return the `root`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if not root:
            return None
        stack = [root]
        while stack:
            node = stack.pop()
            node.left, node.right = node.right, node.left
            if node.left:
                stack.append(node.left)
            if node.right:
                stack.append(node.right)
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
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        Stack<TreeNode> stack = new Stack<>();
        stack.push(root);
        while (!stack.isEmpty()) {
            TreeNode node = stack.pop();
            TreeNode temp = node.left;
            node.left = node.right;
            node.right = temp;
            if (node.left != null) stack.push(node.left);
            if (node.right != null) stack.push(node.right);
        }
        return root;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {TreeNode}
   */
  invertTree(root: TreeNode | null): TreeNode | null {
    if (!root) return null;
    const stack: TreeNode[] = [root];
    while (stack.length) {
      const node = stack.pop()!;
      [node.left, node.right] = [node.right, node.left];
      if (node.left) stack.push(node.left);
      if (node.right) stack.push(node.right);
    }
    return root;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Not Handling Null Root

Forgetting to check for a null root causes null pointer exceptions. Always return null immediately if the root is null.

### Using Wrong References After Swap

After swapping, `root.left` now points to what was previously `root.right`. When recursing, make sure you're using the correct references for the swapped children.

### Modifying While Traversing Incorrectly

In iterative approaches, ensure you push children to the stack after swapping, not before. Pushing before the swap means you're adding references to positions that will change.
