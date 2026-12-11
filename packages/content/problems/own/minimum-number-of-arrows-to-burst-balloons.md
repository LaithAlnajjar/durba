---
number: 452
title: Minimum Number of Arrows to Burst Balloons
difficulty: Medium
pattern: Intervals
summary: 'Each balloon covers a range on the x axis, with both ends included. An arrow shot straight up at `x` bursts every balloon whose range contains `x`. What is the smallest number of arrows that bursts them all?'
example: { input: 'points = [[1, 4], [3, 6], [5, 8], [10, 12]]', output: '3', why: 'One at 4 bursts the first two, one at 8 the third, one at 12 the last.' }
complexity: 'Aim for `O(n log n)`, the cost of sorting.'
hints:
  - 'Look at the balloon that ends first. Some arrow has to hit it. Where is the best place?'
  - 'Its right end. Anything further left hits the same balloons or fewer.'
  - 'Sort by end. Shoot only when a balloon starts after the last arrow.'
---
## 1. Shoot as late as possible

### Intuition

Take the balloon whose range ends first. Some arrow must burst it, so some arrow lies inside its range. Which place is best? Every other balloon ends later. So if an arrow inside this range hits another balloon, moving it to the right end still hits it: that balloon has started already and hasn't ended yet. The right end is never worse than any other place.

Shoot there. All balloons that start at or before this point are gone. Among the rest, the one that ends first asks for the same decision again.

This is the same choice as in Non-overlapping Intervals. The arrows stand at the ends of the ranges you would keep there. The only difference is at the borders: here two ranges that share one point can be hit together.

### Algorithm

1. Sort the balloons by their end.
2. Keep the place of the last arrow.
3. If a balloon starts after it, shoot a new arrow at the end of this balloon.

::tabs-start

```python
class Solution:
    def findMinArrowShots(self, points: list[list[int]]) -> int:
        points.sort(key=lambda balloon: balloon[1])
        arrows = 0
        last = float("-inf")
        for start, end in points:
            if start > last:
                arrows += 1
                last = end
        return arrows
```

```python check
import random
from itertools import combinations

def slow(points):
    for size in range(1, len(points) + 1):
        for shots in combinations(range(0, 11), size):
            if all(any(a <= x <= b for x in shots) for a, b in points):
                return size
    return 0

assert Solution().findMinArrowShots([[1, 4], [3, 6], [5, 8], [10, 12]]) == 3
random.seed(1)
for _ in range(200):
    points = [sorted(random.sample(range(11), 2)) for _ in range(random.randint(0, 5))]
    assert Solution().findMinArrowShots([p[:] for p in points]) == slow(points)
```

```typescript
function findMinArrowShots(points: number[][]): number {
  points.sort((a, b) => a[1] - b[1]);
  let arrows = 0;
  let last = Number.NEGATIVE_INFINITY;
  for (const [start, end] of points) {
    if (start > last) {
      arrows++;
      last = end;
    }
  }
  return arrows;
}
```

```typescript check
assert.equal(findMinArrowShots([[1, 4], [3, 6], [5, 8], [10, 12]]), 3);
assert.equal(findMinArrowShots([[1, 2], [2, 3], [3, 4], [4, 5]]), 2);
assert.equal(findMinArrowShots([[-2147483646, -2147483645], [2147483646, 2147483647]]), 2);
assert.equal(findMinArrowShots([]), 0);
```

::tabs-end

### Complexity

- Time: $O(n \log n)$ for sorting. The walk is $O(n)$.
- Space: $O(1)$ besides what sorting uses.

## Common Pitfalls

### Using the wrong comparison

Balloons `[1, 2]` and `[2, 3]` both contain 2, so one arrow is enough. Shoot again only when `start > last`, not `start >= last`.

### Subtracting in a comparator

In Java, `(a, b) -> a[1] - b[1]` overflows for ends near the limits of an integer, and this problem has tests for that. Use `Integer.compare`. In TypeScript the subtraction is safe.
