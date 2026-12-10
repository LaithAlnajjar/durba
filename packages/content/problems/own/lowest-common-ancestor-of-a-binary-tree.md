---
number: 236
title: Lowest Common Ancestor of a Binary Tree
difficulty: Medium
pattern: Trees
summary: 'Given the root of a binary tree and two nodes `p` and `q` in it, find the deepest node that has both of them below it. A node counts as being below itself.'
example: { input: 'root = [3, 5, 1, 6, 2], p = 6, q = 2', output: '5', why: '5 is the parent of both. 3 is above them too, but higher up.' }
complexity: 'Aim for `O(n)` time.'
hints:
  - 'Stand at one node. If one of the two is in its left part and the other in its right part, what is the answer?'
  - 'Let the recursion report back what it found: nothing, one of the two nodes, or already the answer.'
  - 'If both sides report something, this node is the answer. If only one does, pass its report on.'
---
## 1. Let both sides report

### Intuition

The tree has no order, so you can't know in advance where `p` and `q` are. Ask both sides of a node.

Let the function return what it found in a part of the tree:

- nothing, if neither node is there,
- the node itself, if it is `p` or `q`,
- the answer, if both are there.

A node combines two reports. If **both** sides found something, one node is on the left and the other on the right. This is the deepest node with both below it, because each of its children has only one. If only one side found something, pass it up unchanged.

One case looks risky: what if `q` lies below `p`? The search stops at `p` and never sees `q`. The answer is still right. The other side finds nothing, so `p` is passed up to the top, and `p` is indeed the answer, because a node counts as being below itself. This relies on both nodes being in the tree, which the task promises.

### Algorithm

1. If the node is empty, or is `p` or `q`, return it.
2. Ask the left and the right side.
3. If both return something, return this node. Otherwise return the one that isn't empty.

::tabs-start

```python
class Solution:
    def lowestCommonAncestor(
        self, root: TreeNode | None, p: TreeNode, q: TreeNode
    ) -> TreeNode | None:
        if root is None or root is p or root is q:
            return root
        left = self.lowestCommonAncestor(root.left, p, q)
        right = self.lowestCommonAncestor(root.right, p, q)
        if left and right:
            return root
        return left or right
```

```python check
def nodes_of(root):
    return [root, *nodes_of(root.left), *nodes_of(root.right)] if root else []

def slow(root, p, q):
    both = [n for n in nodes_of(root) if p in nodes_of(n) and q in nodes_of(n)]
    return min(both, key=lambda n: len(nodes_of(n)))

tree = tree_from([3, 5, 1, 6, 2, 0, 8, None, None, 7, 4])
for p in nodes_of(tree):
    for q in nodes_of(tree):
        assert Solution().lowestCommonAncestor(tree, p, q) is slow(tree, p, q)
```

```typescript
function lowestCommonAncestor(
  root: TreeNode | null,
  p: TreeNode,
  q: TreeNode,
): TreeNode | null {
  if (root === null || root === p || root === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;
  return left ?? right;
}
```

```typescript check
const tree = treeFrom([3, 5, 1, 6, 2, 0, 8])!;
const five = tree.left!;
const one = tree.right!;
assert.equal(lowestCommonAncestor(tree, five.left!, five.right!), five);
assert.equal(lowestCommonAncestor(tree, five.left!, one.right!), tree);
assert.equal(lowestCommonAncestor(tree, five, five.right!), five);
```

::tabs-end

### Complexity

- Time: $O(n)$. Each node is visited once at most.
- Space: $O(h)$ for the recursion, where `h` is the height of the tree. A tree that is one long chain makes that $O(n)$.

## Common Pitfalls

### Using the rule for search trees

In a binary **search** tree you can compare values and walk down one side. Here the values have no order, so that gives wrong answers.

### Nodes that may be missing

A common follow-up is: what if `p` or `q` might not be in the tree? Then you can't stop at the first one you find. Visit every node, count how many of the two you met, and return the answer only if the count is 2.
