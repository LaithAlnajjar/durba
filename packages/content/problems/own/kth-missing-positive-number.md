---
number: 1539
title: Kth Missing Positive Number
difficulty: Easy
pattern: Binary Search
summary: 'You get a sorted list of different positive numbers. Some positive numbers are missing from it. Find the `k`-th missing one.'
example: { input: 'arr = [1, 4, 5, 9], k = 4', output: '7', why: 'Missing are 2, 3, 6, 7, 8 and so on. The fourth is 7.' }
complexity: 'One pass in `O(n)` is fine. Then aim for `O(log n)`.'
hints:
  - 'If nothing were missing, which number would stand at position `i`?'
  - '`arr[i] - (i + 1)` tells you how many numbers are missing before `arr[i]`. This count never falls.'
  - 'A count that never falls can be searched by halving. Find the first position with at least `k` missing.'
---
## 1. Search by how many are missing

### Intuition

If nothing were missing, position `i` would hold `i + 1`. It holds `arr[i]` instead. So exactly `arr[i] - (i + 1)` numbers are missing before it.

This count never falls from left to right, because the numbers grow by at least 1 at each step. That makes "are at least `k` missing before this position?" a question whose answers are first no, then yes. Binary search finds the first yes. Call that position `left`.

Exactly `left` numbers of the list come before the one we are looking for. Without them it would be the number `k`. Each of them pushes it up by one. So the answer is `k + left`.

### Algorithm

1. Search the first position where `arr[i] - (i + 1) >= k`. If there is none, take the length of the list.
2. Return `k + left`.

::tabs-start

```python
class Solution:
    def findKthPositive(self, arr: list[int], k: int) -> int:
        left, right = 0, len(arr)
        while left < right:
            mid = (left + right) // 2
            if arr[mid] - (mid + 1) >= k:
                right = mid
            else:
                left = mid + 1
        return k + left
```

```python check
from itertools import combinations

assert Solution().findKthPositive([1, 4, 5, 9], 4) == 7
for size in range(1, 5):
    for arr in combinations(range(1, 9), size):
        missing = [n for n in range(1, 20) if n not in arr]
        for k in range(1, 9):
            assert Solution().findKthPositive(list(arr), k) == missing[k - 1]
```

```typescript
function findKthPositive(arr: number[], k: number): number {
  let left = 0;
  let right = arr.length;
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] - (mid + 1) >= k) right = mid;
    else left = mid + 1;
  }
  return k + left;
}
```

```typescript check
assert.equal(findKthPositive([1, 4, 5, 9], 4), 7);
assert.equal(findKthPositive([1, 2, 3, 4], 2), 6);
assert.equal(findKthPositive([5], 1), 1);
assert.equal(findKthPositive([2], 1), 1);
```

::tabs-end

### Complexity

- Time: $O(\log n)$.
- Space: $O(1)$.

## Common Pitfalls

### Returning a number from the list

The search stops at the first number that is too far, not at the answer. The answer itself is missing from the list, so it has to be worked out as `k + left`.

### A variant: start from the first number

Interviewers also ask for the `k`-th missing number after `arr[0]`. Then the count is `arr[i] - arr[0] - i`, and the answer is `arr[left - 1]` plus what is still needed. Work it out again instead of patching the formula.
