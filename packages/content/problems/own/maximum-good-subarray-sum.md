---
number: 3026
title: Maximum Good Subarray Sum
difficulty: Medium
pattern: Arrays & Hashing
summary: 'Given a list of numbers and a positive `k`, look at the stretches of the list whose first and last number differ by exactly `k`. Return the largest sum of such a stretch, or 0 if there is none.'
example: { input: 'nums = [4, -2, 1, 5, 2], k = 1', output: '8', why: '[4, -2, 1, 5] starts with 4 and ends with 5. Its sum is 8.' }
complexity: 'Aim for `O(n)` time and space.'
hints:
  - 'Stand at the last number of the stretch. Which two values could its first number have?'
  - 'A sum of a stretch is one prefix sum minus another. The end is fixed, so which earlier prefix sum do you want?'
  - 'For each value you have seen, remember only the smallest prefix sum in front of it.'
---
## 1. Remember the Cheapest Start

### Intuition

Trying all pairs of start and end takes $O(n^2)$. Fix the end instead. If the stretch ends with `x`, it has to start with `x - k` or `x + k`. So the question is only whether one of these came before, and a map answers that.

There may be several such starts. The sum of a stretch is the prefix sum up to its end minus the prefix sum **before** its start. The end is fixed, so the best start is the one with the smallest prefix sum before it. Keep just that one for each value.

This joins two ideas you know: the partner lookup from Two Sum, and the map of prefix sums from Subarray Sum Equals K.

### Algorithm

1. Walk through the list with `before`, the sum of everything in front of the current number.
2. Update the map: for value `x`, keep the smallest `before` seen so far.
3. For `x - k` and `x + k`, if the value is in the map, compare `before + x - cheapest[value]` with the best sum.
4. If no pair was found, return 0.

::tabs-start

```python
class Solution:
    def maximumSubarraySum(self, nums: list[int], k: int) -> int:
        cheapest = {}  # value -> smallest sum in front of it
        best = None
        before = 0
        for x in nums:
            cheapest[x] = min(before, cheapest.get(x, before))
            before += x
            for start in (x - k, x + k):
                if start in cheapest:
                    total = before - cheapest[start]
                    best = total if best is None else max(best, total)
        return best or 0
```

```python check
assert Solution().maximumSubarraySum([4, -2, 1, 5, 2], 1) == 8
assert Solution().maximumSubarraySum([1, 2, 3, 4, 5, 6], 1) == 11
assert Solution().maximumSubarraySum([-1, -2, -3, -4], 2) == -6
assert Solution().maximumSubarraySum([1, 5], 9) == 0
assert Solution().maximumSubarraySum([3, -9, 3, 4], 1) == 7
```

```typescript
function maximumSubarraySum(nums: number[], k: number): number {
    const cheapest = new Map<number, number>(); // value -> smallest sum in front of it
    let best = -Infinity;
    let before = 0;
    for (const x of nums) {
        cheapest.set(x, Math.min(before, cheapest.get(x) ?? before));
        before += x;
        for (const start of [x - k, x + k]) {
            const sum = cheapest.get(start);
            if (sum !== undefined) best = Math.max(best, before - sum);
        }
    }
    return best === -Infinity ? 0 : best;
}
```

```typescript check
assert.equal(maximumSubarraySum([4, -2, 1, 5, 2], 1), 8);
assert.equal(maximumSubarraySum([1, 2, 3, 4, 5, 6], 1), 11);
assert.equal(maximumSubarraySum([-1, -2, -3, -4], 2), -6);
assert.equal(maximumSubarraySum([1, 5], 9), 0);
assert.equal(maximumSubarraySum([3, -9, 3, 4], 1), 7);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for the map

## Common Pitfalls

### Starting with a best sum of 0

All sums can be negative. With `[-1, -2, -3, -4]` and `k = 2`, the answer is -6, not 0. Start with "nothing found yet" and only turn that into 0 at the end.

### Reaching for a sliding window

Windows need a sum that only grows when you add a number. With negative numbers it doesn't, so you can't know when to move the left end.

### Returning the place instead of the sum

A known change: return where the stretch starts and ends. Store the position next to the smallest prefix sum, and keep both ends when you find a better sum.
