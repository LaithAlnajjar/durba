---
number: 354
title: Russian Doll Envelopes
difficulty: Hard
pattern: 1-D DP
summary: 'An envelope fits into another if both its width and its height are smaller. How many envelopes can you put inside each other at most? They must not be turned.'
example: { input: 'envelopes = [[5, 4], [6, 4], [6, 7], [2, 3]]', output: '3', why: '[2, 3] goes into [5, 4], and that into [6, 7].' }
complexity: 'Aim for `O(n log n)` time. With up to 100,000 envelopes, `O(n²)` is too slow.'
hints:
  - 'Two sizes at once are hard. Can you get one of them out of the way?'
  - 'After sorting by width, what does a chain look like in the heights?'
  - 'Two envelopes of the same width must never end up in one chain. How can the sorting make sure of that?'
---
## 1. The Best Chain That Ends Here

### Intuition

Sort the envelopes by width. Then an envelope can only contain ones that come before it. For each, look at all those before it that fit inside, and take the longest chain among them. That's the longest increasing subsequence, with a comparison of two sizes instead of one.

### Algorithm

1. Sort the envelopes.
2. For each envelope, `best` is 1 plus the largest `best` of an earlier one that's smaller in both sizes.
3. Return the largest value.

::tabs-start

```python
class Solution:
    def maxEnvelopes(self, envelopes: List[List[int]]) -> int:
        envelopes = sorted(envelopes)
        best = []
        for w, h in envelopes:
            inside = (b for (w2, h2), b in zip(envelopes, best) if w2 < w and h2 < h)
            best.append(1 + max(inside, default=0))
        return max(best)
```

```python check
s = Solution()
assert s.maxEnvelopes([[5, 4], [6, 4], [6, 7], [2, 3]]) == 3
assert s.maxEnvelopes([[1, 1], [1, 1]]) == 1
```

```typescript
function maxEnvelopes(envelopes: number[][]): number {
    const sorted = envelopes.toSorted((a, b) => a[0] - b[0]);
    const best: number[] = [];
    for (const [w, h] of sorted) {
        let inside = 0;
        for (let j = 0; j < best.length; j++) {
            if (sorted[j][0] < w && sorted[j][1] < h) inside = Math.max(inside, best[j]);
        }
        best.push(inside + 1);
    }
    return Math.max(...best);
}
```

```typescript check
assert.equal(maxEnvelopes([[5, 4], [6, 4], [6, 7], [2, 3]]), 3);
assert.equal(maxEnvelopes([[1, 1], [1, 1]]), 1);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n^2)$. It's right, but too slow for the largest inputs
- Space complexity: $O(n)$

## 2. Sort One Size Away

### Intuition

After sorting by width, the widths rise from left to right. So you only have to look at the **heights**: find the longest rising row among them. For that, there's the fast way with the smallest end for each length.

One thing is still in the way. Envelopes of the **same width** don't fit into each other, but their heights could rise, for example in `[6, 4], [6, 7]`. Then both would be counted.

The fix is in the sorting. For equal widths, put the **taller one first**. Then the heights fall within one width, and a rising row can take at most one of them.

### Algorithm

1. Sort by width, the smallest first. For equal widths, the largest height first.
2. Go through the heights. Find the first end that isn't smaller, and replace it. If there's none, add the height at the back.
3. Return the number of ends.

::tabs-start

```python
from bisect import bisect_left

class Solution:
    def maxEnvelopes(self, envelopes: List[List[int]]) -> int:
        ends = []
        for _, height in sorted(envelopes, key=lambda e: (e[0], -e[1])):
            i = bisect_left(ends, height)
            if i == len(ends):
                ends.append(height)
            else:
                ends[i] = height
        return len(ends)
```

```python check
s = Solution()
assert s.maxEnvelopes([[5, 4], [6, 4], [6, 7], [2, 3]]) == 3
assert s.maxEnvelopes([[1, 1], [1, 1]]) == 1
assert s.maxEnvelopes([[4, 5], [4, 6], [6, 7], [2, 3], [1, 1]]) == 4
import random
for _ in range(100):
    es = [[random.randint(1, 6), random.randint(1, 6)] for _ in range(8)]
    best = []
    for w, h in sorted(es):
        best.append((w, h, 1 + max((b for a, c, b in best if a < w and c < h), default=0)))
    assert s.maxEnvelopes(es) == max(b for _, _, b in best)
```

```typescript
function maxEnvelopes(envelopes: number[][]): number {
    const ends: number[] = [];
    for (const [, height] of envelopes.toSorted((a, b) => a[0] - b[0] || b[1] - a[1])) {
        let left = 0, right = ends.length;
        while (left < right) {
            const middle = (left + right) >> 1;
            if (ends[middle] < height) left = middle + 1;
            else right = middle;
        }
        ends[left] = height;
    }
    return ends.length;
}
```

```typescript check
assert.equal(maxEnvelopes([[5, 4], [6, 4], [6, 7], [2, 3]]), 3);
assert.equal(maxEnvelopes([[1, 1], [1, 1]]), 1);
assert.equal(maxEnvelopes([[4, 5], [4, 6], [6, 7], [2, 3], [1, 1]]), 4);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$ for the sorting and the searches
- Space complexity: $O(n)$

## Common Pitfalls

### Sorting both sizes upwards

That's what `sorted(envelopes)` does by itself. Then envelopes of the same width count as a chain. Test with `[[6, 4], [6, 7]]`, where the answer is 1.

### `bisect_right` instead of `bisect_left`

Then equal heights would make the row longer. They have to be strictly smaller.

### Sorting by area

A long thin envelope can have a large area and still hold nothing. One number can't replace two sizes.
