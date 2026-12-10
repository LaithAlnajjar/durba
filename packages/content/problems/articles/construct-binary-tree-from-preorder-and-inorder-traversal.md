## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Tree Structure** - Understanding how nodes connect via left and right children
- **Tree Traversal Orders** - Knowing what preorder (root-left-right) and inorder (left-root-right) sequences represent
- **Recursion / DFS** - Building solutions by breaking problems into subproblems on left and right subtrees
- **Hash Maps** - Using dictionaries for O(1) index lookups to optimize from O(n^2) to O(n)

## 1. Depth First Search (May Exceed Time Limit)

### Intuition

The first element of the `preorder` array is always the root. We can find this root's position in the `inorder` array, which divides `inorder` into left and right subtrees. Elements before the root in `inorder` belong to the left subtree, and elements after belong to the right subtree. The same split applies to `preorder`. We recursively build left and right subtrees using the corresponding portions of both arrays.

### Algorithm

1. If either array is empty, return `null` (base case).
2. Create a root node with the first element of `preorder`.
3. Find the index of the root value in `inorder` (call it `mid`).
4. Recursively build the left subtree using `preorder[1:mid+1]` and `inorder[0:mid]`.
5. Recursively build the right subtree using `preorder[mid+1:]` and `inorder[mid+1:]`.
6. Return the root node.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:
        if not preorder or not inorder:
            return None

        root = TreeNode(preorder[0])
        mid = inorder.index(preorder[0])
        root.left = self.buildTree(preorder[1 : mid + 1], inorder[:mid])
        root.right = self.buildTree(preorder[mid + 1 :], inorder[mid + 1 :])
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

class Solution {
    public TreeNode buildTree(int[] preorder, int[] inorder) {
        if (preorder.length == 0 || inorder.length == 0) {
            return null;
        }

        TreeNode root = new TreeNode(preorder[0]);
        int mid = -1;
        for (int i = 0; i < inorder.length; i++) {
            if (inorder[i] == preorder[0]) {
                mid = i;
                break;
            }
        }

        int[] leftPreorder = Arrays.copyOfRange(preorder, 1, mid + 1);
        int[] leftInorder = Arrays.copyOfRange(inorder, 0, mid);
        root.left = buildTree(leftPreorder, leftInorder);

        int[] rightPreorder = Arrays.copyOfRange(preorder, mid + 1, preorder.length);
        int[] rightInorder = Arrays.copyOfRange(inorder, mid + 1, inorder.length);
        root.right = buildTree(rightPreorder, rightInorder);

        return root;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} preorder
   * @param {number[]} inorder
   * @return {TreeNode}
   */
  buildTree(preorder: number[], inorder: number[]): TreeNode | null {
    if (!preorder.length || !inorder.length) {
      return null;
    }

    let root = new TreeNode(preorder[0]);
    let mid = inorder.indexOf(preorder[0]);
    root.left = this.buildTree(preorder.slice(1, mid + 1), inorder.slice(0, mid));
    root.right = this.buildTree(preorder.slice(mid + 1), inorder.slice(mid + 1));
    return root;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity:
  - $O(n ^ 2)$ for Python and other implementations that copy subarrays. On a skewed tree, recursive calls retain slices of sizes $n - 1, n - 2, \ldots, 1$.
  - $O(n)$ for implementations that use slice views without copying, such as Go.

## 2. Hash Map + Depth First Search

### Intuition

In the basic DFS approach, we search for the root's position in `inorder` using linear search, which takes O(n) time per node. By precomputing a hash map from values to their indices in `inorder`, we can find the root's position in O(1) time. We also avoid creating new arrays by passing indices that define the current subarray boundaries.

### Algorithm

1. Build a hash map mapping each value in `inorder` to its index.
2. Maintain a global preorder index starting at `0`.
3. Define a recursive function `dfs(l, r)` for the `inorder` range `[l, r]`.
4. If `l > r`, return `null` (base case).
5. Get the root value from `preorder` at the current index, increment the index.
6. Look up the root's position in the hash map (call it `mid`).
7. Recursively build left subtree with `dfs(l, mid-1)` and right subtree with `dfs(mid+1, r)`.
8. Return the root node.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:
        indices = {val: idx for idx, val in enumerate(inorder)}

        self.pre_idx = 0
        def dfs(l, r):
            if l > r:
                return None

            root_val = preorder[self.pre_idx]
            self.pre_idx += 1
            root = TreeNode(root_val)
            mid = indices[root_val]
            root.left = dfs(l, mid - 1)
            root.right = dfs(mid + 1, r)
            return root

        return dfs(0, len(inorder) - 1)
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
    int pre_idx = 0;
    HashMap<Integer, Integer> indices = new HashMap<>();

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        for (int i = 0; i < inorder.length; i++) {
            indices.put(inorder[i], i);
        }
        return dfs(preorder, 0, inorder.length - 1);
    }

