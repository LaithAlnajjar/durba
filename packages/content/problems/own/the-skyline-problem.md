---
number: 218
title: The Skyline Problem
difficulty: Hard
pattern: Intervals
summary: 'Each building stands on the ground from `left` to `right` and has a height. Seen from far away, they form one outline. Return the points where its height changes, from left to right, as `[x, new height]`.'
example: { input: 'buildings = [[1, 5, 4], [3, 7, 6]]', output: '[[1, 4], [3, 6], [7, 0]]', why: 'The second building is taller and hides the end of the first.' }
complexity: 'Aim for `O(n log n)` time.'
hints:
  - 'The outline can only change where a building starts or ends.'
  - 'Walk over these places from left to right. At each place, what do you need to know about the buildings that are standing there?'
  - 'Only the tallest one. Keep them in a heap, and remove a finished building only when it gets to the top.'
---
## 1. A sweep with the tallest on top

### Intuition

The height of the outline at any place is that of the tallest building standing there, or 0. It can only change where a building starts or ends. So visit just these places from left to right, and at each one ask for the tallest.

A heap gives the tallest quickly. Buildings go in when they start. The trouble is taking them out: the one that ends is usually somewhere in the middle of the heap. The trick is **not to take it out yet**. A finished building does no harm while a taller one covers it. Only when it reaches the top must it go. So store the right end with each height, and before reading the top, remove finished buildings from there.

If the tallest height is the same as in the last point you wrote down, nothing changed, so write nothing.

### Algorithm

1. Collect all left and right ends, without repeats, in order.
2. At each place `x`, add all buildings that start at `x` or before.
3. Remove buildings from the top of the heap while they end at `x` or before.
4. If the height on top, or 0, differs from the last one, add a point.

::tabs-start

```python
import heapq


class Solution:
    def getSkyline(self, buildings: list[list[int]]) -> list[list[int]]:
        buildings.sort()
        places = sorted({x for left, right, _ in buildings for x in (left, right)})
        skyline = []
        standing = []  # (-height, right end), so the tallest is on top
        i = 0
        for x in places:
            while i < len(buildings) and buildings[i][0] <= x:
                _, right, height = buildings[i]
                heapq.heappush(standing, (-height, right))
                i += 1
            while standing and standing[0][1] <= x:
                heapq.heappop(standing)

            height = -standing[0][0] if standing else 0
            if not skyline or skyline[-1][1] != height:
                skyline.append([x, height])
        return skyline
```

```python check
import random

def slow(buildings):
    points, last = [], 0
    for x in range(0, 15):
        height = max((h for a, b, h in buildings if a <= x < b), default=0)
        if height != last:
            points.append([x, height])
            last = height
    return points

assert Solution().getSkyline([[1, 5, 4], [3, 7, 6]]) == [[1, 4], [3, 6], [7, 0]]
random.seed(1)
for _ in range(500):
    buildings = [
        [*sorted(random.sample(range(12), 2)), random.randint(1, 5)]
        for _ in range(random.randint(1, 6))
    ]
    assert Solution().getSkyline([b[:] for b in buildings]) == slow(buildings), buildings
```

```typescript
// TypeScript has no heap. LeetCode provides MaxPriorityQueue, which you may use in an interview
// after asking. This version is small enough to write yourself.
class MaxHeap {
  private items: { height: number; right: number }[] = [];

  top() {
    return this.items[0];
  }

  push(item: { height: number; right: number }) {
    const { items } = this;
    items.push(item);
    for (let i = items.length - 1; i > 0; ) {
      const parent = (i - 1) >> 1;
      if (items[parent].height >= items[i].height) break;
      [items[parent], items[i]] = [items[i], items[parent]];
      i = parent;
    }
  }

  pop() {
    const { items } = this;
    const last = items.pop()!;
    if (items.length === 0) return;
    items[0] = last;
    for (let i = 0; ; ) {
      let largest = i;
      for (const child of [2 * i + 1, 2 * i + 2]) {
        if (child < items.length && items[child].height > items[largest].height) largest = child;
      }
      if (largest === i) return;
      [items[largest], items[i]] = [items[i], items[largest]];
      i = largest;
    }
  }
}

function getSkyline(buildings: number[][]): number[][] {
  buildings.sort((a, b) => a[0] - b[0]);
  const places = [...new Set(buildings.flatMap(([left, right]) => [left, right]))];
  places.sort((a, b) => a - b);

  const skyline: number[][] = [];
  const standing = new MaxHeap();
  let last = 0;
  let i = 0;
  for (const x of places) {
    for (; i < buildings.length && buildings[i][0] <= x; i++) {
      const [, right, height] = buildings[i];
      standing.push({ height, right });
    }
    while (standing.top() && standing.top().right <= x) standing.pop();

    const height = standing.top()?.height ?? 0;
    if (height !== last) {
      skyline.push([x, height]);
      last = height;
    }
  }
  return skyline;
}
```

```typescript check
assert.deepEqual(getSkyline([[1, 5, 4], [3, 7, 6]]), [[1, 4], [3, 6], [7, 0]]);
assert.deepEqual(
  getSkyline([[2, 9, 10], [3, 7, 15], [5, 12, 12], [15, 20, 10], [19, 24, 8]]),
  [[2, 10], [3, 15], [7, 12], [12, 0], [15, 10], [20, 8], [24, 0]],
);
assert.deepEqual(getSkyline([[0, 2, 3], [2, 5, 3]]), [[0, 3], [5, 0]]);
```

::tabs-end

### Complexity

- Time: $O(n \log n)$. Each building goes into the heap once and comes out once.
- Space: $O(n)$.

## Common Pitfalls

### Writing points too early

Several buildings can start or end at the same place. If you write a point for each of them, you get small steps that don't exist. Handle the whole place first, then look at the height once.

### Ending a building at its right end

At `x = right` the building is already gone. That is why the heap drops buildings that end at `x` **or before**.
