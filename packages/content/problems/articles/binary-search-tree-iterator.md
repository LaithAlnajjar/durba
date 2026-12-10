## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Search Tree Properties** - Understanding that inorder traversal yields sorted elements
- **Inorder Tree Traversal** - Both recursive and iterative implementations
- **Stack Data Structure** - Used to simulate recursion for space-efficient iterative traversal

## 1. Flattening the BST (DFS)

### Intuition

The simplest approach is to perform an inorder traversal of the BST upfront and store all values in an array. Since inorder traversal of a BST visits nodes in ascending order, the array will be sorted. Then, `next()` simply returns the next element from the array, and `hasNext()` checks if there are more elements remaining.

### Algorithm

1. In the constructor, perform a recursive inorder DFS traversal of the tree.
2. Store each visited node's value in an array.
3. Maintain an iterator pointer starting at index `0`.
4. For `next()`, return the value at the current pointer and increment it.
5. For `hasNext()`, check if the pointer is less than the array length.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class BSTIterator:

    def __init__(self, root: Optional[TreeNode]):
        self.arr = []
        self.itr = 0

        def dfs(node):
            if not node:
                return
            dfs(node.left)
            self.arr.append(node.val)
            dfs(node.right)

        dfs(root)

    def next(self) -> int:
        val = self.arr[self.itr]
        self.itr += 1
        return val

    def hasNext(self) -> bool:
        return self.itr < len(self.arr)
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
public class BSTIterator {
    private List<Integer> arr;
    private int itr;

    public BSTIterator(TreeNode root) {
        arr = new ArrayList<>();
        itr = 0;
        dfs(root);
    }

    private void dfs(TreeNode node) {
        if (node == null) {
            return;
        }
        dfs(node.left);
        arr.add(node.val);
        dfs(node.right);
    }

    public int next() {
        return arr.get(itr++);
    }

    public boolean hasNext() {
        return itr < arr.size();
    }
}
```

```typescript
class BSTIterator {
  private arr: number[];
  private itr: number;

  /**
   * @constructor
   * @param {TreeNode} root
   */
  constructor(root: TreeNode | null) {
    this.arr = [];
    this.itr = 0;

    const dfs = (node: TreeNode | null): void => {
      if (!node) {
        return;
      }
      dfs(node.left);
      this.arr.push(node.val);
      dfs(node.right);
    };

    dfs(root);
  }

  /**
   * @return {number}
   */
  next(): number {
    return this.arr[this.itr++];
  }

