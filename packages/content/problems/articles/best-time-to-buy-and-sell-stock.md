## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Arrays** - Iterating through elements and tracking values
- **Two Pointers** - Using multiple pointers to track buy and sell positions
- **Greedy Algorithms** - Making locally optimal choices (tracking minimum buy price) for global optimization

## 1. Brute Force

### Intuition

The brute-force approach checks every possible buy–sell pair.  
For each day, we pretend to buy the stock, and then we look at all the future days to see what the best selling price would be.  
Among all these profits, we keep the highest one.

### Algorithm

1. Initialize `res = 0` to store the maximum profit.
2. Loop through each day `i` as the buy day.
3. For each buy day, loop through each day `j > i` as the sell day.
4. Calculate the profit `prices[j] - prices[i]` and update `res`.
5. Return `res` after checking all pairs.

::tabs-start

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        res = 0
        for i in range(len(prices)):
            buy = prices[i]
            for j in range(i + 1, len(prices)):
                sell  = prices[j]
                res = max(res, sell - buy)
        return res
```

```java
public class Solution {
    public int maxProfit(int[] prices) {
        int res = 0;
        for (int i = 0; i < prices.length; i++) {
            int buy = prices[i];
            for (int j = i + 1; j < prices.length; j++) {
                int sell = prices[j];
                res = Math.max(res, sell - buy);
            }
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} prices
   * @return {number}
   */
  maxProfit(prices: number[]): number {
    let res = 0;
    for (let i = 0; i < prices.length; i++) {
      let buy = prices[i];
      for (let j = i + 1; j < prices.length; j++) {
        let sell = prices[j];
        res = Math.max(res, sell - buy);
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(1)$

## 2. Two Pointers

### Intuition

We want to buy at a low price and sell at a higher price that comes **after** it.  
Using two pointers helps us track this efficiently:

- `l` is the **buy day** (looking for the lowest price)
- `r` is the **sell day** (looking for a higher price)

If the price at `r` is higher than at `l`, we can make a profit — so we update the maximum.
If the price at `r` is lower, then `r` becomes the new `l` because a cheaper buying price is always better.

By moving the pointers this way, we scan the list once and always keep the best buying opportunity.

### Algorithm

1. Set two pointers:
   - `l = 0` (buy day)
   - `r = 1` (sell day)
   - `maxP = 0` to track maximum profit
2. While `r` is within the array:
   - If `prices[r] > prices[l]`, compute the profit and update `maxP`.
   - Otherwise, move `l` to `r` (we found a cheaper buy price).
   - Move `r` to the next day.
3. Return `maxP` at the end.

::tabs-start

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        l, r = 0, 1
        maxP = 0

        while r < len(prices):
            if prices[l] < prices[r]:
                profit = prices[r] - prices[l]
                maxP = max(maxP, profit)
            else:
                l = r
            r += 1
        return maxP
```

```java
public class Solution {
    public int maxProfit(int[] prices) {
        int l = 0, r = 1;
        int maxP = 0;

        while (r < prices.length) {
            if (prices[l] < prices[r]) {
                int profit = prices[r] - prices[l];
                maxP = Math.max(maxP, profit);
            } else {
                l = r;
            }
            r++;
        }
        return maxP;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} prices
   * @return {number}
   */
  maxProfit(prices: number[]): number {
    let l = 0,
      r = 1;
    let maxP = 0;

    while (r < prices.length) {
      if (prices[l] < prices[r]) {
        let profit = prices[r] - prices[l];
        maxP = Math.max(maxP, profit);
      } else {
        l = r;
      }
      r++;
    }
    return maxP;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## 3. Dynamic Programming

### Intuition

As we scan through the prices, we keep track of two things:

1. **The lowest price so far** → this is the best day to buy.
2. **The best profit so far** → selling today minus the lowest buy price seen earlier.

At each price, we imagine selling on that day.  
The profit would be:  
`current price – lowest price seen so far`

We then update:

- the maximum profit,
- and the lowest price if we find a cheaper one.

This way, we make the optimal buy–sell decision in one simple pass.

### Algorithm

1. Initialize:
   - `minBuy` as the first price
   - `maxP = 0` for the best profit
2. Loop through each price `sell`:
   - Update `maxP` with `sell - minBuy`.
   - Update `minBuy` if we find a smaller price.
3. Return `maxP` after scanning all days.

::tabs-start

```python
class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        maxP = 0
        minBuy = prices[0]

        for sell in prices:
            maxP = max(maxP, sell - minBuy)
            minBuy = min(minBuy, sell)
        return maxP
```

```java
public class Solution {
    public int maxProfit(int[] prices) {
        int maxP = 0;
        int minBuy = prices[0];

        for (int sell : prices) {
            maxP = Math.max(maxP, sell - minBuy);
            minBuy = Math.min(minBuy, sell);
        }
        return maxP;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} prices
   * @return {number}
   */
  maxProfit(prices: number[]): number {
    let maxP = 0;
    let minBuy = prices[0];

    for (let sell of prices) {
      maxP = Math.max(maxP, sell - minBuy);
      minBuy = Math.min(minBuy, sell);
    }
    return maxP;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## Common Pitfalls

### Selling Before Buying

The sell day must come after the buy day. Calculating `prices[i] - prices[j]` where `j > i` means you're selling in the past, which is invalid.

```python
# Wrong: selling before buying
for i in range(len(prices)):
    for j in range(i):  # j < i means selling earlier
        profit = prices[j] - prices[i]  # Backwards
```

### Returning Negative Profit

If prices only decrease, the maximum profit is 0 (don't trade), not a negative number. Always ensure the result is at least 0.

```python
# Wrong: can return negative
return maxPrice - minPrice  # Could be negative if maxPrice found before minPrice
```
