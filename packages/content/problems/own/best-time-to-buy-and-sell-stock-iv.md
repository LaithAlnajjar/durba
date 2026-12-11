---
number: 188
title: Best Time to Buy and Sell Stock IV
difficulty: Hard
pattern: 2-D DP
summary: 'You know the price of a share for each day. You may buy and sell at most `k` times, and hold only one share at once. Return the most you can earn.'
example: { input: 'k = 2, prices = [3, 2, 6, 5, 0, 3]', output: '7', why: 'Buy at 2 and sell at 6, then buy at 0 and sell at 3.' }
complexity: 'Aim for `O(n · k)` time and `O(k)` space.'
hints:
  - 'What do you have to know each morning? Whether you hold a share, and what else?'
  - 'For each number of trades, keep two values: the most money with a share, and the most without one.'
  - 'Decide in which moment a trade is counted, when buying or when selling. Do it only there.'
---
## 1. Two Values for Each Trade

### Intuition

On any day, two things matter: how many trades you've started, and whether you hold a share. So for each number `t` from 1 to `k`, keep:

- `holding[t]`: the most money if you're holding the share of trade `t`.
- `free[t]`: the most money with at most `t` trades and no share.

On each day, there are two ways to change:

- Buy for trade `t`. Before that, you had at most `t - 1` trades and no share: `free[t - 1] - price`.
- Sell in trade `t`: `holding[t] + price`.

`free[t]` starts at 0, because you may always do nothing. `holding[t]` starts at minus infinity, because you have no share yet.

### Algorithm

1. Set up both lists.
2. For each price and each trade, update `holding[t]` and then `free[t]`.
3. Return `free[k]`.

::tabs-start

```python
class Solution:
    def maxProfit(self, k: int, prices: List[int]) -> int:
        holding = [float("-inf")] * (k + 1)
        free = [0] * (k + 1)
        for price in prices:
            for t in range(1, k + 1):
                holding[t] = max(holding[t], free[t - 1] - price)
                free[t] = max(free[t], holding[t] + price)
        return free[k]
```

```python check
s = Solution()
assert s.maxProfit(2, [3, 2, 6, 5, 0, 3]) == 7
assert s.maxProfit(2, [2, 4, 1]) == 2
assert s.maxProfit(3, [5, 4, 3]) == 0
assert s.maxProfit(1, [1, 5, 2, 9]) == 8
import random
def slow(k, prices):
    def go(i, left, paid):
        if i == len(prices):
            return 0
        best = go(i + 1, left, paid)
        if paid is None and left:
            best = max(best, go(i + 1, left - 1, prices[i]))
        if paid is not None:
            best = max(best, prices[i] - paid + go(i + 1, left, None))
        return best
    return go(0, k, None)
for _ in range(60):
    prices = [random.randint(0, 9) for _ in range(7)]
    for k in (1, 2, 3):
        assert s.maxProfit(k, prices) == slow(k, prices)
```

```typescript
function maxProfit(k: number, prices: number[]): number {
    const holding = new Array<number>(k + 1).fill(-Infinity);
    const free = new Array<number>(k + 1).fill(0);
    for (const price of prices) {
        for (let t = 1; t <= k; t++) {
            holding[t] = Math.max(holding[t], free[t - 1] - price);
            free[t] = Math.max(free[t], holding[t] + price);
        }
    }
    return free[k];
}
```

```typescript check
assert.equal(maxProfit(2, [3, 2, 6, 5, 0, 3]), 7);
assert.equal(maxProfit(2, [2, 4, 1]), 2);
assert.equal(maxProfit(3, [5, 4, 3]), 0);
assert.equal(maxProfit(1, [1, 5, 2, 9]), 8);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \cdot k)$
- Space complexity: $O(k)$

## Common Pitfalls

### Counting a trade twice

In the code, only buying moves from `t - 1` to `t`. If selling did that too, you'd get only half of the trades.

### Is it a problem that a value from the same day is used?

`free[t]` uses the new `holding[t]`. The worst that can happen is buying and selling on the same day, and that earns nothing. So the result never becomes too large.

### A very large `k`

With `n` days, more than `n / 2` trades are never useful. Then you can simply add up every rise from one day to the next, in $O(n)$. It saves a lot when `k` is huge.

### Returning `holding`

A share you still hold at the end has only cost money.
