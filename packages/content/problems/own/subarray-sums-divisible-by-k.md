---
number: 974
title: Subarray Sums Divisible by K
difficulty: Medium
pattern: Arrays & Hashing
summary: 'Count the parts of a list whose sum can be divided by `k` without a remainder. The numbers can be negative.'
example: { input: 'nums = [2, 3, -1, 4], k = 3', output: '3', why: '[3], then [-1, 4] with sum 3, and [3, -1, 4] with sum 6.' }
complexity: 'Aim for `O(n)` time and `O(k)` memory.'
hints:
  - 'The sum of a part is one running total minus an earlier one.'
  - 'When can the difference of two numbers be divided by `k`? Think about their remainders.'
  - 'Count how often each remainder has appeared. In some languages the remainder of a negative number is negative, so fix that first.'
---
## 1. Count equal remainders

### Intuition

The sum of a part is the running total at its end minus the running total before its start. When can such a difference be divided by `k`? Exactly when both totals leave the **same remainder**. For example, 17 and 5 both leave 2 when divided by 3, and their difference 12 has no remainder.

So you don't need the totals, only their remainders. At each position, ask how many earlier totals had the same remainder. Each of them is the start of one part that ends here.

There are only `k` possible remainders, so a list of `k` counters is enough.

### Algorithm

1. Count remainder 0 once for the empty start.
2. Add each number to the total and take the remainder.
3. Add the count for this remainder to the answer, then raise the count.

::tabs-start

```python
class Solution:
    def subarraysDivByK(self, nums: list[int], k: int) -> int:
        seen = [0] * k
        seen[0] = 1
        remainder = count = 0
        for num in nums:
            remainder = (remainder + num) % k
            count += seen[remainder]
            seen[remainder] += 1
        return count
```

```python check
import random

def slow(nums, k):
    n = len(nums)
    return sum(sum(nums[i:j]) % k == 0 for i in range(n) for j in range(i + 1, n + 1))

assert Solution().subarraysDivByK([2, 3, -1, 4], 3) == 3
random.seed(1)
for _ in range(300):
    nums = [random.randint(-6, 6) for _ in range(random.randint(1, 9))]
    k = random.randint(2, 6)
    assert Solution().subarraysDivByK(nums, k) == slow(nums, k)
```

```typescript
function subarraysDivByK(nums: number[], k: number): number {
  const seen = new Array<number>(k).fill(0);
  seen[0] = 1;
  let remainder = 0;
  let count = 0;
  for (const num of nums) {
    remainder = (((remainder + num) % k) + k) % k;
    count += seen[remainder];
    seen[remainder]++;
  }
  return count;
}
```

```typescript check
assert.equal(subarraysDivByK([2, 3, -1, 4], 3), 3);
assert.equal(subarraysDivByK([4, 5, 0, -2, -3, 1], 5), 7);
assert.equal(subarraysDivByK([5], 9), 0);
assert.equal(subarraysDivByK([-1, 2, 9], 2), 2);
```

::tabs-end

### Complexity

- Time: $O(n + k)$. One pass, and the list of counters.
- Space: $O(k)$.

## Common Pitfalls

### Negative remainders

In Python, `-1 % 3` is 2, which is what we want. In TypeScript, Java and C++ it is -1. Then the remainders -1 and 2 count as different, although they belong together. Adding `k` and taking the remainder again fixes it.

### Raising the count too early

If you raise the count before you use it, each position is paired with itself, and empty parts are counted.
