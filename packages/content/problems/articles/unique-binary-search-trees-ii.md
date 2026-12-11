## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Search Tree Properties** - Understanding that left subtree values are smaller and right subtree values are larger than the root
- **Recursion** - Building solutions by combining results from recursive subproblems
- **Dynamic Programming** - Using memoization to cache and reuse previously computed subtrees
- **Tree Construction** - Creating and linking tree nodes to build complete tree structures

## 1. Recursion

### Intuition

To generate all unique BSTs with values from `1` to `n`, we pick each value as the root and recursively generate all possible left and right subtrees. When `val` is the root, values `1` to `val-1` form the left subtree and values `val+1` to `n` form the right subtree. We combine every `leftTree` with every `rightTree` to create all unique trees with that root.

### Algorithm

1. Define a recursive function `generate(left, right)` that returns a list of all unique BSTs using values from `left` to `right`.
2. Base case: If `left > right`, return a list containing `null` (representing an empty subtree).
3. For each value `val` from `left` to `right`:
   - Recursively generate all left subtrees using `generate(left, val - 1)`.
   - Recursively generate all right subtrees using `generate(val + 1, right)`.
   - For each combination of `leftTree` and `rightTree`, create a new tree with `val` as root and add it to `res`.
4. Return `res`.
5. Call `generate(1, n)` to get the final result.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def generateTrees(self, n: int) -> List[Optional[TreeNode]]:
        def generate(left, right):
            if left > right:
                return [None]

            res = []
            for val in range(left, right + 1):
                for leftTree in generate(left, val - 1):
                    for rightTree in generate(val + 1, right):
                        root = TreeNode(val, leftTree, rightTree)
                        res.append(root)
            return res

        return generate(1, n)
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
    public List<TreeNode> generateTrees(int n) {
        return generate(1, n);
    }

    private List<TreeNode> generate(int left, int right) {
        List<TreeNode> res = new ArrayList<>();
        if (left > right) {
            res.add(null);
            return res;
        }

        for (int val = left; val <= right; val++) {
            List<TreeNode> leftTrees = generate(left, val - 1);
            List<TreeNode> rightTrees = generate(val + 1, right);

            for (TreeNode leftTree : leftTrees) {
                for (TreeNode rightTree : rightTrees) {
                    res.add(new TreeNode(val, leftTree, rightTree));
                }
            }
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {TreeNode[]}
   */
  generateTrees(n: number): Array<TreeNode | null> {
    const generate = (left: number, right: number): Array<TreeNode | null> => {
      if (left > right) return [null];

      let res: Array<TreeNode | null> = [];
      for (let val = left; val <= right; val++) {
        let leftTrees = generate(left, val - 1);
        let rightTrees = generate(val + 1, right);

        for (let leftTree of leftTrees) {
          for (let rightTree of rightTrees) {
            res.push(new TreeNode(val, leftTree, rightTree));
          }
        }
      }
      return res;
    };

    return generate(1, n);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\frac {4 ^ n}{\sqrt {n}})$
- Space complexity:
  - $O(n)$ space for recursion stack.
  - $O(\frac {4 ^ n}{\sqrt {n}})$ space for the output.

## 2. Dynamic Programming (Top-Down)

### Intuition

The recursive solution recomputes the same ranges multiple times. For example, `generate(2, 4)` might be called from different parent recursions. We can cache results for each `(left, right)` pair to avoid regenerating the same subtrees.

### Algorithm

1. Create a 2D memoization table `dp` to store results for each `(left, right)` pair.
2. Define a recursive function `generate(left, right)` similar to the basic recursive approach.
3. Before computing, check if `dp[left][right]` already has a value. If so, return the cached list.
4. Compute all trees for the range and store `res` in `dp[left][right]`.
5. Return `generate(1, n)`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def generateTrees(self, n: int) -> List[Optional[TreeNode]]:
        dp = {}

        def generate(left, right):
            if left > right:
                return [None]
            if (left, right) in dp:
                return dp[(left, right)]

            res = []
            for val in range(left, right + 1):
                for leftTree in generate(left, val - 1):
                    for rightTree in generate(val + 1, right):
                        root = TreeNode(val, leftTree, rightTree)
                        res.append(root)

            dp[(left, right)] = res
            return res

        return generate(1, n)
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
    private List<TreeNode>[][] dp;

    public List<TreeNode> generateTrees(int n) {
        dp = new ArrayList[n + 1][n + 1];
        return generate(1, n);
    }

    private List<TreeNode> generate(int left, int right) {
        if (left > right) return Collections.singletonList(null);
        if (dp[left][right] != null) return dp[left][right];

        List<TreeNode> res = new ArrayList<>();
        for (int val = left; val <= right; val++) {
            for (TreeNode leftTree : generate(left, val - 1)) {
                for (TreeNode rightTree : generate(val + 1, right)) {
                    res.add(new TreeNode(val, leftTree, rightTree));
                }
            }
        }
        return dp[left][right] = res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {TreeNode[]}
   */
  generateTrees(n: number): Array<TreeNode | null> {
    const dp: (Array<TreeNode | null> | null)[][] = Array.from({ length: n + 1 }, () =>
      Array(n + 1).fill(null),
    );

    const generate = (left: number, right: number): Array<TreeNode | null> => {
      if (left > right) return [null];
      if (dp[left][right]) return dp[left][right]!;

      let res: Array<TreeNode | null> = [];
      for (let val = left; val <= right; val++) {
        for (let leftTree of generate(left, val - 1)) {
          for (let rightTree of generate(val + 1, right)) {
            res.push(new TreeNode(val, leftTree, rightTree));
          }
        }
      }
      return (dp[left][right] = res);
    };

    return generate(1, n);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\frac {4 ^ n}{\sqrt {n}})$
- Space complexity:
  - $O(n)$ space for recursion stack.
  - $O(n ^ 2)$ extra space.
  - $O(\frac {4 ^ n}{\sqrt {n}})$ space for the output.

## 3. Dynamic Programming (Bottom-Up)

### Intuition

We can build the solution iteratively by computing all BSTs for smaller ranges first. We process ranges by increasing length: first all ranges of length 1, then length 2, and so on up to length `n`. This ensures that when we compute `dp[left][right]`, all smaller subproblems are already solved.

### Algorithm

1. Create a 2D table `dp[left][right]` to store all BSTs for each range.
2. Initialize base cases: For each `i`, set `dp[i][i-1] = [null]` (empty subtree).
3. For each `length` from `1` to `n`:
   - For each starting position `left` where `left + length - 1 <= n`:
     - Let `right = left + length - 1`.
     - For each root value `val` from `left` to `right`:
       - Combine all trees from `dp[left][val-1]` and `dp[val+1][right]`.
       - Create a new tree node for each combination and add to `dp[left][right]`.
4. Return `dp[1][n]`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def generateTrees(self, n: int) -> List[Optional[TreeNode]]:
        dp = [[[] for _ in range(n + 2)] for _ in range(n + 2)]
        for i in range(1, n + 2):
            dp[i][i - 1] = [None]

        for length in range(1, n + 1):
            for left in range(1, n - length + 2):
                right = left + length - 1
                dp[left][right] = []
                for val in range(left, right + 1):
                    for leftTree in dp[left][val - 1]:
                        for rightTree in dp[val + 1][right]:
                            root = TreeNode(val, leftTree, rightTree)
                            dp[left][right].append(root)

        return dp[1][n]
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
    public List<TreeNode> generateTrees(int n) {
        List<TreeNode>[][] dp = new ArrayList[n + 2][n + 2];
        for (int i = 1; i <= n + 1; i++) {
            dp[i][i - 1] = new ArrayList<>();
            dp[i][i - 1].add(null);
        }

        for (int length = 1; length <= n; length++) {
            for (int left = 1; left + length - 1 <= n; left++) {
                int right = left + length - 1;
                dp[left][right] = new ArrayList<>();

                for (int val = left; val <= right; val++) {
                    for (TreeNode leftTree : dp[left][val - 1]) {
                        for (TreeNode rightTree : dp[val + 1][right]) {
                            dp[left][right].add(new TreeNode(val, leftTree, rightTree));
                        }
                    }
                }
            }
        }
        return dp[1][n];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {TreeNode[]}
   */
  generateTrees(n: number): Array<TreeNode | null> {
    const dp: Array<TreeNode | null>[][] = Array.from({ length: n + 2 }, () =>
      Array(n + 2).fill(null),
    );
    for (let i = 1; i <= n + 1; i++) {
      dp[i][i - 1] = [null];
    }

    for (let length = 1; length <= n; length++) {
      for (let left = 1; left + length - 1 <= n; left++) {
        let right = left + length - 1;
        dp[left][right] = [];

        for (let val = left; val <= right; val++) {
          for (let leftTree of dp[left][val - 1]) {
            for (let rightTree of dp[val + 1][right]) {
              dp[left][right].push(new TreeNode(val, leftTree, rightTree));
            }
          }
        }
      }
    }
    return dp[1][n];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\frac {4 ^ n}{\sqrt {n}})$
- Space complexity:
  - $O(n ^ 2)$ extra space.
  - $O(\frac {4 ^ n}{\sqrt {n}})$ space for the output.

## 4. Dynamic Programming (Space Optimized)

### Intuition

The number of unique BST structures depends only on the count of nodes, not their actual values. We can generate all BST structures for sizes `0, 1, 2, ..., n` and then adjust node values using a `shift` function. For a tree structure with nodes `1` to `k`, we can create a tree with nodes `offset+1` to `offset+k` by adding `offset` to each node's value.

### Algorithm

1. Create an array `dp[length]` to store all BST structures for trees with `length` nodes.
2. Initialize `dp[0] = [null]` (empty tree).
3. For each `length` from `1` to `n`:
   - For each root position `val` from `1` to `length`:
     - Left subtree has `val - 1` nodes (from `dp[val-1]`).
     - Right subtree has `length - val` nodes (from `dp[length-val]`), but needs value shifting.
     - Create trees by combining `leftTree` from `dp[val-1]` with `shift(rightTree, val)` from `dp[length-val]`.
4. Define a `shift(node, offset)` function that creates a new tree with all values increased by `offset`.
5. Return `dp[n]`.

::tabs-start

```python
# Definition for a binary tree node.
# class TreeNode:
#     def __init__(self, val=0, left=None, right=None):
#         self.val = val
#         self.left = left
#         self.right = right
class Solution:
    def generateTrees(self, n: int) -> list[Optional[TreeNode]]:
        dp = [[] for _ in range(n + 1)]
        dp[0] = [None]

        for length in range(1, n + 1):
            dp[length] = []
            for val in range(1, length + 1):
                for leftTree in dp[val - 1]:
                    for rightTree in dp[length - val]:
                        root = TreeNode(val)
                        root.left = leftTree
                        root.right = self.shift(rightTree, val)
                        dp[length].append(root)

        return dp[n]

    def shift(self, node: Optional[TreeNode], offset: int) -> Optional[TreeNode]:
        if not node:
            return None
        root = TreeNode(node.val + offset)
        root.left = self.shift(node.left, offset)
        root.right = self.shift(node.right, offset)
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
    public List<TreeNode> generateTrees(int n) {
        List<TreeNode>[] dp = new ArrayList[n + 1];
        dp[0] = new ArrayList<>();
        dp[0].add(null);

        for (int length = 1; length <= n; length++) {
            dp[length] = new ArrayList<>();
            for (int val = 1; val <= length; val++) {
                for (TreeNode leftTree : dp[val - 1]) {
                    for (TreeNode rightTree : dp[length - val]) {
                        TreeNode root = new TreeNode(val);
                        root.left = leftTree;
                        root.right = shift(rightTree, val);
                        dp[length].add(root);
                    }
                }
            }
        }
        return dp[n];
    }

    private TreeNode shift(TreeNode node, int offset) {
        if (node == null) return null;
        TreeNode root = new TreeNode(node.val + offset);
        root.left = shift(node.left, offset);
        root.right = shift(node.right, offset);
        return root;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {TreeNode[]}
   */
  generateTrees(n: number): Array<TreeNode | null> {
    const shift = (node: TreeNode | null, offset: number): TreeNode | null => {
      if (!node) return null;
      let root = new TreeNode(node.val + offset);
      root.left = shift(node.left, offset);
      root.right = shift(node.right, offset);
      return root;
    };

    let dp: Array<TreeNode | null>[] = Array.from({ length: n + 1 }, () => []);
    dp[0].push(null);

    for (let length = 1; length <= n; length++) {
      for (let val = 1; val <= length; val++) {
        for (let leftTree of dp[val - 1]) {
          for (let rightTree of dp[length - val]) {
            let root = new TreeNode(val);
            root.left = leftTree;
            root.right = shift(rightTree, val);
            dp[length].push(root);
          }
        }
      }
    }
    return dp[n];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\frac {4 ^ n}{\sqrt {n}})$
- Space complexity:
  - $O(n)$ for the recursion stack.
  - $O(n)$ extra space.
  - $O(\frac {4 ^ n}{\sqrt {n}})$ space for the output.

## Common Pitfalls

### Returning Empty List Instead of List with Null

When the range is invalid (`left > right`), the base case should return a list containing `null` (representing an empty subtree), not an empty list. Returning an empty list causes the nested loops to skip all combinations, producing no trees at all.

### Reusing Tree Nodes Across Different Trees

In the space-optimized approach, left subtrees are shared across multiple result trees since they have identical structure and values. However, right subtrees need to be cloned with shifted values. Forgetting to create new nodes when shifting values causes all trees to share and mutate the same nodes incorrectly.

### Incorrect Value Shifting for Right Subtrees

When using the space-optimized DP approach, right subtree values must be shifted by the root value. A common mistake is applying the wrong offset or forgetting to recursively shift all nodes in the subtree. Each node in the right subtree should have `offset` added to its value.