  /**
   * @return {boolean}
   */
  hasNext(): boolean {
    return this.itr < this.arr.length;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(n)$ time for initialization.
  - $O(1)$ time for each $next()$ and $hasNext()$ function call.
- Space complexity: $O(n)$

## 2. Flatten the BST (Iterative DFS)

### Intuition

This is the same approach as the recursive version, but implemented iteratively using an explicit stack. We simulate the recursion by pushing nodes onto the stack, going left as far as possible, then processing nodes and going right. The result is the same sorted array of values.

### Algorithm

1. In the constructor, use a stack to perform iterative inorder traversal.
2. Push nodes onto the stack while going left, then pop and add to the array, then go right.
3. Store all values in an array and maintain an iterator pointer.
4. For `next()`, return the value at the current pointer and increment it.
5. For `hasNext()`, check if the pointer is less than the array length.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class BSTIterator:

    def __init__(self, root: Optional[TreeNode]):
        self.arr = []
        self.itr = 0

        stack = []
        while root or stack:
            while root:
                stack.append(root)
                root = root.left
            root = stack.pop()
            self.arr.append(root.val)
            root = root.right

    def next(self) -> int:
        val = self.arr[self.itr]
        self.itr += 1
        return val

    def hasNext(self) -> bool:
        return self.itr < len(self.arr)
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
public class BSTIterator {
    private List<Integer> arr;
    private int itr;

    public BSTIterator(TreeNode root) {
        arr = new ArrayList<>();
        itr = 0;
        Stack<TreeNode> stack = new Stack<>();
        while (root != null || !stack.isEmpty()) {
            while (root != null) {
                stack.push(root);
                root = root.left;
            }
            root = stack.pop();
            arr.add(root.val);
            root = root.right;
        }
    }

    public int next() {
        return arr.get(itr++);
    }

    public boolean hasNext() {
        return itr < arr.size();
    }
}
```

```typescript
class BSTIterator {
  private arr: number[];
  private itr: number;

  /**
   * @constructor
   * @param {TreeNode} root
   */
  constructor(root: TreeNode | null) {
    this.arr = [];
    this.itr = 0;

    let stack: TreeNode[] = [];
    while (root || stack.length) {
      while (root) {
        stack.push(root);
        root = root.left;
      }
      root = stack.pop()!;
      this.arr.push(root.val);
      root = root.right;
    }
  }

  /**
   * @return {number}
   */
  next(): number {
    return this.arr[this.itr++];
  }

  /**
   * @return {boolean}
   */
  hasNext(): boolean {
    return this.itr < this.arr.length;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(n)$ time for initialization.
  - $O(1)$ time for each $next()$ and $hasNext()$ function call.
- Space complexity: $O(n)$

## 3. Iterative DFS - I

### Intuition

Instead of flattening the entire tree upfront, we can save memory by only keeping track of the path from the root to the current position. We initialize the stack with all nodes along the leftmost path. When `next()` is called, we pop the top node, and if it has a right child, we push all nodes along the leftmost path of the right subtree. This way, the stack always contains the ancestors needed to continue the traversal.

### Algorithm

1. In the constructor, push all nodes from root to the leftmost leaf onto the stack.
2. For `next()`, pop the top node from the stack as the result.
3. If the popped node has a right child, push all nodes from the right child down to its leftmost descendant.
4. Return the popped node's value.
5. For `hasNext()`, return true if the stack is not empty.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class BSTIterator:

    def __init__(self, root: Optional[TreeNode]):
        self.stack = []
        while root:
            self.stack.append(root)
            root = root.left

    def next(self) -> int:
        res = self.stack.pop()
        cur = res.right
        while cur:
            self.stack.append(cur)
            cur = cur.left
        return res.val

    def hasNext(self) -> bool:
        return bool(self.stack)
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
public class BSTIterator {
    private Stack<TreeNode> stack;

    public BSTIterator(TreeNode root) {
        stack = new Stack<>();
        while (root != null) {
            stack.push(root);
            root = root.left;
        }
    }

    public int next() {
        TreeNode res = stack.pop();
        TreeNode cur = res.right;
        while (cur != null) {
            stack.push(cur);
            cur = cur.left;
        }
        return res.val;
    }

    public boolean hasNext() {
        return !stack.isEmpty();
    }
}
```

```typescript
class BSTIterator {
  private stack: TreeNode[];

  /**
   * @constructor
   * @param {TreeNode} root
   */
  constructor(root: TreeNode | null) {
    this.stack = [];
    while (root) {
      this.stack.push(root);
      root = root.left;
    }
  }

  /**
   * @return {number}
   */
  next(): number {
    let res = this.stack.pop()!;
    let cur = res.right;
    while (cur) {
      this.stack.push(cur);
      cur = cur.left;
    }
    return res.val;
  }

  /**
   * @return {boolean}
   */
  hasNext(): boolean {
    return this.stack.length > 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ in average for each function call.
- Space complexity: $O(h)$

> Where $n$ is the number of nodes and $h$ is the height of the given tree.

## 4. Iterative DFS - II

### Intuition

This is a slight variation of the previous approach. Instead of initializing the stack in the constructor, we defer the leftward traversal to the `next()` method. We keep a pointer to the current node and only push nodes onto the stack when `next()` is called. This makes the constructor `O(1)` but the logic is essentially the same.

### Algorithm

1. In the constructor, store the root as the current node and initialize an empty stack.
2. For `next()`, push all nodes from the current node down to its leftmost descendant onto the stack.
3. Pop the top node from the stack, set the current node to its right child.
4. Return the popped node's value.
5. For `hasNext()`, return true if either the current node is not null or the stack is not empty.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class BSTIterator:

    def __init__(self, root: Optional[TreeNode]):
        self.cur = root
        self.stack = []

    def next(self) -> int:
        while self.cur:
            self.stack.append(self.cur)
            self.cur = self.cur.left

        node = self.stack.pop()
        self.cur = node.right
        return node.val

    def hasNext(self) -> bool:
        return bool(self.cur) or bool(self.stack)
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
public class BSTIterator {
    private TreeNode cur;
    private Stack<TreeNode> stack;

    public BSTIterator(TreeNode root) {
        cur = root;
        stack = new Stack<>();
    }

    public int next() {
        while (cur != null) {
            stack.push(cur);
            cur = cur.left;
        }

        TreeNode node = stack.pop();
        cur = node.right;
        return node.val;
    }

    public boolean hasNext() {
        return cur != null || !stack.isEmpty();
    }
}
```

```typescript
class BSTIterator {
  private cur: TreeNode | null;
  private stack: TreeNode[];

  /**
   * @constructor
   * @param {TreeNode} root
   */
  constructor(root: TreeNode | null) {
    this.cur = root;
    this.stack = [];
  }

  /**
   * @return {number}
   */
  next(): number {
    while (this.cur) {
      this.stack.push(this.cur);
      this.cur = this.cur.left;
    }

    let node = this.stack.pop()!;
    this.cur = node.right;
    return node.val;
  }

  /**
   * @return {boolean}
   */
  hasNext(): boolean {
    return this.cur !== null || this.stack.length > 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ in average for each function call.
- Space complexity: $O(h)$

> Where $n$ is the number of nodes and $h$ is the height of the given tree.

## Common Pitfalls

### Using Preorder or Postorder Instead of Inorder

BST iterator must return elements in ascending order, which requires inorder traversal (left, root, right). Using preorder or postorder traversal produces elements in the wrong order.

### Forgetting to Traverse the Right Subtree After Popping

When using the stack-based approach, after popping a node and returning its value, you must push the leftmost path of its right subtree onto the stack. Forgetting this step causes right subtrees to be skipped entirely.

```python
# Wrong: just pop and return
node = stack.pop()
return node.val

# Correct: also handle right subtree
node = stack.pop()
cur = node.right
while cur:
    stack.append(cur)
    cur = cur.left
return node.val
```

### Incorrect hasNext() Implementation

The `hasNext()` method must return `True` if there are more elements to iterate. For the stack-based approach, this means checking if either the stack is non-empty OR the current pointer is not null (depending on the implementation variant).
