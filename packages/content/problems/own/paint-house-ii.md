---
number: 265
title: Paint House II
difficulty: Hard
pattern: 1-D DP
summary: 'A row of `n` houses is painted in `k` colours. `costs[i][c]` is the price of painting house `i` in colour `c`, and neighbours must not have the same colour. Return the lowest total.'
example: { input: 'costs = [[1, 5, 3], [2, 9, 4]]', output: '5' }
complexity: 'Aim for `O(n · k)` time. Comparing all pairs of colours takes `O(n · k²)`.'
hints:
  - 'What do you have to know about the houses before this one?'
  - 'For each colour of this house, you need the cheapest total of the last house in any other colour.'
  - 'For nearly all the colours, that is the same number. For which one is it not?'
---
## 1. The Colour of the Last House

### Intuition

When you paint a house, only one thing from the past matters: the colour of the house just before it. So the state is "which house, and in which colour".

`best[c]` is the lowest price for all the houses so far, if the last one has colour `c`. For the next house in colour `c`, take the cheapest of the old values in **any other** colour, and add the price.

### Algorithm

1. Begin with the prices of the first house.
2. For each next house and each colour, look for the smallest old value in another colour, and add the price.
3. Return the smallest value at the end.

::tabs-start

```python
class Solution:
    def minCostII(self, costs: List[List[int]]) -> int:
        best = costs[0]
        for prices in costs[1:]:
            best = [
                price + min((b for other, b in enumerate(best) if other != c), default=float("inf"))
                for c, price in enumerate(prices)
            ]
        return min(best)
```

```python check
s = Solution()
assert s.minCostII([[1, 5, 3], [2, 9, 4]]) == 5
assert s.minCostII([[1, 3], [2, 4]]) == 5
assert s.minCostII([[8]]) == 8
```

```typescript
function minCostII(costs: number[][]): number {
    let best = costs[0];
    for (const prices of costs.slice(1)) {
        best = prices.map((price, c) => price + Math.min(...best.filter((_, other) => other !== c)));
    }
    return Math.min(...best);
}
```

```typescript check
assert.equal(minCostII([[1, 5, 3], [2, 9, 4]]), 5);
assert.equal(minCostII([[1, 3], [2, 4]]), 5);
assert.equal(minCostII([[8]]), 8);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \cdot k^2)$
- Space complexity: $O(k)$

## 2. The Best and the Second Best

### Intuition

For every colour, the code above looks for "the smallest old value, except for my own colour". But think about what comes out. Nearly every colour gets the same answer: the **smallest** of all. Only the colour that the smallest itself has must take something else, and that's the **second smallest**.

So you don't need all the old values. Three numbers are enough: the smallest, its colour, and the second smallest.

While going through the next house, work out the new three in the same way.

### Algorithm

1. Start with smallest 0, second smallest 0, and no colour.
2. For each house and each colour: the total is the price plus the smallest. If the colour is the one of the smallest, use the second smallest instead.
3. While doing this, keep the two smallest totals of this house and the colour of the first.
4. Return the smallest.

::tabs-start

```python
class Solution:
    def minCostII(self, costs: List[List[int]]) -> int:
        first, second, colour = 0, 0, -1
        for prices in costs:
            new_first, new_second, new_colour = float("inf"), float("inf"), -1
            for c, price in enumerate(prices):
                total = price + (second if c == colour else first)
                if total < new_first:
                    new_first, new_second, new_colour = total, new_first, c
                elif total < new_second:
                    new_second = total
            first, second, colour = new_first, new_second, new_colour
        return first
```

```python check
s = Solution()
assert s.minCostII([[1, 5, 3], [2, 9, 4]]) == 5
assert s.minCostII([[1, 3], [2, 4]]) == 5
assert s.minCostII([[8]]) == 8
from itertools import product
import random
for _ in range(100):
    costs = [[random.randint(1, 9) for _ in range(3)] for _ in range(4)]
    slow = min(sum(costs[i][c] for i, c in enumerate(cs)) for cs in product(range(3), repeat=4) if all(a != b for a, b in zip(cs, cs[1:])))
    assert s.minCostII(costs) == slow
```

```typescript
function minCostII(costs: number[][]): number {
    let first = 0, second = 0, colour = -1;
    for (const prices of costs) {
        let newFirst = Infinity, newSecond = Infinity, newColour = -1;
        prices.forEach((price, c) => {
            const total = price + (c === colour ? second : first);
            if (total < newFirst) {
                [newFirst, newSecond, newColour] = [total, newFirst, c];
            } else if (total < newSecond) {
                newSecond = total;
            }
        });
        [first, second, colour] = [newFirst, newSecond, newColour];
    }
    return first;
}
```

```typescript check
assert.equal(minCostII([[1, 5, 3], [2, 9, 4]]), 5);
assert.equal(minCostII([[1, 3], [2, 4]]), 5);
assert.equal(minCostII([[8]]), 8);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \cdot k)$
- Space complexity: $O(1)$

## Common Pitfalls

### The cheapest colour for each house

If two neighbours have the same cheapest colour, one of them has to change. And which one depends on the houses after them. So a greedy choice isn't safe.

### Two equally cheap totals

If the smallest appears twice, the second smallest is the same number. With `elif total < new_second`, that comes out right by itself. Don't skip equal values.

### A single colour

With one colour and one house, the answer is its price. With one colour and two houses, there's no solution. The second value stays at infinity, so that's what you get.
