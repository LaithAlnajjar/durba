---
number: 992
title: Subarrays with K Different Integers
difficulty: Hard
pattern: Sliding Window
summary: 'Count the parts of a list that contain exactly `k` different values. A part is one or more numbers next to each other.'
example: { input: 'nums = [1, 2, 1, 3], k = 2', output: '4', why: '[1, 2], [2, 1], [1, 3] and [1, 2, 1].' }
complexity: 'Aim for `O(n)` time.'
hints:
  - 'For a fixed right end, the starts that give exactly `k` values lie in the middle. Further left there are too many, further right too few. A single window can’t hold on to both borders.'
  - 'Counting the parts with **at most** `k` different values is easy with one window.'
  - 'Exactly `k` is "at most `k`" without "at most `k - 1`".'
---
## 1. At most k, minus at most k - 1

### Intuition

"Exactly `k`" is awkward for a window. Suppose the window has exactly `k` values. Should the left end move? Moving may keep the number of values or lower it, and you would need to count both outcomes.

"**At most** `k`" behaves well. If a part has at most `k` values, every shorter part inside it does too. So for each right end you find the furthest valid left end, and all `right - left + 1` parts ending there count.

Now subtract. The parts with at most `k` values are those with exactly `k` and those with at most `k - 1`. Take the second group away and exactly `k` is left.

### Algorithm

1. Write a function that counts the parts with at most `limit` different values: a window with a map from value to count.
2. Return `at_most(k) - at_most(k - 1)`.

::tabs-start

```python
from collections import defaultdict


class Solution:
    def subarraysWithKDistinct(self, nums: list[int], k: int) -> int:
        def at_most(limit: int) -> int:
            counts = defaultdict(int)
            left = total = 0
            for right, num in enumerate(nums):
                counts[num] += 1
                while len(counts) > limit:
                    counts[nums[left]] -= 1
                    if counts[nums[left]] == 0:
                        del counts[nums[left]]
                    left += 1
                total += right - left + 1
            return total

        return at_most(k) - at_most(k - 1)
```

```python check
import random

def slow(nums, k):
    n = len(nums)
    return sum(len(set(nums[i:j])) == k for i in range(n) for j in range(i + 1, n + 1))

assert Solution().subarraysWithKDistinct([1, 2, 1, 3], 2) == 4
random.seed(1)
for _ in range(300):
    nums = [random.randint(1, 4) for _ in range(random.randint(1, 10))]
    k = random.randint(1, 4)
    assert Solution().subarraysWithKDistinct(nums, k) == slow(nums, k)
```

```typescript
function subarraysWithKDistinct(nums: number[], k: number): number {
  function atMost(limit: number): number {
    const counts = new Map<number, number>();
    let left = 0;
    let total = 0;
    for (let right = 0; right < nums.length; right++) {
      counts.set(nums[right], (counts.get(nums[right]) ?? 0) + 1);
      while (counts.size > limit) {
        const rest = counts.get(nums[left])! - 1;
        if (rest === 0) counts.delete(nums[left]);
        else counts.set(nums[left], rest);
        left++;
      }
      total += right - left + 1;
    }
    return total;
  }

  return atMost(k) - atMost(k - 1);
}
```

```typescript check
assert.equal(subarraysWithKDistinct([1, 2, 1, 3], 2), 4);
assert.equal(subarraysWithKDistinct([1, 2, 1, 2, 3], 2), 7);
assert.equal(subarraysWithKDistinct([1, 2, 1, 3, 4], 3), 3);
assert.equal(subarraysWithKDistinct([1], 2), 0);
```

::tabs-end

### Complexity

- Time: $O(n)$. Two passes, and in each one both ends only move forward.
- Space: $O(k)$. The map never holds more than `k + 1` values.

## Common Pitfalls

### Leaving zeros in the map

If a value with count 0 stays in the map, the size of the map is no longer the number of different values. Delete the entry.

### Moving the left end once and stopping

After a new value comes in, several old numbers may have to go before one value disappears completely. It has to be a `while`, not an `if`.
