---
number: 863
title: All Nodes Distance K in Binary Tree
difficulty: Medium
pattern: Trees
summary: 'Given a binary tree, one of its nodes called `target`, and a number `k`, return the values of all nodes exactly `k` steps away. A step goes down to a child or up to the parent. All values are different.'
example: { input: 'root = [3, 5, 1, 6, 2, 0, 8], target = 5, k = 2', output: '[1]', why: 'From 5 up to 3, then down to 1.' }
complexity: 'Aim for `O(n)` time.'
hints:
  - 'Going down is easy. Which step is missing from a tree node?'
  - 'Walk the tree once and note the parent of each node.'
  - 'Now every node has up to three neighbours. Search level by level from the target and stop after `k` levels.'
---
## 1. Add the way up

### Intuition

"Everything `k` steps away" is a job for a search that goes level by level: first the nodes one step away, then two, and so on. The only problem is that a tree node knows its children but not its parent.

So add that. One walk over the tree fills a map from each node to its parent. After that the tree is a graph in which each node has up to three neighbours: left, right and parent.

Start from `target`. Moving up and then straight back down must not count, so remember the nodes you have seen. After `k` rounds, exactly the nodes at distance `k` are left in the current level, because there is only one way between two nodes of a tree.

### Algorithm

1. Walk the tree and store each node's parent.
2. Start with a level that holds only `target`.
3. Repeat `k` times: replace the level by all its neighbours that weren't seen yet.
4. Return the values in the level.

::tabs-start

```python
class Solution:
    def distanceK(self, root: TreeNode, target: TreeNode, k: int) -> list[int]:
        parent = {root: None}
        stack = [root]
        while stack:
            node = stack.pop()
            for child in (node.left, node.right):
                if child:
                    parent[child] = node
                    stack.append(child)

        level = [target]
        seen = {target}
        for _ in range(k):
            following = []
            for node in level:
                for neighbour in (node.left, node.right, parent[node]):
                    if neighbour and neighbour not in seen:
                        seen.add(neighbour)
                        following.append(neighbour)
            level = following
        return [node.val for node in level]
```

```python check
tree = tree_from([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])
five, one = tree.left, tree.right
assert Solution().distanceK(tree, five, 2) == [7, 4, 1]
assert Solution().distanceK(tree, five, 0) == [5]
assert sorted(Solution().distanceK(tree, one, 3)) == [2, 6]
assert Solution().distanceK(tree, tree, 9) == []
```

```typescript
function distanceK(root: TreeNode | null, target: TreeNode | null, k: number): number[] {
  const parent = new Map<TreeNode, TreeNode>();
  const stack = [root!];
  while (stack.length > 0) {
    const node = stack.pop()!;
    for (const child of [node.left, node.right]) {
      if (child) {
        parent.set(child, node);
        stack.push(child);
      }
    }
  }

  let level = [target!];
  const seen = new Set(level);
  for (let step = 0; step < k; step++) {
    const following: TreeNode[] = [];
    for (const node of level) {
      for (const neighbour of [node.left, node.right, parent.get(node)]) {
        if (neighbour && !seen.has(neighbour)) {
          seen.add(neighbour);
          following.push(neighbour);
        }
      }
    }
    level = following;
  }
  return level.map((node) => node.val);
}
```

```typescript check
const tree = treeFrom([3, 5, 1, 6, 2, 0, 8, null, null, 7, 4])!;
assert.deepEqual(distanceK(tree, tree.left, 2), [7, 4, 1]);
assert.deepEqual(distanceK(tree, tree.left, 0), [5]);
assert.deepEqual(distanceK(tree, tree, 9), []);
```

::tabs-end

### Complexity

- Time: $O(n)$. The tree is walked once, and the search visits each node once at most.
- Space: $O(n)$ for the map, the set and the level.

## Common Pitfalls

### Searching without a memory

Without `seen`, the walk goes from 5 to its parent 3 and back to 5, and 5 appears at distance 2 from itself.

### Building more than you need

You could build a full graph with lists of neighbours. It works, but it copies what the tree already stores. The parents are the only missing part.
