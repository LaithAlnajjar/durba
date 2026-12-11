---
number: 1004
title: Max Consecutive Ones III
difficulty: Medium
pattern: Sliding Window
summary: 'A list contains only zeros and ones. You may turn at most `k` zeros into ones. How long can a row of ones get?'
example: { input: 'nums = [1, 0, 0, 1, 1, 0, 1, 1], k = 1', output: '5', why: 'Turn the last zero, and the row from position 3 to the end has five ones.' }
complexity: 'Aim for one pass, `O(n)` time and constant extra memory.'
hints:
  - 'You never have to change the list. Say what the final row looks like in the original list.'
  - 'It is a part with at most `k` zeros. So look for the longest one.'
  - 'Grow a window on the right and count its zeros. When there are too many, move the left end until one zero has left.'
---
## 1. The longest window with at most k zeros

### Intuition

Turning zeros sounds like trying out choices. But look at the result: a row of ones that used to be a part of the list with at most `k` zeros in it. Every such part can be turned into ones, and nothing else can. So the question is only: **how long is the longest part with at most `k` zeros?**

That is a window. Adding a number on the right can only raise the count of zeros, and taking one off the left can only lower it. So when a window has too many zeros, every longer window with the same left end has too many as well, and the left end can move for good.

### Algorithm

1. Add each number on the right. If it is a zero, count it.
2. While there are more than `k` zeros, take numbers off the left.
3. The window is valid now. Compare its length with the best.

::tabs-start

```python
class Solution:
    def longestOnes(self, nums: list[int], k: int) -> int:
        left = zeros = best = 0
        for right, num in enumerate(nums):
            if num == 0:
                zeros += 1
            while zeros > k:
                if nums[left] == 0:
                    zeros -= 1
                left += 1
            best = max(best, right - left + 1)
        return best
```

```python check
from itertools import product

assert Solution().longestOnes([1, 0, 0, 1, 1, 0, 1, 1], 1) == 5
for length in range(8):
    for nums in product((0, 1), repeat=length):
        for k in range(4):
            parts = [nums[i:j] for i in range(length) for j in range(i + 1, length + 1)]
            slow = max([len(p) for p in parts if p.count(0) <= k], default=0)
            assert Solution().longestOnes(list(nums), k) == slow
```

```typescript
function longestOnes(nums: number[], k: number): number {
  let left = 0;
  let zeros = 0;
  let best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeros++;
    while (zeros > k) {
      if (nums[left] === 0) zeros--;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

```typescript check
assert.equal(longestOnes([1, 0, 0, 1, 1, 0, 1, 1], 1), 5);
assert.equal(longestOnes([0, 0, 0], 0), 0);
assert.equal(longestOnes([0, 0, 0], 5), 3);
assert.equal(longestOnes([1, 1], 0), 2);
```

::tabs-end

### Complexity

- Time: $O(n)$. Each end of the window moves `n` times at most.
- Space: $O(1)$.

## Common Pitfalls

### Really turning the zeros

If you change the list, you have to remember which zeros to turn back when the window moves. Counting is enough.

### A follow-up: which zeros?

An interviewer may ask for the positions to turn, not only the length. Remember the left end of the best window, then list the zeros inside it at the end.
