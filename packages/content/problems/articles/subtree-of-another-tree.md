## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Tree Structure** - Understanding node structure with left/right children and how to traverse trees
- **Depth First Search (DFS)** - Used to traverse every node in the main tree and compare subtrees recursively
- **Tree Comparison** - Checking if two trees are structurally identical with matching values at each node

## 1. Depth First Search (DFS)

### Intuition

To check whether one tree is a subtree of another, we do two things:

1. **Walk through every node** of the main tree (`root`) using DFS.
2. At each node, **check if the subtree starting here is exactly the same** as `subRoot`.

So for every node in the big tree:

- If its value matches `subRoot`'s root, we compare both subtrees fully.
- If they are identical, `subRoot` is a subtree.
- Otherwise, continue searching on the left and right children.

The helper `sameTree` simply checks whether two trees match **exactly**, node-for-node.

### Algorithm

1. If `subRoot` is empty → return `true` (empty tree is always a subtree).
2. If `root` is empty but `subRoot` is not → return `false`.
3. At the current `root` node:
   - If `sameTree(root, subRoot)` is `true`, return `true`.
4. Recursively check:
   - `isSubtree(root.left, subRoot)`
   - `isSubtree(root.right, subRoot)`
5. Return `true` if either side returns `true`.

**sameTree(root1, root2):**

1. If both nodes are `null` → return `true`.
2. If only one is `null` → return `false`.
3. If values differ → return `false`.
4. Recursively check left children and right children.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:

    def isSubtree(self, root: Optional[TreeNode], subRoot: Optional[TreeNode]) -> bool:
        if not subRoot:
            return True
        if not root:
            return False

        if self.sameTree(root, subRoot):
            return True
        return (self.isSubtree(root.left, subRoot) or
               self.isSubtree(root.right, subRoot))

    def sameTree(self, root: Optional[TreeNode], subRoot: Optional[TreeNode]) -> bool:
        if not root and not subRoot:
            return True
        if root and subRoot and root.val == subRoot.val:
            return (self.sameTree(root.left, subRoot.left) and
                   self.sameTree(root.right, subRoot.right))
        return False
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

    public boolean isSubtree(TreeNode root, TreeNode subRoot) {
        if (subRoot == null) {
            return true;
        }
        if (root == null) {
            return false;
        }

        if (sameTree(root, subRoot)) {
            return true;
        }
        return isSubtree(root.left, subRoot) ||
               isSubtree(root.right, subRoot);
    }

    public boolean sameTree(TreeNode root, TreeNode subRoot) {
        if (root == null && subRoot == null) {
            return true;
        }
        if (root != null && subRoot != null && root.val == subRoot.val) {
            return sameTree(root.left, subRoot.left) &&
                   sameTree(root.right, subRoot.right);
        }
        return false;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @param {TreeNode} subRoot
   * @return {boolean}
   */
  isSubtree(root: TreeNode | null, subRoot: TreeNode | null): boolean {
    if (!subRoot) {
      return true;
    }
    if (!root) {
      return false;
    }

    if (this.sameTree(root, subRoot)) {
      return true;
    }
    return this.isSubtree(root.left, subRoot) || this.isSubtree(root.right, subRoot);
  }

  /**
   * @param {TreeNode} root
   * @param {TreeNode} subRoot
   * @return {boolean}
   */
  sameTree(root: TreeNode | null, subRoot: TreeNode | null): boolean {
    if (!root && !subRoot) {
      return true;
    }
    if (root && subRoot && root.val === subRoot.val) {
      return this.sameTree(root.left, subRoot.left) && this.sameTree(root.right, subRoot.right);
    }
    return false;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m + n)$

> Where $m$ is the number of nodes in $subRoot$ and $n$ is the number of nodes in $root$.

## 2. Serialization And Pattern Matching

### Intuition

Instead of comparing trees directly, we can first turn each tree into a **string** and then just check whether one string is contained in the other.

1. **Serialize** both `root` and `subRoot` into strings using the same traversal (for example, preorder).
2. While serializing, we **must include markers for `null` children** (like `#`) and separators (like `$`) so different shapes don't accidentally look the same in the string.
3. Once we have:
   - `S_root` = serialization of the main tree
   - `S_sub` = serialization of the subtree
     the problem becomes:
     **"Is `S_sub` a substring of `S_root`?"**

To efficiently check this, we can use a linear-time pattern matching algorithm (like **Z-function** or **KMP**) instead of naive substring search.

### Algorithm

1. **Serialize a tree**
   - Create one mutable accumulator for the entire serialization.
   - Use preorder traversal.
   - For each node:
     - Append a separator (e.g., `$`) + node value.
   - For each `null` child, append a special marker (e.g., `#$` or just `#`).
   - Return the accumulator after the traversal is complete.
   - This ensures structure and values are uniquely encoded.

2. **Build strings**
   - Let `S_sub` = serialization of `subRoot`.
   - Let `S_root` = serialization of `root`.

3. **Combine for pattern matching**
   - Build a combined string:
     `combined = S_sub + "|" + S_root`
     (`|` is just a separator that does not appear in the serializations.)

4. **Run pattern matching**
   - Compute the Z-array (or use another pattern-matching algorithm) on `combined`.
   - Let `m = length(S_sub)`.
   - Scan the Z-values:
     - If any `Z[i] == m`, then `S_sub` appears completely starting at that position → `subRoot` is a subtree → return `true`.

5. If no such position is found, return `false`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right

class Solution:
    def serialize(self, root: Optional[TreeNode]) -> str:
        res = []

        def dfs(node):
            if node is None:
                res.append("$#")
                return

            res.append("$")
            res.append(str(node.val))
            dfs(node.left)
            dfs(node.right)

        dfs(root)
        return "".join(res)

    def z_function(self, s: str) -> list:
        z = [0] * len(s)
        l, r, n = 0, 0, len(s)
        for i in range(1, n):
            if i <= r:
                z[i] = min(r - i + 1, z[i - l])
            while i + z[i] < n and s[z[i]] == s[i + z[i]]:
                z[i] += 1
            if i + z[i] - 1 > r:
                l, r = i, i + z[i] - 1
        return z

    def isSubtree(self, root: Optional[TreeNode], subRoot: Optional[TreeNode]) -> bool:
        serialized_root = self.serialize(root)
        serialized_subRoot = self.serialize(subRoot)
        combined = serialized_subRoot + "|" + serialized_root

        z_values = self.z_function(combined)
        sub_len = len(serialized_subRoot)

        for i in range(sub_len + 1, len(combined)):
            if z_values[i] == sub_len:
                return True
        return False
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
    public String serialize(TreeNode root) {
        StringBuilder res = new StringBuilder();
        serialize(root, res);
        return res.toString();
    }

    private void serialize(TreeNode root, StringBuilder res) {
        if (root == null) {
            res.append("$#");
            return;
        }

        res.append("$").append(root.val);
        serialize(root.left, res);
        serialize(root.right, res);
    }

    public int[] z_function(String s) {
        int[] z = new int[s.length()];
        int l = 0, r = 0, n = s.length();
        for (int i = 1; i < n; i++) {
            if (i <= r) {
                z[i] = Math.min(r - i + 1, z[i - l]);
            }
            while (i + z[i] < n && s.charAt(z[i]) == s.charAt(i + z[i])) {
                z[i]++;
            }
            if (i + z[i] - 1 > r) {
                l = i;
                r = i + z[i] - 1;
            }
        }
        return z;
    }

    public boolean isSubtree(TreeNode root, TreeNode subRoot) {
        String serialized_root = serialize(root);
        String serialized_subRoot = serialize(subRoot);
        String combined = serialized_subRoot + "|" + serialized_root;

        int[] z_values = z_function(combined);
        int sub_len = serialized_subRoot.length();

        for (int i = sub_len + 1; i < combined.length(); i++) {
            if (z_values[i] == sub_len) {
                return true;
            }
        }
        return false;
    }
}
```

```typescript
class Solution {
  /**
   * @param {TreeNode} root
   * @return {string}
   */
  serialize(root: TreeNode | null): string {
    const res: string[] = [];

    const dfs = (node: TreeNode | null): void => {
      if (node === null) {
        res.push('$#');
        return;
      }

      res.push('$');
      res.push(node.val.toString());
      dfs(node.left);
      dfs(node.right);
    };

    dfs(root);
    return res.join('');
  }

