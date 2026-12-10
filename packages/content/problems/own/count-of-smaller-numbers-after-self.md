---
number: 315
title: Count of Smaller Numbers After Self
difficulty: Hard
pattern: Range Trees
summary: 'For each number in a list, count how many smaller numbers stand to its right.'
example: { input: 'nums = [5, 2, 6, 1]', output: '[2, 1, 1, 0]' }
complexity: 'Aim for `O(n log n)` time, with up to 100,000 numbers.'
hints:
  - 'From which end would you go through the list, so that the numbers on the right are already known?'
  - 'You have to add a number to a collection, and ask how many in it are smaller. How fast can both be?'
  - 'Alternatively: what do you learn about two sorted halves while merging them?'
---
## 1. Count While Merging

### Intuition

[Merge sort](/learn/recursion/divide-and-conquer) puts two sorted halves together. All the numbers of the right half stand to the right of those in the left half. So whenever a number from the **left** half is placed, the numbers already taken from the right half are exactly the smaller ones to its right. Add that count.

Pairs within one half were counted before, when that half was sorted.

Since the numbers move around, sort their **positions** instead, so that you know whose count to raise.

### Algorithm

1. Sort the positions with merge sort, by their numbers.
2. When merging, count how many have been taken from the right.
3. When placing a position from the left, add this count to its result. If two numbers are equal, take the left one first.

::tabs-start

```python
class Solution:
    def countSmaller(self, nums: List[int]) -> List[int]:
        result = [0] * len(nums)

        def sort(places: List[int]) -> List[int]:
            if len(places) < 2:
                return places
            middle = len(places) // 2
            left, right = sort(places[:middle]), sort(places[middle:])
            merged = []
            j = 0
            for place in left:
                while j < len(right) and nums[right[j]] < nums[place]:
                    merged.append(right[j])
                    j += 1
                result[place] += j
                merged.append(place)
            return merged + right[j:]

        sort(list(range(len(nums))))
        return result
```

```python check
s = Solution()
assert s.countSmaller([5, 2, 6, 1]) == [2, 1, 1, 0]
assert s.countSmaller([-1]) == [0] and s.countSmaller([-1, -1]) == [0, 0]
import random
for _ in range(60):
    nums = [random.randint(-5, 5) for _ in range(9)]
    assert s.countSmaller(nums) == [sum(b < a for b in nums[i + 1:]) for i, a in enumerate(nums)]
```

```typescript
function countSmaller(nums: number[]): number[] {
    const result = new Array<number>(nums.length).fill(0);

    function sort(places: number[]): number[] {
        if (places.length < 2) return places;
        const middle = places.length >> 1;
        const left = sort(places.slice(0, middle));
        const right = sort(places.slice(middle));
        const merged: number[] = [];
        let j = 0;
        for (const place of left) {
            while (j < right.length && nums[right[j]] < nums[place]) merged.push(right[j++]);
            result[place] += j;
            merged.push(place);
        }
        return merged.concat(right.slice(j));
    }

    sort(nums.map((_, i) => i));
    return result;
}
```

```typescript check
assert.deepEqual(countSmaller([5, 2, 6, 1]), [2, 1, 1, 0]);
assert.deepEqual(countSmaller([-1, -1]), [0, 0]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 2. A Fenwick Tree Over the Values

### Intuition

Go from right to left, and keep a tally for each **value**: how often has it appeared? For a number, add up the tallies of all the smaller values, and then add one for itself.

"Add up everything below" and "change one" is exactly what a Fenwick tree does in $O(\log n)$. To keep it small, use the **rank** of each value instead of the value.

### Algorithm

1. Sort the different values, and give each its rank, from 1.
2. From right to left: ask for the sum of all the ranks below, then add 1 at this rank.

::tabs-start

```python
class Solution:
    def countSmaller(self, nums: List[int]) -> List[int]:
        rank = {value: i for i, value in enumerate(sorted(set(nums)), start=1)}
        blocks = [0] * (len(rank) + 1)
        result = []
        for n in reversed(nums):
            i, smaller = rank[n] - 1, 0
            while i > 0:
                smaller += blocks[i]
                i -= i & -i
            result.append(smaller)
            i = rank[n]
            while i < len(blocks):
                blocks[i] += 1
                i += i & -i
        return result[::-1]
```

```python check
s = Solution()
assert s.countSmaller([5, 2, 6, 1]) == [2, 1, 1, 0]
assert s.countSmaller([-1]) == [0] and s.countSmaller([-1, -1]) == [0, 0]
import random
for _ in range(60):
    nums = [random.randint(-5, 5) for _ in range(9)]
    assert s.countSmaller(nums) == [sum(b < a for b in nums[i + 1:]) for i, a in enumerate(nums)]
```

```typescript
function countSmaller(nums: number[]): number[] {
    const values = [...new Set(nums)].sort((a, b) => a - b);
    const rank = new Map(values.map((value, i) => [value, i + 1]));
    const blocks = new Array<number>(values.length + 1).fill(0);
    const result: number[] = [];
    for (const n of nums.toReversed()) {
        const place = rank.get(n)!;
        let smaller = 0;
        for (let i = place - 1; i > 0; i -= i & -i) smaller += blocks[i];
        for (let i = place; i < blocks.length; i += i & -i) blocks[i]++;
        result.push(smaller);
    }
    return result.reverse();
}
```

```typescript check
assert.deepEqual(countSmaller([5, 2, 6, 1]), [2, 1, 1, 0]);
assert.deepEqual(countSmaller([-1, -1]), [0, 0]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## Common Pitfalls

### A sorted list and binary search

Finding the place takes $O(\log n)$. But **inserting** moves everything after it, so it's $O(n^2)$ in all. In Python, that's so fast in practice that `bisect.insort` is often accepted. Say that you know the difference.

### Equal numbers

They aren't smaller. When merging, take the left one first. In the tree, ask for the ranks **below**, without the own one.

### Forgetting whose count it is

After sorting, the numbers are somewhere else. That's why the first solution sorts positions.
