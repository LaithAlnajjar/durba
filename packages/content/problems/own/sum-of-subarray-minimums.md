---
number: 907
title: Sum of Subarray Minimums
difficulty: Medium
pattern: Stack
summary: 'Take every part of a list, note its smallest number, and add all of these up. Give the result modulo 1,000,000,007, because it can be very large.'
example: { input: 'arr = [2, 4, 1]', output: '11', why: '2 + 4 + 1 for the single numbers, 2 for [2, 4], 1 for [4, 1] and 1 for the whole list.' }
complexity: 'Aim for `O(n)` time.'
hints:
  - 'There are too many parts to look at each one. Turn the question round: for one number, in how many parts is it the smallest?'
  - 'Such a part can start anywhere after the previous smaller number and end anywhere before the next smaller one.'
  - 'Both borders come from one walk with a waiting stack. Decide what happens with equal numbers, so that no part is counted twice.'
---
## 1. Count for each number

### Intuition

A list of `n` numbers has about $n^2 / 2$ parts. Looking at each one is too slow. So ask every number instead: **in how many parts are you the smallest?** Multiply, add up, done.

For the number at position `i`, let `left` be the position of the last smaller number before it, and `right` the position of the next smaller number after it. A part where `arr[i]` is the smallest starts after `left`, ends before `right` and contains `i`. That gives `i - left` possible starts and `right - i` possible ends, and they combine freely: $(i - left) \cdot (right - i)$ parts.

With equal numbers, a part such as `[3, 3]` has two smallest ones. It must count for only one of them. So treat the two sides differently. On the left, pass over equal numbers and stop only at a smaller one. On the right, stop at an equal one too. Then a part counts for the **last** of its smallest numbers, and only for that one.

A stack of waiting positions gives both borders at once. When a number comes that is smaller than or equal to the one on top, the top has found its right border. Its left border is the position below it in the stack.

### Algorithm

1. Walk over the list, with one extra step at the end that counts as smaller than everything.
2. While the number on top of the stack is larger than or equal to the new one, pop it as `mid`.
3. Its borders are the new top of the stack (or -1) and the current position. Add its share.
4. Push the current position.

::tabs-start

```python
class Solution:
    def sumSubarrayMins(self, arr: list[int]) -> int:
        total = 0
        waiting = []
        for right in range(len(arr) + 1):
            while waiting and (right == len(arr) or arr[waiting[-1]] >= arr[right]):
                mid = waiting.pop()
                left = waiting[-1] if waiting else -1
                total += arr[mid] * (mid - left) * (right - mid)
            waiting.append(right)
        return total % (10**9 + 7)
```

```python check
from itertools import product

def slow(arr):
    n = len(arr)
    return sum(min(arr[i:j]) for i in range(n) for j in range(i + 1, n + 1))

assert Solution().sumSubarrayMins([3, 1, 2, 4]) == 17
for length in range(1, 6):
    for arr in product(range(1, 5), repeat=length):
        assert Solution().sumSubarrayMins(list(arr)) == slow(arr)
assert Solution().sumSubarrayMins([30000] * 1000) == 30000 * 500500 % (10**9 + 7)
```

```typescript
function sumSubarrayMins(arr: number[]): number {
  const mod = 1_000_000_007;
  const waiting: number[] = [];
  let total = 0;
  for (let right = 0; right <= arr.length; right++) {
    while (
      waiting.length > 0 &&
      (right === arr.length || arr[waiting[waiting.length - 1]] >= arr[right])
    ) {
      const mid = waiting.pop()!;
      const left = waiting.length > 0 ? waiting[waiting.length - 1] : -1;
      total = (total + arr[mid] * (mid - left) * (right - mid)) % mod;
    }
    waiting.push(right);
  }
  return total;
}
```

```typescript check
assert.equal(sumSubarrayMins([3, 1, 2, 4]), 17);
assert.equal(sumSubarrayMins([2, 4, 1]), 11);
assert.equal(sumSubarrayMins([3, 3]), 9);
assert.equal(sumSubarrayMins([11, 81, 94, 43, 3]), 444);
```

::tabs-end

### Complexity

- Time: $O(n)$. Each position is pushed and popped once.
- Space: $O(n)$ for the stack.

## Common Pitfalls

### Being strict on both sides, or on neither

If equal numbers stop you on both sides, `[3, 3]` as a whole is counted by nobody. If they stop you on neither side, it is counted twice. Test with two equal numbers.

### Large numbers

In TypeScript a number is exact up to about $9 \cdot 10^{15}$. One share is at most $30000 \cdot 30000 \cdot 30000$, or $2.7 \cdot 10^{13}$, so taking the remainder after each step is safe here. Say out loud that you checked it.
