---
number: 437
title: Path Sum III
difficulty: Medium
pattern: Trees
summary: 'Count the paths in a binary tree whose values add up to `targetSum`. A path may start and end at any node, but it only ever goes down.'
example: { input: 'root = [5, 3, 2, 2, null, 3], targetSum = 5', output: '3', why: 'The 5 alone, then 3 → 2 on the left and 2 → 3 on the right.' }
complexity: 'Trying every start costs `O(n²)` in the worst case. Aim for `O(n)`.'
hints:
  - 'Take a single way from the root down to a leaf. On it, this is Subarray Sum Equals K.'
  - 'So carry a running total and a map of earlier totals on the way down.'
  - 'A total from one branch must not count in another. What do you have to do when you leave a node?'
---
## 1. Running totals along one branch

### Intuition

Look at a single way from the root to a leaf. It is a list of numbers, and the task is to count the parts with a given sum. That is Subarray Sum Equals K, and the answer there is a running total with a map: at each place, count how many earlier totals equal `total - targetSum`.

The tree adds one difficulty. The map may only hold totals from nodes **above** the current one, not from another branch. So treat it like a backpack: put the total in when you enter a node, and take it out when you leave. Then, at any moment, the map holds exactly the way from the root to here.

### Algorithm

1. Start with a map that says: total 0 was seen once.
2. At a node, add its value to the total and count the earlier totals that fit.
3. Put the total into the map and go into both children.
4. Take the total out again before you go back up.

::tabs-start

```python
from collections import defaultdict


class Solution:
    def pathSum(self, root: TreeNode | None, targetSum: int) -> int:
        seen = defaultdict(int)
        seen[0] = 1

        def walk(node: TreeNode | None, total: int) -> int:
            if node is None:
                return 0
            total += node.val
            count = seen[total - targetSum]
            seen[total] += 1
            count += walk(node.left, total) + walk(node.right, total)
            seen[total] -= 1
            return count

        return walk(root, 0)
```

```python check
import random

def starting_at(node, target):
    if node is None:
        return 0
    rest = target - node.val
    return (rest == 0) + starting_at(node.left, rest) + starting_at(node.right, rest)

def slow(node, target):
    if node is None:
        return 0
    return starting_at(node, target) + slow(node.left, target) + slow(node.right, target)

assert Solution().pathSum(tree_from([5, 3, 2, 2, None, 3]), 5) == 3
assert Solution().pathSum(None, 0) == 0
random.seed(1)
for _ in range(300):
    tree = tree_from([random.randint(-2, 2) for _ in range(random.randint(1, 12))])
    target = random.randint(-3, 3)
    assert Solution().pathSum(tree, target) == slow(tree, target)
```

```typescript
function pathSum(root: TreeNode | null, targetSum: number): number {
  const seen = new Map([[0, 1]]);

  function walk(node: TreeNode | null, totalAbove: number): number {
    if (node === null) return 0;
    const total = totalAbove + node.val;
    let count = seen.get(total - targetSum) ?? 0;
    seen.set(total, (seen.get(total) ?? 0) + 1);
    count += walk(node.left, total) + walk(node.right, total);
    seen.set(total, seen.get(total)! - 1);
    return count;
  }

  return walk(root, 0);
}
```

```typescript check
assert.equal(pathSum(treeFrom([5, 3, 2, 2, null, 3]), 5), 3);
assert.equal(pathSum(treeFrom([10, 5, -3, 3, 2, null, 11, 3, -2, null, 1]), 8), 3);
assert.equal(pathSum(treeFrom([0, 0, 0]), 0), 5);
assert.equal(pathSum(null, 1), 0);
```

::tabs-end

### Complexity

- Time: $O(n)$. Each node does a constant amount of work.
- Space: $O(h)$ for the recursion and the totals on the current way.

## Common Pitfalls

### Not taking the total out

Without the last step, a total from the left branch is still in the map when you walk through the right one. Then paths that jump from one branch to the other are counted.

### Putting the total in too early

If the total goes into the map before you count, a target of 0 counts an empty path at every node.
