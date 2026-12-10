---
number: 31
title: Next Permutation
difficulty: Medium
pattern: Arrays & Hashing
summary: 'Think of a list of numbers as one way to order them. Change it, in place, into the next larger order, the one a dictionary would print right after it. If it is already the largest order, go back to the smallest.'
example: { input: 'nums = [2, 1, 4, 3]', output: '[2, 3, 1, 4]', why: 'No order lies between these two.' }
complexity: 'Aim for `O(n)` time and no extra list.'
hints:
  - 'Write down all orders of 1, 2, 3 in dictionary order. Which end of the list changes the most?'
  - 'Walk from the right while the numbers grow. That part is already in its largest order, so it can’t be improved on its own. The number just before it has to change.'
  - 'Swap that number with the smallest larger one to its right. Then make everything behind it as small as possible.'
---
## 1. Change the last place that can grow

### Intuition

The next order should differ as far to the right as possible, because a change on the left is a bigger step.

Look at the end of the list. A part that only falls from left to right, such as `4, 3` in `[2, 1, 4, 3]`, is already in its largest order. Nothing inside it can give a larger one. So the number just before that part must change. Call it the **pivot**.

The pivot has to become larger, but only just. Take the smallest number behind it that is larger than it. The part behind it falls, so this is the first larger number you meet from the right.

After the swap, the part behind still falls from left to right. We want the smallest order there, which is the rising one. Reversing is enough. You don't need to sort.

### Algorithm

1. From the right, find the first `i` with `nums[i] < nums[i + 1]`.
2. If there is one, find the first `j` from the right with `nums[j] > nums[i]` and swap the two.
3. Reverse everything after `i`. If there was no pivot, this reverses the whole list.

::tabs-start

```python
class Solution:
    def nextPermutation(self, nums: list[int]) -> None:
        i = len(nums) - 2
        while i >= 0 and nums[i] >= nums[i + 1]:
            i -= 1

        if i >= 0:
            j = len(nums) - 1
            while nums[j] <= nums[i]:
                j -= 1
            nums[i], nums[j] = nums[j], nums[i]

        left, right = i + 1, len(nums) - 1
        while left < right:
            nums[left], nums[right] = nums[right], nums[left]
            left += 1
            right -= 1
```

```python check
from itertools import permutations

for values in ([1, 2, 3, 4], [1, 2, 2, 3], [5, 5]):
    orders = sorted(set(permutations(values)))
    for now, after in zip(orders, orders[1:] + orders[:1]):
        nums = list(now)
        Solution().nextPermutation(nums)
        assert nums == list(after)
```

```typescript
function nextPermutation(nums: number[]): void {
  const swap = (a: number, b: number) => {
    [nums[a], nums[b]] = [nums[b], nums[a]];
  };

  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;

  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) j--;
    swap(i, j);
  }

  for (let left = i + 1, right = nums.length - 1; left < right; left++, right--) {
    swap(left, right);
  }
}
```

```typescript check
const step = (nums: number[]) => {
  nextPermutation(nums);
  return nums;
};
assert.deepEqual(step([2, 1, 4, 3]), [2, 3, 1, 4]);
assert.deepEqual(step([3, 2, 1]), [1, 2, 3]);
assert.deepEqual(step([1, 1, 5]), [1, 5, 1]);
assert.deepEqual(step([1]), [1]);
```

::tabs-end

### Complexity

- Time: $O(n)$. Each of the three walks passes over the list once at most.
- Space: $O(1)$.

## Common Pitfalls

### Forgetting equal numbers

Both comparisons need the equals sign. With `[1, 5, 1]`, a pivot must be strictly smaller than its neighbour, and the swap partner strictly larger than the pivot. Otherwise you "swap" two equal numbers and end up with a smaller order.

### Sorting the rest

Sorting gives the right answer but costs $O(n \log n)$. The part is known to fall, so reversing it does the same work in one pass.
