---
number: 968
title: Binary Tree Cameras
difficulty: Hard
pattern: Trees
summary: 'A camera on a node of a binary tree watches that node, its parent and its children. Return the smallest number of cameras that watch every node.'
example: { input: 'root = [0, 0, null, 0, 0]', output: '1', why: 'One camera on the node with two children sees all four.' }
complexity: 'Aim for `O(n)` time and `O(h)` space, where `h` is the height.'
hints:
  - 'What does a node have to know about its child, to decide for itself?'
  - 'A child has a camera, or it is watched, or nobody watches it yet.'
  - 'Where is a camera more useful: on a leaf, or on the parent of the leaf?'
---
## 1. Three Numbers for Each Node

### Intuition

For each node, there are three situations. Work out how few cameras its subtree needs in each:

- **camera**: there's one on this node. Then the children may be in any situation.
- **seen**: no camera here, but at least one child has one. The other child has to be taken care of as well.
- **unseen**: nobody watches it yet, so the parent has to. Both children are seen, and have no camera.

An empty child can't hold a camera, so that costs infinity. It needs nothing, so the other two cost 0.

At the root, nobody can come to help later. So only the first two count.

### Algorithm

1. Visit the children first.
2. Combine their numbers into three for this node.
3. At the root, return the smaller of `camera` and `seen`.

::tabs-start

```python
class Solution:
    def minCameraCover(self, root: Optional[TreeNode]) -> int:
        def visit(node):
            if node is None:
                return float("inf"), 0, 0
            left, right = visit(node.left), visit(node.right)
            camera = 1 + min(left) + min(right)
            seen = min(left[0] + min(right[:2]), right[0] + min(left[:2]))
            unseen = left[1] + right[1]
            return camera, seen, unseen

        return min(visit(root)[:2])
```

```python check
s = Solution()
assert s.minCameraCover(tree_from([0, 0, None, 0, 0])) == 1
assert s.minCameraCover(tree_from([0, 0, None, 0, None, 0, None, None, 0])) == 2
assert s.minCameraCover(tree_from([0])) == 1
```

```typescript
function minCameraCover(root: TreeNode | null): number {
    function visit(node: TreeNode | null): [number, number, number] {
        if (!node) return [Infinity, 0, 0];
        const left = visit(node.left), right = visit(node.right);
        const camera = 1 + Math.min(...left) + Math.min(...right);
        const seen = Math.min(
            left[0] + Math.min(right[0], right[1]),
            right[0] + Math.min(left[0], left[1]),
        );
        return [camera, seen, left[1] + right[1]];
    }

    const [camera, seen] = visit(root);
    return Math.min(camera, seen);
}
```

```typescript check
assert.equal(minCameraCover(treeFrom([0, 0, null, 0, 0])), 1);
assert.equal(minCameraCover(treeFrom([0, 0, null, 0, null, 0, null, null, 0])), 2);
assert.equal(minCameraCover(treeFrom([0])), 1);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(h)$ for the calls

## 2. Greedy From the Leaves

### Intuition

Somebody has to watch each leaf: a camera on the leaf itself, or on its parent. The **parent** is never worse. It sees the leaf, and also the other child and its own parent.

So go from the bottom up, and only place a camera when it can't wait any longer: when a **child isn't watched yet**.

Each node then only has to say which situation it's in:

- a child is unseen → this node gets a camera
- otherwise, a child has a camera → this node is seen
- otherwise → this node is unseen, and leaves it to its parent

Empty children count as seen. If the root ends up unseen, it needs one more.

### Algorithm

1. Visit the children first.
2. Decide by the three rules, and count each camera.
3. Add one if the root is unseen.

::tabs-start

```python
class Solution:
    def minCameraCover(self, root: Optional[TreeNode]) -> int:
        cameras = 0

        def visit(node) -> str:
            nonlocal cameras
            if node is None:
                return "seen"
            children = {visit(node.left), visit(node.right)}
            if "unseen" in children:
                cameras += 1
                return "camera"
            return "seen" if "camera" in children else "unseen"

        if visit(root) == "unseen":
            cameras += 1
        return cameras
```

```python check
s = Solution()
assert s.minCameraCover(tree_from([0, 0, None, 0, 0])) == 1
assert s.minCameraCover(tree_from([0, 0, None, 0, None, 0, None, None, 0])) == 2
assert s.minCameraCover(tree_from([0])) == 1
import random
def three(node):
    if node is None:
        return float("inf"), 0, 0
    a, b = three(node.left), three(node.right)
    return 1 + min(a) + min(b), min(a[0] + min(b[:2]), b[0] + min(a[:2])), a[1] + b[1]
def grow(n):
    if n == 0:
        return None
    k = random.randint(0, n - 1)
    return TreeNode(0, grow(k), grow(n - 1 - k))
for _ in range(200):
    t = grow(random.randint(1, 12))
    assert s.minCameraCover(t) == min(three(t)[:2])
```

```typescript
function minCameraCover(root: TreeNode | null): number {
    let cameras = 0;

    function visit(node: TreeNode | null): 'camera' | 'seen' | 'unseen' {
        if (!node) return 'seen';
        const children = [visit(node.left), visit(node.right)];
        if (children.includes('unseen')) {
            cameras++;
            return 'camera';
        }
        return children.includes('camera') ? 'seen' : 'unseen';
    }

    if (visit(root) === 'unseen') cameras++;
    return cameras;
}
```

```typescript check
assert.equal(minCameraCover(treeFrom([0, 0, null, 0, 0])), 1);
assert.equal(minCameraCover(treeFrom([0, 0, null, 0, null, 0, null, null, 0])), 2);
assert.equal(minCameraCover(treeFrom([0])), 1);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(h)$

## Common Pitfalls

### Forgetting the root

A single node has no children that need help, so it reports "unseen". Nobody comes after it. Without the last check, the answer would be 0.

### Empty children as "unseen"

Then every leaf would get a camera. An empty place needs nobody to watch it, so it's "seen".

### Starting from the root

From the top, you can't tell whether a camera is needed here. It depends on how far down the leaves are. From the bottom, the decision is clear.
