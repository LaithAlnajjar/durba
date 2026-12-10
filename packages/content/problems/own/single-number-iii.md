---
number: 260
title: Single Number III
difficulty: Medium
pattern: Bit Manipulation
summary: 'Exactly two numbers in a list appear once, and all the others twice. Return those two in any order, with constant extra space.'
example: { input: 'nums = [1, 2, 1, 3, 2, 5]', output: '[3, 5]' }
complexity: 'Aim for `O(n)` time and `O(1)` space.'
hints:
  - 'What is left if you combine all the numbers with XOR?'
  - 'The two numbers are different. Where can you see that in what is left?'
  - 'Use one such place to sort all the numbers into two groups.'
---
## 1. Count With a Set

### Intuition

Put each number in a set. If it's there already, take it out. At the end, only the two single numbers are left.

### Algorithm

1. Go through the numbers. Add each one that's new, and remove each one that's known.
2. Return what's left.

::tabs-start

```python
class Solution:
    def singleNumber(self, nums: List[int]) -> List[int]:
        left = set()
        for n in nums:
            left ^= {n}
        return list(left)
```

```python check
assert sorted(Solution().singleNumber([1, 2, 1, 3, 2, 5])) == [3, 5]
```

```typescript
function singleNumber(nums: number[]): number[] {
    const left = new Set<number>();
    for (const n of nums) {
        if (!left.delete(n)) left.add(n);
    }
    return [...left];
}
```

```typescript check
assert.deepEqual(singleNumber([1, 2, 1, 3, 2, 5]).toSorted(), [3, 5]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Split Into Two Groups

### Intuition

XOR over everything cancels the pairs, and leaves `x ^ y`. The two are mixed together, but you learn something: wherever there's a 1, `x` and `y` are **different**.

Choose one such place, and sort all the numbers by it: those with a 1 there, and those with a 0. `x` and `y` land in different groups. The two copies of any other number are equal, so they land in the same one.

In each group, there's now one number without a partner. XOR finds it.

### Algorithm

1. Combine all the numbers with XOR.
2. Take the lowest 1 of the result, with `both & -both`.
3. Combine only the numbers that have a 1 in this place. That gives `x`.
4. `y` is `both ^ x`.

::tabs-start

```python
class Solution:
    def singleNumber(self, nums: List[int]) -> List[int]:
        both = 0
        for n in nums:
            both ^= n
        place = both & -both
        x = 0
        for n in nums:
            if n & place:
                x ^= n
        return [x, both ^ x]
```

```python check
s = Solution()
assert sorted(s.singleNumber([1, 2, 1, 3, 2, 5])) == [3, 5]
assert sorted(s.singleNumber([-1, 0])) == [-1, 0]
assert sorted(s.singleNumber([0, 1])) == [0, 1]
assert sorted(s.singleNumber([-2147483648, 4, 4, 7])) == [-2147483648, 7]
```

```typescript
function singleNumber(nums: number[]): number[] {
    let both = 0;
    for (const n of nums) both ^= n;
    const place = both & -both;
    let x = 0;
    for (const n of nums) {
        if (n & place) x ^= n;
    }
    return [x, both ^ x];
}
```

```typescript check
const sorted = (nums: number[]) => singleNumber(nums).toSorted((a, b) => a - b);
assert.deepEqual(sorted([1, 2, 1, 3, 2, 5]), [3, 5]);
assert.deepEqual(sorted([-1, 0]), [-1, 0]);
assert.deepEqual(sorted([-2147483648, 4, 4, 7]), [-2147483648, 7]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## Common Pitfalls

### Splitting by odd and even

The last place is only useful if the two differ there. 3 and 5 are both odd. Use a place where `both` has a 1.

### `n & place == 1`

The result is either 0 or `place`, and `place` may be 8. Compare with 0.

### The smallest number in other languages

With 32 bits, `-both` has no positive counterpart for the smallest number, and overflows in Java or C++. In Python and TypeScript, it works as it is.
