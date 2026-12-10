---
number: 713
title: Subarray Product Less Than K
difficulty: Medium
pattern: Sliding Window
summary: 'Given a list of positive whole numbers and a limit `k`, count the parts of the list whose numbers multiply to less than `k`. A part is one or more numbers next to each other.'
example: { input: 'nums = [2, 5, 3, 4], k = 16', output: '7', why: 'The four single numbers, then [2, 5], [5, 3] and [3, 4].' }
complexity: 'Aim for `O(n)` time and constant extra memory.'
hints:
  - 'All numbers are at least 1. What happens to the product when a part gets longer?'
  - 'Keep a window with a product below `k`. Divide when a number leaves on the left.'
  - 'For a fixed right end, every start from `left` to `right` gives a valid part. How many is that?'
---
## 1. Count the parts that end here

### Intuition

All numbers are 1 or more, so a longer part never has a smaller product. That one-way behaviour is what a sliding window needs.

For each right end, move `left` until the product is below `k`. Then the part from `left` to `right` works. Every shorter part with the same right end works too, because it only leaves numbers out. There are `right - left + 1` of them.

Counting by right end also makes sure that nothing is counted twice, because every part has exactly one right end.

### Algorithm

1. If `k` is 1 or less, return 0. No product of such numbers is below 1.
2. Multiply each new number into the window.
3. While the product is `k` or more, divide by the number on the left and move `left`.
4. Add `right - left + 1`.

::tabs-start

```python
class Solution:
    def numSubarrayProductLessThanK(self, nums: list[int], k: int) -> int:
        if k <= 1:
            return 0

        left = count = 0
        product = 1
        for right, num in enumerate(nums):
            product *= num
            while product >= k:
                product //= nums[left]
                left += 1
            count += right - left + 1
        return count
```

```python check
import random
from math import prod

def slow(nums, k):
    n = len(nums)
    return sum(prod(nums[i:j]) < k for i in range(n) for j in range(i + 1, n + 1))

assert Solution().numSubarrayProductLessThanK([2, 5, 3, 4], 16) == 7
random.seed(1)
for _ in range(300):
    nums = [random.randint(1, 6) for _ in range(random.randint(0, 8))]
    k = random.randint(0, 60)
    assert Solution().numSubarrayProductLessThanK(nums, k) == slow(nums, k)
```

```typescript
function numSubarrayProductLessThanK(nums: number[], k: number): number {
  if (k <= 1) return 0;

  let left = 0;
  let count = 0;
  let product = 1;
  for (let right = 0; right < nums.length; right++) {
    product *= nums[right];
    while (product >= k) {
      product /= nums[left];
      left++;
    }
    count += right - left + 1;
  }
  return count;
}
```

```typescript check
assert.equal(numSubarrayProductLessThanK([2, 5, 3, 4], 16), 7);
assert.equal(numSubarrayProductLessThanK([1, 1, 1], 1), 0);
assert.equal(numSubarrayProductLessThanK([1, 1, 1], 2), 6);
assert.equal(numSubarrayProductLessThanK([50, 2], 10), 1);
```

::tabs-end

### Complexity

- Time: $O(n)$. Each number enters and leaves the window once at most.
- Space: $O(1)$.

## Common Pitfalls

### Leaving out the check for small k

With `k` at 1 or 0 the product never gets below the limit, not even for an empty window. The inner loop then runs past the right end. That is what the first line prevents.

### Adding 1 instead of the window length

Adding 1 for each right end counts only the longest part that ends there. The shorter ones count as well.
