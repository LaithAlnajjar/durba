---
number: 986
title: Interval List Intersections
difficulty: Medium
pattern: Intervals
summary: 'Two people each give you a list of busy times, sorted and without overlaps inside a list. Return all times at which both are busy. A shared single point counts.'
example: { input: 'first = [[0, 4], [7, 10]], second = [[2, 5], [8, 9], [10, 12]]', output: '[[2, 4], [8, 9], [10, 10]]' }
complexity: 'Aim for `O(n + m)` time.'
hints:
  - 'When do two ranges overlap, and what is the shared part?'
  - 'It goes from the later start to the earlier end. If that start lies after that end, there is none.'
  - 'Keep one position in each list. After comparing two ranges, which of them can’t meet anything new?'
---
## 1. Drop the one that ends first

### Intuition

Two ranges share the time from the **later start** to the **earlier end**. If the later start comes after the earlier end, they share nothing.

You don't have to compare every pair. Look at the first range of each list. The one that ends first is finished after this comparison. The next range of the other list starts even later than the current one ends, so it can't reach back. So move on in the list whose range ended first.

This is the same walk as merging two sorted lists.

### Algorithm

1. Put `i` and `j` at the start of the two lists.
2. Work out the later start and the earlier end. If they fit, add the shared part.
3. Move the position whose range ends first. Stop when one list is finished.

::tabs-start

```python
class Solution:
    def intervalIntersection(
        self, firstList: list[list[int]], secondList: list[list[int]]
    ) -> list[list[int]]:
        shared = []
        i = j = 0
        while i < len(firstList) and j < len(secondList):
            start = max(firstList[i][0], secondList[j][0])
            end = min(firstList[i][1], secondList[j][1])
            if start <= end:
                shared.append([start, end])

            if firstList[i][1] < secondList[j][1]:
                i += 1
            else:
                j += 1
        return shared
```

```python check
import random

def ranges():
    points = sorted(random.sample(range(20), 2 * random.randint(0, 4)))
    return [points[i : i + 2] for i in range(0, len(points), 2)]

def slow(first, second):
    parts = [[max(a, c), min(b, d)] for a, b in first for c, d in second]
    return sorted(p for p in parts if p[0] <= p[1])

solve = Solution().intervalIntersection
assert solve([[0, 4], [7, 10]], [[2, 5], [8, 9], [10, 12]]) == [[2, 4], [8, 9], [10, 10]]
random.seed(1)
for _ in range(300):
    first, second = ranges(), ranges()
    assert solve(first, second) == slow(first, second)
```

```typescript
function intervalIntersection(firstList: number[][], secondList: number[][]): number[][] {
  const shared: number[][] = [];
  let i = 0;
  let j = 0;
  while (i < firstList.length && j < secondList.length) {
    const start = Math.max(firstList[i][0], secondList[j][0]);
    const end = Math.min(firstList[i][1], secondList[j][1]);
    if (start <= end) shared.push([start, end]);

    if (firstList[i][1] < secondList[j][1]) i++;
    else j++;
  }
  return shared;
}
```

```typescript check
assert.deepEqual(
  intervalIntersection([[0, 4], [7, 10]], [[2, 5], [8, 9], [10, 12]]),
  [[2, 4], [8, 9], [10, 10]],
);
assert.deepEqual(intervalIntersection([[1, 3]], []), []);
assert.deepEqual(intervalIntersection([[1, 2]], [[3, 4]]), []);
```

::tabs-end

### Complexity

- Time: $O(n + m)$. Each step finishes one range.
- Space: $O(1)$ besides the answer.

## Common Pitfalls

### Moving the one that starts first

A range that starts early can be long and overlap many ranges of the other list. Decide by the end, not by the start.

### Mixing it up with merging

Merging two lists of ranges gives the times when **at least one** is busy. A common interview variant asks for that instead. The walk is the same, but there you extend the last range of the answer.
