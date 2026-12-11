---
number: 114
title: Flatten Binary Tree to Linked List
difficulty: Medium
pattern: Trees
summary: 'Change a binary tree, in place, into one long chain. Every `left` becomes empty, and following `right` visits the nodes in the order root, left part, right part.'
example: { input: 'root = [1, 2, 5, 3, 4]', output: '1 → 2 → 3 → 4 → 5' }
complexity: '`O(n)` time. With recursion you need memory for the height. Constant memory is possible.'
hints:
  - 'In the finished chain, which node comes directly before the right part of the root?'
  - 'It is the last node of the left part: go left once, then right as far as you can.'
  - 'Hang the right part on that node, move the left part to the right, and go on with the next node.'
---
## 1. Hang the right part below the left one

### Intuition

The chain starts with the root, then comes the whole left part, then the whole right part. So the right part has to follow the **last** node of the left part. In the order root, left, right, that last node is found by going left once and then right as far as possible.

That gives a step you can do without any memory. If a node has a left part, find its last node and hang the right part there. Then move the left part over to the right side and empty the left. Nothing was lost, the order is unchanged, and this node is finished. Go on to the next node on the right.

Why does the search for the last node not cost too much? It only walks along right links of a left part. Each link can be walked once in such a search and once by the main walk. After that it belongs to the finished chain.

### Algorithm

1. Start at the root.
2. If the node has a left part, find the rightmost node of that part. Set its `right` to the node's `right`.
3. Set the node's `right` to its `left`, and its `left` to nothing.
4. Move to the right and repeat.

::tabs-start

```python
class Solution:
    def flatten(self, root: TreeNode | None) -> None:
        node = root
        while node:
            if node.left:
                last = node.left
                while last.right:
                    last = last.right
                last.right = node.right
                node.right = node.left
                node.left = None
            node = node.right
```

```python check
import random

def preorder(node):
    return [node.val, *preorder(node.left), *preorder(node.right)] if node else []

def chain(node):
    values = []
    while node:
        assert node.left is None
        values.append(node.val)
        node = node.right
    return values

random.seed(1)
for size in range(40):
    tree = None
    for value in random.sample(range(100), size):
        if tree is None:
            tree = TreeNode(value)
            continue
        node = tree
        while True:
            side = random.choice(["left", "right"])
            if getattr(node, side) is None:
                setattr(node, side, TreeNode(value))
                break
            node = getattr(node, side)
    expected = preorder(tree)
    Solution().flatten(tree)
    assert chain(tree) == expected
```

```typescript
function flatten(root: TreeNode | null): void {
  let node = root;
  while (node !== null) {
    if (node.left !== null) {
      let last = node.left;
      while (last.right !== null) last = last.right;
      last.right = node.right;
      node.right = node.left;
      node.left = null;
    }
    node = node.right;
  }
}
```

```typescript check
const tree = treeFrom([1, 2, 5, 3, 4, null, 6]);
flatten(tree);
const values: number[] = [];
for (let node = tree; node; node = node.right) {
  assert.equal(node.left, null);
  values.push(node.val);
}
assert.deepEqual(values, [1, 2, 3, 4, 5, 6]);
flatten(null);
```

::tabs-end

### Complexity

- Time: $O(n)$.
- Space: $O(1)$.

## Common Pitfalls

### Losing the right part

If you set `node.right = node.left` first, nothing points to the old right part any more. Hang it up before you overwrite the link.

### Leaving the left links

The result must be a chain of right links only. If `left` still points somewhere, the tree now has a loop or a node with two parents.
