---
number: 1438
title: Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit
difficulty: Medium
pattern: Sliding Window
summary: 'Find the length of the longest part of a list in which no two numbers are further apart than `limit`.'
example: { input: 'nums = [8, 3, 5, 4, 9], limit = 2', output: '3', why: 'In [3, 5, 4] the largest and smallest differ by 2.' }
complexity: 'Aim for `O(n)` time.'
hints:
  - 'You don’t have to compare all pairs. Which two numbers of a part are the furthest apart?'
  - 'So a window is valid when its largest number minus its smallest is within the limit. Sliding is easy. Knowing the two after a number leaves is the hard part.'
  - 'Keep two queues of numbers that can still become the largest, or the smallest. See Sliding Window Maximum.'
---
## 1. A window that knows its largest and smallest

### Intuition

If the largest and the smallest number of a part are within the limit, every other pair is too. So two numbers decide whether a window is valid.

A longer part never gets a smaller difference. That allows a sliding window: grow on the right, and move the left end when the difference is too large.

The question is how to know the largest number after the old largest has left. Use the idea from Sliding Window Maximum. A number can never be the largest again once a larger one has come in after it, because the newer one stays longer. So throw those out from the back. What is left falls from front to back, and the front is the largest. A second queue does the same for the smallest.

When the left end moves past the number at the front of a queue, that number leaves the queue as well.

### Algorithm

1. For each new number, remove smaller numbers from the back of `largest`, and larger ones from the back of `smallest`. Then add it to both.
2. While `largest[0] - smallest[0] > limit`, take `nums[left]` out of the window. If it is at the front of a queue, remove it there.
3. Compare the length of the window with the best.

::tabs-start

```python
from collections import deque


class Solution:
    def longestSubarray(self, nums: list[int], limit: int) -> int:
        largest, smallest = deque(), deque()
        left = best = 0
        for right, num in enumerate(nums):
            while largest and largest[-1] < num:
                largest.pop()
            while smallest and smallest[-1] > num:
                smallest.pop()
            largest.append(num)
            smallest.append(num)

            while largest[0] - smallest[0] > limit:
                if largest[0] == nums[left]:
                    largest.popleft()
                if smallest[0] == nums[left]:
                    smallest.popleft()
                left += 1
            best = max(best, right - left + 1)
        return best
```

```python check
import random

def slow(nums, limit):
    n = len(nums)
    parts = [nums[i:j] for i in range(n) for j in range(i + 1, n + 1)]
    return max(len(p) for p in parts if max(p) - min(p) <= limit)

assert Solution().longestSubarray([8, 3, 5, 4, 9], 2) == 3
random.seed(1)
for _ in range(400):
    nums = [random.randint(1, 7) for _ in range(random.randint(1, 10))]
    limit = random.randint(0, 5)
    assert Solution().longestSubarray(nums, limit) == slow(nums, limit)
```

```typescript
function longestSubarray(nums: number[], limit: number): number {
  // Each queue is a list with a front that moves, because shift() can be slow.
  const largest: number[] = [];
  const smallest: number[] = [];
  let largestFront = 0;
  let smallestFront = 0;
  let left = 0;
  let best = 0;

  for (let right = 0; right < nums.length; right++) {
    const num = nums[right];
    while (largest.length > largestFront && largest[largest.length - 1] < num) largest.pop();
    while (smallest.length > smallestFront && smallest[smallest.length - 1] > num) smallest.pop();
    largest.push(num);
    smallest.push(num);

    while (largest[largestFront] - smallest[smallestFront] > limit) {
      if (largest[largestFront] === nums[left]) largestFront++;
      if (smallest[smallestFront] === nums[left]) smallestFront++;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

```typescript check
assert.equal(longestSubarray([8, 3, 5, 4, 9], 2), 3);
assert.equal(longestSubarray([8, 2, 4, 7], 4), 2);
assert.equal(longestSubarray([10, 1, 2, 4, 7, 2], 5), 4);
assert.equal(longestSubarray([4, 2, 2, 2, 4, 4, 2, 2], 0), 3);
```

::tabs-end

### Complexity

- Time: $O(n)$. Each number enters and leaves each queue once at most.
- Space: $O(n)$ for the queues.

## Common Pitfalls

### Throwing out equal numbers

With `<=` instead of `<`, a repeated largest number is kept only once. When the first copy leaves the window, the queue loses the value although the second copy is still inside. Storing positions instead of values avoids the question.

### Reaching for a heap first

Two heaps also work in $O(n \log n)$, if you skip numbers that have already left. That is a fine first answer. Say that the queues save the logarithm.
