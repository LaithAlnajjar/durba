---
number: 528
title: Random Pick with Weight
difficulty: Medium
pattern: Binary Search
summary: 'Build a class around a list of positive weights. Each call returns a random position. A position with three times the weight has to come up three times as often.'
example: { input: 'w = [1, 3], then many calls', output: '0 about 25% of the time, 1 about 75%', why: 'The weights add up to 4.' }
complexity: 'Aim for `O(n)` to prepare and `O(log n)` for each pick.'
hints:
  - 'Imagine a strip of paper. Each position gets a piece as long as its weight. What does throwing a dart at the strip do?'
  - 'The borders between the pieces are the running totals of the weights.'
  - 'Pick a random whole number from 1 to the total, and find the first running total that is not smaller.'
---
## 1. Pieces on a strip

### Intuition

Lay the weights next to each other on a strip. For `[1, 3, 2]` the strip is 6 long: position 0 gets one unit, position 1 gets three and position 2 gets two. A dart that lands evenly on the strip hits each piece as often as its length demands. So you need one evenly spread random number and a way to find out which piece it hit.

The running totals `[1, 4, 6]` are the right borders of the pieces. Pick a whole number from 1 to 6. The piece is the first one whose border is **not smaller** than that number: 1 belongs to position 0, then 2, 3 and 4 to position 1, then 5 and 6 to position 2. Exactly the right shares.

The totals grow, so binary search finds that border.

### Algorithm

1. When building, store the running totals.
2. For a pick, choose a whole number from 1 to the last total.
3. Find the first total that is at least that large and return its position.

::tabs-start

```python
import random
from bisect import bisect_left
from itertools import accumulate


class Solution:
    def __init__(self, w: list[int]):
        self.borders = list(accumulate(w))

    def pickIndex(self) -> int:
        target = random.randint(1, self.borders[-1])
        return bisect_left(self.borders, target)
```

```python check
from collections import Counter

# Try every possible random number once, so the shares can be checked exactly.
def shares(w):
    picker = Solution(w)
    counts = Counter()
    for number in range(1, sum(w) + 1):
        random.randint = lambda low, high: number
        counts[picker.pickIndex()] += 1
    return [counts[i] for i in range(len(w))]

original = random.randint
assert shares([1, 3, 2]) == [1, 3, 2]
assert shares([1]) == [1]
assert shares([5, 1, 1, 9]) == [5, 1, 1, 9]
random.randint = original
```

```typescript
class Solution {
  private borders: number[] = [];

  constructor(w: number[]) {
    let total = 0;
    for (const weight of w) {
      total += weight;
      this.borders.push(total);
    }
  }

  pickIndex(): number {
    const total = this.borders[this.borders.length - 1];
    const target = Math.floor(Math.random() * total) + 1;

    let left = 0;
    let right = this.borders.length - 1;
    while (left < right) {
      const mid = Math.floor((left + right) / 2);
      if (this.borders[mid] >= target) right = mid;
      else left = mid + 1;
    }
    return left;
  }
}
```

```typescript check
const weights = [1, 3, 2];
const picker = new Solution(weights);
const counts = [0, 0, 0];
const original = Math.random;
for (let unit = 0; unit < 6; unit++) {
  Math.random = () => (unit + 0.5) / 6;
  counts[picker.pickIndex()]++;
}
Math.random = original;
assert.deepEqual(counts, weights);
```

::tabs-end

### Complexity

- Time: $O(n)$ to prepare, $O(\log n)$ for each pick.
- Space: $O(n)$ for the totals.

## Common Pitfalls

### Off by one at the borders

Numbers from 0 to 5 need "the first border that is **larger**". Numbers from 1 to 6 need "the first that is **at least as large**". Mixing the two gives one position a unit too many and another one too few. Check with `[1, 3]` by hand.

### Writing each position out

A list like `[0, 1, 1, 1]` works for small weights, but with weights up to 100,000 it becomes far too long.
