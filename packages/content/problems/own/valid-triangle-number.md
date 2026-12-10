---
number: 611
title: Valid Triangle Number
difficulty: Medium
pattern: Two Pointers
summary: 'Given a list of lengths, count the groups of three that can form a triangle. Two groups that use different positions count separately, even if their lengths are the same.'
example: { input: 'nums = [2, 3, 4, 4]', output: '4', why: '2-3-4 twice, once for each 4, then 2-4-4 and 3-4-4.' }
complexity: 'Aim for `O(n²)` time.'
hints:
  - 'Three lengths form a triangle when the two shorter ones together are longer than the longest. What helps you to know which one is the longest?'
  - 'Sort, then fix the longest side. Now you need to count pairs before it with a sum above its length.'
  - 'Put two pointers at the ends. If the pair is long enough, every pair with a larger left side is too, so you can count them all at once.'
---
## 1. Fix the longest side

### Intuition

Three lengths form a triangle when each pair is longer than the third side. If you know the longest side, only one check is left: the two shorter sides together must be longer than it. Sorting tells you which one is the longest.

So take each number as the longest side `c` and look at the numbers before it. Put `left` at the start and `right` just before `c`.

- If `nums[left] + nums[right] > c`, then moving `left` to the right only makes the sum larger. So **every** position from `left` to `right - 1` works with this `right`. That is `right - left` pairs, counted in one step. Then `right` is finished.
- If the sum is too small, `left` is too short even with the largest partner that is left. It can go.

Each step removes one number for good, and no pair is missed.

### Algorithm

1. Sort the list.
2. For each position `k` from 2 on, take `nums[k]` as the longest side.
3. Move `left` and `right` towards each other as above, and add `right - left` when the pair works.

::tabs-start

```python
class Solution:
    def triangleNumber(self, nums: list[int]) -> int:
        nums.sort()
        count = 0
        for k in range(2, len(nums)):
            left, right = 0, k - 1
            while left < right:
                if nums[left] + nums[right] > nums[k]:
                    count += right - left
                    right -= 1
                else:
                    left += 1
        return count
```

```python check
import random
from itertools import combinations

def slow(nums):
    return sum(a + b > c for a, b, c in combinations(sorted(nums), 3))

assert Solution().triangleNumber([2, 3, 4, 4]) == 4
assert Solution().triangleNumber([0, 0, 0]) == 0
assert Solution().triangleNumber([1]) == 0
random.seed(1)
for _ in range(200):
    nums = [random.randint(0, 9) for _ in range(random.randint(0, 9))]
    assert Solution().triangleNumber(nums[:]) == slow(nums)
```

```typescript
function triangleNumber(nums: number[]): number {
  nums.sort((a, b) => a - b);
  let count = 0;
  for (let k = 2; k < nums.length; k++) {
    let left = 0;
    let right = k - 1;
    while (left < right) {
      if (nums[left] + nums[right] > nums[k]) {
        count += right - left;
        right--;
      } else {
        left++;
      }
    }
  }
  return count;
}
```

```typescript check
assert.equal(triangleNumber([2, 3, 4, 4]), 4);
assert.equal(triangleNumber([4, 2, 3, 4]), 4);
assert.equal(triangleNumber([10, 2, 3]), 0);
assert.equal(triangleNumber([0, 1, 1]), 0);
assert.equal(triangleNumber([]), 0);
```

::tabs-end

### Complexity

- Time: $O(n^2)$. For each longest side the two pointers pass over the part before it once. Sorting costs less than that.
- Space: $O(1)$ besides what sorting uses.

## Common Pitfalls

### Fixing the shortest side

With the shortest side fixed, both other sides move in the same direction, and neither can be ruled out at the ends. Fix the longest one, so that the two pointers have opposite effects.

### Stopping the longest side too early

The longest side must reach position 2, the third number. A loop that ends at position 3 misses the group made of the first three.