  /**
   * @param {string} s
   * @return {number[]}
   */
  z_function(s: string): number[] {
    const z: number[] = new Array(s.length).fill(0);
    let l = 0,
      r = 0,
      n = s.length;
    for (let i = 1; i < n; i++) {
      if (i <= r) {
        z[i] = Math.min(r - i + 1, z[i - l]);
      }
      while (i + z[i] < n && s[z[i]] === s[i + z[i]]) {
        z[i]++;
      }
      if (i + z[i] - 1 > r) {
        l = i;
        r = i + z[i] - 1;
      }
    }
    return z;
  }

  /**
   * @param {TreeNode} root
   * @param {TreeNode} subRoot
   * @return {boolean}
   */
  isSubtree(root: TreeNode | null, subRoot: TreeNode | null): boolean {
    const serialized_root = this.serialize(root);
    const serialized_subRoot = this.serialize(subRoot);
    const combined = serialized_subRoot + '|' + serialized_root;

    const z_values = this.z_function(combined);
    const sub_len = serialized_subRoot.length;

    for (let i = sub_len + 1; i < combined.length; i++) {
      if (z_values[i] === sub_len) {
        return true;
      }
    }
    return false;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n)$
- Space complexity: $O(m + n)$

> Where $m$ is the number of nodes in $subRoot$ and $n$ is the number of nodes in $root$.

## Common Pitfalls

### Confusing Subtree with Substructure

A subtree must match exactly from a node down to all its leaves. A common mistake is checking only if the values match without verifying that the entire structure below also matches. If `subRoot` has children, those children must also exist and match in the main tree. Simply finding a node with the same value is not sufficient.

### Incorrect Null Handling in Tree Comparison

When comparing two trees for equality, both trees must have `null` children in the same positions. A frequent error is returning `true` when one node is `null` and the other is not, or failing to check both left and right subtrees. The base case must ensure that both nodes being compared are either both `null` (return `true`) or both non-null with matching values before recursing.
