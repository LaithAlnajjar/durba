---
number: 632
title: Smallest Range Covering Elements from K Lists
difficulty: Hard
pattern: Heap
summary: 'Given several sorted lists, return the shortest range `[a, b]` that contains at least one number from each list. If two are equally short, the one that starts earlier wins.'
example: { input: 'nums = [[4, 10, 15, 24], [0, 9, 12, 20], [5, 18, 22, 30]]', output: '[20, 24]', why: '24, 20 and 22 lie in it.' }
complexity: 'Aim for `O(n log k)` time, with `n` numbers in `k` lists.'
hints:
  - 'Choose one number from each list. Which range covers them?'
  - 'That range can only get shorter if you change one certain number. Which one?'
  - 'Replace the smallest by the next one in its list. A heap gives you the smallest, and the largest only ever grows.'
---
## 1. Replace the Smallest

### Intuition

Pick one number from each list, to begin with the first ones. The range that covers them goes from the smallest to the largest.

To improve it, something has to move, and numbers can only move up to the next one in their list. Moving the largest up makes the range longer. Moving one in the middle changes nothing for the better. So move the **smallest**.

A heap gives the smallest of the chosen numbers. The largest needs no second heap, because numbers only grow: keep it in a variable.

When the smallest has no next number, stop. Every range further right would contain nothing from that list.

No good range is missed. For each number taken as the smallest, the others are the first ones in their lists that are at least as large, so it's the shortest range that starts there.

### Algorithm

1. Put the first number of each list into a heap, and remember the largest.
2. Take out the smallest. Compare the range from it to the largest with the best one so far.
3. If its list has no next number, return the best range.
4. Otherwise push the next number, update the largest, and repeat.

::tabs-start

```python
import heapq

class Solution:
    def smallestRange(self, nums: list[list[int]]) -> list[int]:
        fronts = [(values[0], which, 0) for which, values in enumerate(nums)]
        heapq.heapify(fronts)
        high = max(values[0] for values in nums)
        best = [fronts[0][0], high]
        while True:
            low, which, at = heapq.heappop(fronts)
            if high - low < best[1] - best[0]:
                best = [low, high]
            if at + 1 == len(nums[which]):
                return best
            following = nums[which][at + 1]
            high = max(high, following)
            heapq.heappush(fronts, (following, which, at + 1))
```

```python check
import random
assert Solution().smallestRange([[4, 10, 15, 24], [0, 9, 12, 20], [5, 18, 22, 30]]) == [20, 24]
assert Solution().smallestRange([[1, 2, 3], [1, 2, 3], [1, 2, 3]]) == [1, 1]
for _ in range(40):
    lists = [sorted(random.sample(range(25), random.randint(1, 5))) for _ in range(3)]
    ends = sorted({v for values in lists for v in values})
    ranges = [(b - a, a, b) for a in ends for b in ends
              if a <= b and all(any(a <= v <= b for v in values) for values in lists)]
    assert Solution().smallestRange(lists) == list(min(ranges)[1:])
```

```typescript
function smallestRange(nums: number[][]): number[] {
    const fronts = new Heap<{ value: number; which: number; at: number }>(
        (a, b) => a.value < b.value,
    );
    nums.forEach((values, which) => fronts.push({ value: values[0], which, at: 0 }));
    let high = Math.max(...nums.map((values) => values[0]));
    let best = [fronts.peek()!.value, high];
    while (true) {
        const { value: low, which, at } = fronts.pop()!;
        if (high - low < best[1] - best[0]) best = [low, high];
        if (at + 1 === nums[which].length) return best;
        const value = nums[which][at + 1];
        high = Math.max(high, value);
        fronts.push({ value, which, at: at + 1 });
    }
}
```

```typescript check
assert.deepEqual(smallestRange([[4, 10, 15, 24], [0, 9, 12, 20], [5, 18, 22, 30]]), [20, 24]);
assert.deepEqual(smallestRange([[1, 2, 3], [1, 2, 3], [1, 2, 3]]), [1, 1]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log k)$
- Space complexity: $O(k)$

## 2. Sliding Window over All Numbers

### Intuition

Write all numbers into one sorted list, each with the number of its list. Now you want the shortest stretch that contains every list at least once. That's a sliding window: extend to the right until all lists are in, then shorten from the left as long as they still are.

### Algorithm

1. Sort all numbers together with their list.
2. Move the right end. Count how many numbers of each list are in the window.
3. While every list is in, compare the range with the best, and drop the leftmost number.

::tabs-start

```python
class Solution:
    def smallestRange(self, nums: list[list[int]]) -> list[int]:
        everyone = sorted((v, which) for which, values in enumerate(nums) for v in values)
        inside = [0] * len(nums)
        missing = len(nums)
        best = [everyone[0][0], everyone[-1][0]]
        left = 0
        for high, which in everyone:
            missing -= inside[which] == 0
            inside[which] += 1
            while missing == 0:
                low, leaving = everyone[left]
                if high - low < best[1] - best[0]:
                    best = [low, high]
                inside[leaving] -= 1
                missing += inside[leaving] == 0
                left += 1
        return best
```

```python check
assert Solution().smallestRange([[4, 10, 15, 24], [0, 9, 12, 20], [5, 18, 22, 30]]) == [20, 24]
assert Solution().smallestRange([[1, 2, 3], [1, 2, 3], [1, 2, 3]]) == [1, 1]
```

```typescript
function smallestRange(nums: number[][]): number[] {
    const everyone = nums
        .flatMap((values, which) => values.map((v) => [v, which]))
        .sort((a, b) => a[0] - b[0]);
    const inside = nums.map(() => 0);
    let missing = nums.length;
    let best = [everyone[0][0], everyone[everyone.length - 1][0]];
    let left = 0;
    for (const [high, which] of everyone) {
        if (inside[which]++ === 0) missing--;
        while (missing === 0) {
            const [low, leaving] = everyone[left++];
            if (high - low < best[1] - best[0]) best = [low, high];
            if (--inside[leaving] === 0) missing++;
        }
    }
    return best;
}
```

```typescript check
assert.deepEqual(smallestRange([[4, 10, 15, 24], [0, 9, 12, 20], [5, 18, 22, 30]]), [20, 24]);
assert.deepEqual(smallestRange([[1, 2, 3], [1, 2, 3], [1, 2, 3]]), [1, 1]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Moving the largest

It feels natural to pull both ends together. But a number can only move up in its list, so only the lower end can improve.

### Stopping too late

Once the smallest can't be replaced, that list has nothing left for any later range. Going on with the others gives ranges that miss a list.
