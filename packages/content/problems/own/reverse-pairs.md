---
number: 493
title: Reverse Pairs
difficulty: Hard
pattern: Recursion
summary: 'Given a list `nums`, count the pairs of positions `i < j` with `nums[i] > 2 * nums[j]`.'
example: { input: 'nums = [9, 4, 1, 3, 2]', output: '5', why: '9 with 4, 1, 3 and 2, and 4 with 1.' }
complexity: 'Aim for `O(n log n)` time and `O(n)` space.'
hints:
  - 'Cut the list in the middle. Which pairs do the two halves not see?'
  - 'For a crossing pair, only the sides matter, not the order inside them. So each half may be sorted.'
  - 'With both halves sorted, walk through the left one. The numbers on the right that fit can only become more.'
---
## 1. Brute Force

### Intuition

Compare each number with every one after it. It's right, and it's a good answer to check a faster one against.

### Algorithm

1. For each pair `i < j`, count it if `nums[i] > 2 * nums[j]`.

::tabs-start

```python
class Solution:
    def reversePairs(self, nums: list[int]) -> int:
        count = 0
        for j in range(len(nums)):
            for i in range(j):
                if nums[i] > 2 * nums[j]:
                    count += 1
        return count
```

```python check
assert Solution().reversePairs([9, 4, 1, 3, 2]) == 5
```

```typescript
function reversePairs(nums: number[]): number {
    let count = 0;
    for (let j = 0; j < nums.length; j++) {
        for (let i = 0; i < j; i++) {
            if (nums[i] > 2 * nums[j]) count++;
        }
    }
    return count;
}
```

```typescript check
assert.equal(reversePairs([9, 4, 1, 3, 2]), 5);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n^2)$
- Space complexity: $O(1)$

## 2. Count While Merge Sorting

### Intuition

Cut the list in the middle. A pair lies in the left half, in the right half, or across. The halves count their own pairs, so only the crossing ones are left.

For those, sort each half first. That's allowed: a number on the left stays before every number on the right, whatever the order inside. Now take the left numbers from small to large. If a left number is more than twice some right number, so is every later, larger one. So the pointer on the right only ever moves forward, and counting costs one walk.

Unlike plain inversions, this can't be done inside the merge. Merging compares `a` with `b`, and counting compares `a` with `2 * b`. So count first, then merge.

### Algorithm

1. A piece with fewer than two numbers has no pairs.
2. Solve the left and the right half. Both are sorted afterwards.
3. For each left number, move the right pointer past every number it is more than twice as large as. Add how many were passed.
4. Merge the two halves, so the caller gets a sorted piece.

::tabs-start

```python
class Solution:
    def reversePairs(self, nums: list[int]) -> int:
        def solve(items: list[int]) -> tuple[list[int], int]:
            if len(items) < 2:
                return items, 0
            middle = len(items) // 2
            left, count_left = solve(items[:middle])
            right, count_right = solve(items[middle:])

            crossing = passed = 0
            for a in left:
                while passed < len(right) and a > 2 * right[passed]:
                    passed += 1
                crossing += passed

            merged = []
            i = j = 0
            while i < len(left) and j < len(right):
                if left[i] <= right[j]:
                    merged.append(left[i])
                    i += 1
                else:
                    merged.append(right[j])
                    j += 1
            merged += left[i:] + right[j:]
            return merged, count_left + count_right + crossing

        return solve(nums)[1]
```

```python check
import random
assert Solution().reversePairs([9, 4, 1, 3, 2]) == 5
assert Solution().reversePairs([-5, -5]) == 1
for _ in range(60):
    nums = [random.randint(-9, 9) for _ in range(random.randint(0, 12))]
    slow = sum(nums[i] > 2 * nums[j] for j in range(len(nums)) for i in range(j))
    assert Solution().reversePairs(nums) == slow
```

```typescript
function reversePairs(nums: number[]): number {
    function solve(items: number[]): [sorted: number[], count: number] {
        if (items.length < 2) return [items, 0];
        const middle = Math.floor(items.length / 2);
        const [left, countLeft] = solve(items.slice(0, middle));
        const [right, countRight] = solve(items.slice(middle));

        let crossing = 0;
        let passed = 0;
        for (const a of left) {
            while (passed < right.length && a > 2 * right[passed]) passed++;
            crossing += passed;
        }

        const merged: number[] = [];
        let [i, j] = [0, 0];
        while (i < left.length && j < right.length) {
            if (left[i] <= right[j]) merged.push(left[i++]);
            else merged.push(right[j++]);
        }
        merged.push(...left.slice(i), ...right.slice(j));
        return [merged, countLeft + countRight + crossing];
    }

    return solve(nums)[1];
}
```

```typescript check
assert.equal(reversePairs([9, 4, 1, 3, 2]), 5);
assert.equal(reversePairs([-5, -5]), 1);
assert.equal(reversePairs([]), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Counting inside the merge

The merge moves on when `left[i] <= right[j]`, which is a different test. Counting there misses pairs or counts too many.

### Starting the right pointer again

`passed` must not go back to 0 for each left number. The answer stays right, but the walk becomes $O(n^2)$.

### Numbers that get too large

In Java or C++, `2 * nums[j]` can exceed an `int`. Python and JavaScript don't have that problem at this size.
