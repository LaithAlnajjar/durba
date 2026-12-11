---
number: 366
title: Find Leaves of Binary Tree
difficulty: Medium
pattern: Trees
summary: 'Take all leaves off a binary tree and write them down as a group. Then take the new leaves, and go on until the tree is empty. Return the groups.'
example: { input: 'root = [1, 2, 3, 4, 5]', output: '[[4, 5, 3], [2], [1]]' }
complexity: 'Aim for `O(n)` time, visiting each node once.'
hints:
  - 'Don’t really take anything off. What decides in which round a node becomes a leaf?'
  - 'A node is taken one round after the later one of its two children.'
  - 'That is its height, counted from the bottom. The height is also the index of its group.'
---
## 1. Group by Height

### Intuition

You could really remove the leaves, round after round. In a tree that is one long chain, each round removes a single node and walks over all the others, which is $O(n^2)$.

Ask for a single node instead: **in which round is it taken?** A leaf goes in round 0. Any other node has to wait until both children are gone, so it goes one round after the later of the two. That's exactly the height of the node, counted from below.

So calculate the height with a normal depth-first walk. Children first, then the node, and the height tells you into which group it belongs.

### Algorithm

1. An empty place has height -1.
2. The height of a node is 1 plus the larger of its children's heights.
3. If the group with this number doesn't exist yet, add it. Put the value in.

::tabs-start

```python
class Solution:
    def findLeaves(self, root: TreeNode | None) -> list[list[int]]:
        groups = []

        def height(node: TreeNode | None) -> int:
            if not node:
                return -1
            h = 1 + max(height(node.left), height(node.right))
            if h == len(groups):
                groups.append([])
            groups[h].append(node.val)
            return h

        height(root)
        return groups
```

```python check
assert Solution().findLeaves(tree_from([1, 2, 3, 4, 5])) == [[4, 5, 3], [2], [1]]
assert Solution().findLeaves(tree_from([1])) == [[1]]
assert Solution().findLeaves(None) == []
```

```typescript
function findLeaves(root: TreeNode | null): number[][] {
    const groups: number[][] = [];

    function height(node: TreeNode | null): number {
        if (!node) return -1;
        const h = 1 + Math.max(height(node.left), height(node.right));
        if (h === groups.length) groups.push([]);
        groups[h].push(node.val);
        return h;
    }

    height(root);
    return groups;
}
```

```typescript check
assert.deepEqual(findLeaves(treeFrom([1, 2, 3, 4, 5])), [[4, 5, 3], [2], [1]]);
assert.deepEqual(findLeaves(treeFrom([1])), [[1]]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(h)$ for the open calls, with $h$ the height of the tree

## Common Pitfalls

### Grouping by depth

The depth is counted from the top, the height from the bottom. In the example, 3 has depth 1 like 2, but it's a leaf and goes in the first round.

### Why one new group is always enough

When a node has height `h`, one of its children has height `h - 1`, and that group already exists. So `groups` never has a gap, and a single `append` is enough.

### Nodes with any number of children

A common change in interviews. Only one line differs: take the largest height among all children, or -1 if there are none.