    private TreeNode dfs(int[] preorder, int l, int r) {
        if (l > r) return null;
        int root_val = preorder[pre_idx++];
        TreeNode root = new TreeNode(root_val);
        int mid = indices.get(root_val);
        root.left = dfs(preorder, l, mid - 1);
        root.right = dfs(preorder, mid + 1, r);
        return root;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} preorder
   * @param {number[]} inorder
   * @return {TreeNode}
   */
  buildTree(preorder: number[], inorder: number[]): TreeNode | null {
    let pre_idx = 0;
    let indices = new Map<number, number>();

    inorder.forEach((val, i) => indices.set(val, i));

    function dfs(l: number, r: number): TreeNode | null {
      if (l > r) return null;
      let root_val = preorder[pre_idx++];
      let root = new TreeNode(root_val);
      let mid = indices.get(root_val)!;
      root.left = dfs(l, mid - 1);
      root.right = dfs(mid + 1, r);
      return root;
    }

    return dfs(0, inorder.length - 1);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Depth First Search (Optimal)

### Intuition

We can avoid the hash map entirely by using a limit-based approach. Instead of explicitly finding the root's position, we pass a "limit" value that tells us when to stop building the left subtree. When we encounter the limit value in `inorder`, we know the left subtree is complete. The `preorder` index tells us which node to create next, and the `inorder` index tells us when we have finished a subtree.

### Algorithm

1. Maintain two global indices: `preIdx` for `preorder` and `inIdx` for `inorder`.
2. Define a recursive function `dfs(limit)` that builds a subtree until it hits the limit value.
3. If `preIdx >= n`, return `null` (no more nodes).
4. If `inorder[inIdx] == limit`, increment `inIdx` and return `null` (subtree complete).
5. Create a root node with `preorder[preIdx]`, increment `preIdx`.
6. Build the left subtree with `dfs(root.val)` since all nodes in the left subtree appear before `root.val` in `inorder`.
7. Build the right subtree with `dfs(limit)` using the original limit.
8. Return the root node. Start with `dfs(infinity)` or a value larger than any node.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:
        preIdx = inIdx = 0
        def dfs(limit):
            nonlocal preIdx, inIdx
            if preIdx >= len(preorder):
                return None
            if inorder[inIdx] == limit:
                inIdx += 1
                return None

            root = TreeNode(preorder[preIdx])
            preIdx += 1
            root.left = dfs(root.val)
            root.right = dfs(limit)
            return root
        return dfs(float('inf'))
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
    int preIdx = 0;
    int inIdx = 0;

    public TreeNode buildTree(int[] preorder, int[] inorder) {
        return dfs(preorder, inorder, Integer.MAX_VALUE);
    }

    private TreeNode dfs(int[] preorder, int[] inorder, int limit) {
        if (preIdx >= preorder.length) return null;
        if (inorder[inIdx] == limit) {
            inIdx++;
            return null;
        }

        TreeNode root = new TreeNode(preorder[preIdx++]);
        root.left = dfs(preorder, inorder, root.val);
        root.right = dfs(preorder, inorder, limit);
        return root;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} preorder
   * @param {number[]} inorder
   * @return {TreeNode}
   */
  buildTree(preorder: number[], inorder: number[]): TreeNode | null {
    let preIdx = 0,
      inIdx = 0;

    function dfs(limit: number): TreeNode | null {
      if (preIdx >= preorder.length) return null;
      if (inorder[inIdx] === limit) {
        inIdx++;
        return null;
      }

      let root = new TreeNode(preorder[preIdx++]);
      root.left = dfs(root.val);
      root.right = dfs(limit);
      return root;
    }

    return dfs(Infinity);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for recursion stack.

## 4. Morris Traversal

### Intuition

Morris traversal allows us to build the tree iteratively without using a recursion stack. The idea is to use the right pointers of nodes to temporarily store parent references, simulating the call stack. We build nodes as we iterate through `preorder`, connecting them via left/right pointers. When we finish a left subtree (detected by matching the `inorder` sequence), we restore the original structure by clearing temporary links and moving up the tree.

### Algorithm

1. Create a dummy head node and set `curr` to point to it.
2. Iterate through `preorder` with index `i` and `inorder` with index `j`.
3. Create a new node for `preorder[i]` and attach it as `curr`'s right child, then move `curr` to this new node.
4. While `preorder[i]` does not match `inorder[j]`, keep creating left children (storing parent in right pointer).
5. When a match is found, increment `j`. While `curr.right` exists and matches `inorder[j]`, clear the temporary right link and move up.
6. Continue until all nodes are processed.
7. Return `head.right` as the actual root.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:
        head = TreeNode(None)
        curr = head
        i, j, n = 0, 0, len(preorder)
        while i < n and j < n:
            # Go right and then as far left as possible
            curr.right = TreeNode(preorder[i], right = curr.right)
            curr = curr.right
            i += 1
            while i < n and curr.val != inorder[j]:
                curr.left = TreeNode(preorder[i], right=curr)
                curr = curr.left
                i += 1
            j += 1
            while curr.right and j < n and curr.right.val == inorder[j]:
                prev = curr.right
                curr.right = None
                curr = prev
                j += 1

        return head.right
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
    public TreeNode buildTree(int[] preorder, int[] inorder) {
        TreeNode head = new TreeNode(0);
        TreeNode curr = head;
        int i = 0, j = 0, n = preorder.length;

        while (i < n && j < n) {
            curr.right = new TreeNode(preorder[i], null, curr.right);
            curr = curr.right;
            i++;
            while (i < n && curr.val != inorder[j]) {
                curr.left = new TreeNode(preorder[i], null, curr);
                curr = curr.left;
                i++;
            }
            j++;
            while (curr.right != null && j < n && curr.right.val == inorder[j]) {
                TreeNode prev = curr.right;
                curr.right = null;
                curr = prev;
                j++;
            }
        }
        return head.right;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} preorder
   * @param {number[]} inorder
   * @return {TreeNode}
   */
  buildTree(preorder: number[], inorder: number[]): TreeNode | null {
    let head = new TreeNode(null);
    let curr = head;
    let i = 0,
      j = 0,
      n = preorder.length;

    while (i < n && j < n) {
      curr.right = new TreeNode(preorder[i], null, curr.right);
      curr = curr.right;
      i++;
      while (i < n && curr.val !== inorder[j]) {
        curr.left = new TreeNode(preorder[i], null, curr);
        curr = curr.left;
        i++;
      }
      j++;
      while (curr.right && j < n && curr.right.val === inorder[j]) {
        let prev = curr.right;
        curr.right = null;
        curr = prev;
        j++;
      }
    }
    return head.right;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity:
  - $O(1)$ extra space.
  - $O(n)$ for the output tree.

## Common Pitfalls

### Off-by-One Error When Splitting Arrays

The split point `mid` represents the root's index in `inorder`. When slicing `preorder`, the left subtree uses `preorder[1:mid+1]` (not `preorder[1:mid]`), since there are exactly `mid` elements in the left subtree.

```python
# Wrong: preorder[1:mid]
# Correct: preorder[1:mid+1]
```

### Building Right Subtree Before Left Subtree

When using a global preorder index, the left subtree must be built first. Preorder visits root, then left, then right. Building right first consumes wrong nodes from the preorder array.

### Confusing Preorder and Inorder Roles

The root always comes from `preorder` (first element), while the split point is found in `inorder`. Swapping these roles produces an incorrect tree structure.
