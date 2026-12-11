---
number: 314
title: Binary Tree Vertical Order Traversal
difficulty: Medium
pattern: Trees
premium: true
summary: 'Read a binary tree column by column, from left to right. The root is in column 0, a left child is one column to the left, a right child one to the right. Inside a column, go from top to bottom. Nodes in the same row and column go from left to right.'
example: { input: 'root = [3, 9, 8, 4, 0, 1, 7]', output: '[[4], [9], [3, 0, 1], [8], [7]]', why: '0 goes right and then back, 1 the other way round, so both end up under the 3.' }
complexity: 'Aim for `O(n)` time.'
hints:
  - 'Give each node a column number while you walk. How does a child get its number?'
  - 'Inside a column, higher nodes come first. Which kind of walk visits nodes from top to bottom?'
  - 'Go level by level with a queue and add each node to the list of its column. Keep the smallest and largest column instead of sorting.'
---
## 1. Level by level, sorted into columns

### Intuition

Each node has a column: the parent's column minus 1 for a left child, plus 1 for a right child. A map from column to list collects the values.

The order inside a list is what decides which walk to use. It must go from top to bottom, then from left to right. A walk that goes level by level visits the nodes in exactly this order. So simply adding each node to the end of its list gives the right result.

A walk that goes deep first does not. It may reach a low node on the left before a higher one on the right, and both can be in the same column.

The columns have no gaps between the smallest and the largest, because each step changes the column by 1. So you can read them out from smallest to largest without sorting.

### Algorithm

1. Put the root with column 0 into a queue.
2. Take out a node, add its value to the list of its column, and put in its children with their columns.
3. Return the lists from the smallest column to the largest.

::tabs-start

```python
from collections import defaultdict, deque


class Solution:
    def verticalOrder(self, root: TreeNode | None) -> list[list[int]]:
        if root is None:
            return []
        columns = defaultdict(list)
        queue = deque([(root, 0)])
        while queue:
            node, column = queue.popleft()
            columns[column].append(node.val)
            if node.left:
                queue.append((node.left, column - 1))
            if node.right:
                queue.append((node.right, column + 1))
        return [columns[c] for c in range(min(columns), max(columns) + 1)]
```

```python check
solve = Solution().verticalOrder
assert solve(tree_from([3, 9, 8, 4, 0, 1, 7])) == [[4], [9], [3, 0, 1], [8], [7]]
assert solve(None) == []
assert solve(tree_from([1])) == [[1]]
# The 2 is deep on the left, the 5 high on the right, and both are in column 1.
assert solve(tree_from([3, 9, 5, None, 1, None, None, None, 2])) == [[9], [3, 1], [5, 2]]
```

```typescript
function verticalOrder(root: TreeNode | null): number[][] {
  if (root === null) return [];
  const columns = new Map<number, number[]>();
  let first = 0;
  let last = 0;
  let level: [TreeNode, number][] = [[root, 0]];
  while (level.length > 0) {
    const following: [TreeNode, number][] = [];
    for (const [node, column] of level) {
      const values = columns.get(column) ?? [];
      values.push(node.val);
      columns.set(column, values);
      first = Math.min(first, column);
      last = Math.max(last, column);
      if (node.left) following.push([node.left, column - 1]);
      if (node.right) following.push([node.right, column + 1]);
    }
    level = following;
  }
  return Array.from({ length: last - first + 1 }, (_, i) => columns.get(first + i)!);
}
```

```typescript check
assert.deepEqual(verticalOrder(treeFrom([3, 9, 8, 4, 0, 1, 7])), [[4], [9], [3, 0, 1], [8], [7]]);
assert.deepEqual(verticalOrder(null), []);
assert.deepEqual(
  verticalOrder(treeFrom([3, 9, 5, null, 1, null, null, null, 2])),
  [[9], [3, 1], [5, 2]],
);
```

::tabs-end

### Complexity

- Time: $O(n)$.
- Space: $O(n)$.

## Common Pitfalls

### Going deep first

A recursive walk gives the right columns but the wrong order inside them. If you want to use one, store the depth too and sort by it.

### The sibling of this problem

Vertical Order Traversal of a Binary Tree (987) has another rule: nodes in the same row and column are sorted by **value**. Ask which rule applies.
