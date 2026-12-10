---
number: 525
title: Contiguous Array
difficulty: Medium
pattern: Arrays & Hashing
summary: 'A list contains only zeros and ones. Find the length of the longest part with as many zeros as ones.'
example: { input: 'nums = [1, 1, 0, 1, 0, 0, 0]', output: '6', why: 'The first six numbers hold three of each.' }
complexity: 'Aim for `O(n)` time and `O(n)` memory.'
hints:
  - 'Counting two things at once is awkward. Can you turn "as many zeros as ones" into a statement about one sum?'
  - 'Count a 1 as +1 and a 0 as -1. Now you are looking for the longest part with sum 0.'
  - 'A part has sum 0 when the running total is the same before and after it. So remember where each total appeared for the first time.'
---
## 1. Equal totals, as far apart as possible

### Intuition

Count each 1 as +1 and each 0 as -1. A part with as many zeros as ones then adds up to 0.

Now walk through the list with a running total. If the total is 2 at one place and 2 again later, everything in between added nothing. So that part is balanced. The question becomes: **which two places with the same total are the furthest apart?**

For the longest part you want the earliest place with the same total. So a map stores the first position of each total and never changes it.

A window doesn't work here. Adding a number can move the total in either direction, so you can't tell which end should move.

### Algorithm

1. Note that total 0 was there before the list began, at position -1.
2. Update the total with each number.
3. If this total was seen before, compare the distance with the best. If not, store the position.

::tabs-start

```python
class Solution:
    def findMaxLength(self, nums: list[int]) -> int:
        first_seen = {0: -1}
        total = best = 0
        for i, num in enumerate(nums):
            total += 1 if num == 1 else -1
            if total in first_seen:
                best = max(best, i - first_seen[total])
            else:
                first_seen[total] = i
        return best
```

```python check
from itertools import product

assert Solution().findMaxLength([1, 1, 0, 1, 0, 0, 0]) == 6
for length in range(1, 10):
    for nums in product((0, 1), repeat=length):
        slow = max(
            j - i
            for i in range(length + 1)
            for j in range(i, length + 1)
            if 2 * sum(nums[i:j]) == j - i
        )
        assert Solution().findMaxLength(list(nums)) == slow
```

```typescript
function findMaxLength(nums: number[]): number {
  const firstSeen = new Map([[0, -1]]);
  let total = 0;
  let best = 0;
  for (let i = 0; i < nums.length; i++) {
    total += nums[i] === 1 ? 1 : -1;
    const start = firstSeen.get(total);
    if (start === undefined) firstSeen.set(total, i);
    else best = Math.max(best, i - start);
  }
  return best;
}
```

```typescript check
assert.equal(findMaxLength([1, 1, 0, 1, 0, 0, 0]), 6);
assert.equal(findMaxLength([0, 1]), 2);
assert.equal(findMaxLength([1, 1, 1]), 0);
assert.equal(findMaxLength([0, 0, 1, 0, 0, 0, 1, 1]), 6);
```

::tabs-end

### Complexity

- Time: $O(n)$. One pass with one lookup for each number.
- Space: $O(n)$. There can be a new total at every position.

## Common Pitfalls

### Updating the position every time

If you overwrite the stored position, you get the closest earlier place, and so the shortest part. Store a total only when it is new.

### Forgetting the start

Without the entry for total 0 at position -1, a balanced part that begins at the first number is never found.
