---
number: 2407
title: Longest Increasing Subsequence II
difficulty: Hard
pattern: 1-D Dynamic Programming
summary: 'Pick numbers from a list without changing their order, so that each one is larger than the one before, but by at most `k`. How many can you pick?'
example: { input: 'nums = [7, 1, 4, 5, 9, 6, 8], k = 3', output: '5', why: '1, 4, 5, 6, 8. Each step is 3 or less.' }
complexity: '`O(n²)` is the first step. Then aim for `O(n log m)`, where `m` is the largest number.'
hints:
  - 'Let each number ask: what is the longest pick that ends with me? Which earlier numbers may stand directly before it?'
  - 'Only the values from `num - k` to `num - 1` matter. So store the best length by **value** instead of by position.'
  - 'Now each step asks for the largest entry in a range and changes one entry. Which structure does both quickly?'
---
## 1. Ask every earlier number

### Intuition

Let `best[i]` be the longest pick that ends at position `i`. The number before it stands further left, is smaller, and is at most `k` smaller. Try all of them and take the longest.

### Algorithm

1. For each `i`, look at every earlier `j` with `0 < nums[i] - nums[j] <= k`.
2. `best[i]` is 1 plus the largest `best[j]`, or 1 if there is none.
3. Return the largest entry.

::tabs-start

```python
class Solution:
    def lengthOfLIS(self, nums: list[int], k: int) -> int:
        best = []
        for i, num in enumerate(nums):
            before = [best[j] for j in range(i) if 0 < num - nums[j] <= k]
            best.append(1 + max(before, default=0))
        return max(best)
```

```python check
assert Solution().lengthOfLIS([7, 1, 4, 5, 9, 6, 8], 3) == 5
assert Solution().lengthOfLIS([4, 2, 1, 4, 3, 4, 5, 8, 15], 3) == 5
assert Solution().lengthOfLIS([1, 5], 1) == 1
```

::tabs-end

### Complexity

- Time: $O(n^2)$. Too slow for 100,000 numbers, but it's the right thing to say first.
- Space: $O(n)$.

## 2. A segment tree over the values

### Intuition

For a number `num`, all that matters is the best length among the values from `num - k` to `num - 1`. So make a table by value: `best[v]` is the longest pick so far that ends with the value `v`. Numbers are handled from left to right, so everything in the table stands further left.

Each step now does two things: ask for the **largest entry in a range**, and then change **one entry**. With a plain list, asking costs up to `k` steps. A segment tree does both in $O(\log m)$. Each of its nodes holds the maximum of a block, and any range is made of a few blocks.

The usual trick for Longest Increasing Subsequence, a list of smallest endings with binary search, doesn't work here. It keeps only the smallest ending for each length. With the limit `k`, a larger ending may be the only one close enough to continue from.

### Algorithm

1. Build a tree with one leaf for each value, all 0.
2. For each number, ask for the largest entry from `num - k` to `num - 1` and add 1.
3. Write it at the leaf of `num` and update the blocks above.
4. Return the largest length seen.

::tabs-start

```python
class Solution:
    def lengthOfLIS(self, nums: list[int], k: int) -> int:
        size = max(nums) + 1
        tree = [0] * (2 * size)  # leaves are at size + value, block i covers 2i and 2i + 1

        def largest(low: int, high: int) -> int:
            """The largest entry from low to high, with high not included."""
            result = 0
            low += size
            high += size
            while low < high:
                if low % 2 == 1:
                    result = max(result, tree[low])
                    low += 1
                if high % 2 == 1:
                    high -= 1
                    result = max(result, tree[high])
                low //= 2
                high //= 2
            return result

        def write(value: int, length: int) -> None:
            node = size + value
            while node >= 1:
                tree[node] = max(tree[node], length)
                node //= 2

        longest = 0
        for num in nums:
            length = largest(max(0, num - k), num) + 1
            write(num, length)
            longest = max(longest, length)
        return longest
```

```python check
import random

def slow(nums, k):
    best = []
    for i, num in enumerate(nums):
        before = [best[j] for j in range(i) if 0 < num - nums[j] <= k]
        best.append(1 + max(before, default=0))
    return max(best)

random.seed(1)
for _ in range(500):
    nums = [random.randint(1, 15) for _ in range(random.randint(1, 15))]
    k = random.randint(1, 8)
    assert Solution().lengthOfLIS(nums, k) == slow(nums, k)
```

```typescript
function lengthOfLIS(nums: number[], k: number): number {
  const size = Math.max(...nums) + 1;
  // Leaves are at size + value, block i covers 2i and 2i + 1.
  const tree = new Array<number>(2 * size).fill(0);

  /** The largest entry from `from` to `to`, with `to` not included. */
  function largest(from: number, to: number): number {
    let result = 0;
    let low = from + size;
    let high = to + size;
    while (low < high) {
      if (low % 2 === 1) result = Math.max(result, tree[low++]);
      if (high % 2 === 1) result = Math.max(result, tree[--high]);
      low = Math.floor(low / 2);
      high = Math.floor(high / 2);
    }
    return result;
  }

  function write(value: number, length: number): void {
    for (let node = size + value; node >= 1; node = Math.floor(node / 2)) {
      tree[node] = Math.max(tree[node], length);
    }
  }

  let longest = 0;
  for (const num of nums) {
    const length = largest(Math.max(0, num - k), num) + 1;
    write(num, length);
    longest = Math.max(longest, length);
  }
  return longest;
}
```

```typescript check
assert.equal(lengthOfLIS([7, 1, 4, 5, 9, 6, 8], 3), 5);
assert.equal(lengthOfLIS([4, 2, 1, 4, 3, 4, 5, 8, 15], 3), 5);
assert.equal(lengthOfLIS([7, 4, 5, 1, 8, 12, 4, 7], 5), 4);
assert.equal(lengthOfLIS([1, 5], 1), 1);
assert.equal(lengthOfLIS([1], 1), 1);
```

::tabs-end

### Complexity

- Time: $O(n \log m)$ for a largest number `m`.
- Space: $O(m)$ for the tree. If the numbers are huge, replace them by their rank first. Then look up the borders of each range with binary search.

## Common Pitfalls

### Including the number itself

The range ends **before** `num`, because the pick must grow. If `num` is included, equal numbers are counted as a chain.

### Reaching for the fast LIS solution

Try `[1, 5, 6]` with `k = 1`. A list of smallest endings keeps only the 1 as the best ending of length 1. The 6 is too far from it, and the pair 5 → 6 is lost.
