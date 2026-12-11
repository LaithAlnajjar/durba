---
number: 938
title: Range Sum of BST
difficulty: Easy
pattern: Trees
summary: 'In a binary search tree, add up all values from `low` to `high`, both included.'
example: { input: 'root = [10, 5, 15, 3, 7, null, 18], low = 6, high = 15', output: '32', why: '7 + 10 + 15 = 32.' }
complexity: 'Aim to visit only the parts that can matter. The worst case stays `O(n)`.'
hints:
  - 'Visiting every node works. What does the order of the tree let you skip?'
  - 'If a node is smaller than `low`, what do you know about everything on its left?'
---
## 1. Skip the side that is out of range

### Intuition

You could visit every node and add the values in range. That ignores the order. In a search tree, everything to the left of a node is smaller, and everything to the right is larger.

- If the value is below `low`, the whole left side is below `low` too. Only the right side can matter.
- If it is above `high`, only the left side can matter.
- Otherwise it counts, and both sides may hold more.

### Algorithm

1. An empty node adds 0.
2. If the value is too small, return the answer of the right side. If it is too large, that of the left side.
3. Otherwise return the value plus both answers.

::tabs-start

```python
class Solution:
    def rangeSumBST(self, root: TreeNode | None, low: int, high: int) -> int:
        if root is None:
            return 0
        if root.val < low:
            return self.rangeSumBST(root.right, low, high)
        if root.val > high:
            return self.rangeSumBST(root.left, low, high)
        return (
            root.val
            + self.rangeSumBST(root.left, low, high)
            + self.rangeSumBST(root.right, low, high)
        )
```

```python check
tree = tree_from([10, 5, 15, 3, 7, None, 18])
values = [3, 5, 7, 10, 15, 18]
for low in range(20):
    for high in range(low, 20):
        expected = sum(v for v in values if low <= v <= high)
        assert Solution().rangeSumBST(tree, low, high) == expected
assert Solution().rangeSumBST(None, 1, 2) == 0
```

```typescript
function rangeSumBST(root: TreeNode | null, low: number, high: number): number {
  if (root === null) return 0;
  if (root.val < low) return rangeSumBST(root.right, low, high);
  if (root.val > high) return rangeSumBST(root.left, low, high);
  return root.val + rangeSumBST(root.left, low, high) + rangeSumBST(root.right, low, high);
}
```

```typescript check
const tree = treeFrom([10, 5, 15, 3, 7, null, 18]);
assert.equal(rangeSumBST(tree, 6, 15), 32);
assert.equal(rangeSumBST(tree, 0, 100), 58);
assert.equal(rangeSumBST(tree, 11, 14), 0);
```

::tabs-end

### Complexity

- Time: $O(h + m)$ for a tree of height `h` with `m` values in range. Outside the range, the walk only follows the two border paths. If everything is in range, that is $O(n)$.
- Space: $O(h)$ for the recursion.

## Common Pitfalls

### Stopping at a node that is out of range

A node below `low` doesn't count itself, but its right side may still hold values in range. Don't return 0 there.

### A follow-up with many questions

If the interviewer asks for many ranges on a tree that doesn't change, write the values down in order once, with running totals. Then each answer takes two binary searches.
