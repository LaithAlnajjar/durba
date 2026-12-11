---
number: 2034
title: Stock Price Fluctuation
difficulty: Medium
pattern: Heap / Priority Queue
summary: 'Prices of a stock arrive with a time, but not in order, and a later message can correct the price of a time you already have. Offer `update(timestamp, price)`, `current()` for the price at the latest time, and `maximum()` and `minimum()` over all times, corrections included.'
example: { input: 'update(1, 10), update(2, 5), current(), maximum(), update(1, 3), maximum(), update(4, 2), minimum()', output: '5, 10, 5, 2', why: 'The 10 was a mistake: at time 1 the price was 3. So the maximum falls to 5.' }
complexity: 'Aim for `O(log n)` time per update, and `O(1)` on average for each question.'
hints:
  - 'Which structure answers `current()` and takes corrections, but is slow for the maximum?'
  - 'A heap knows the maximum. What goes wrong in it when a price is corrected?'
  - 'Leave the wrong price in the heap. When it reaches the top, how can you tell that it is wrong?'
---
## 1. A Map for the Truth, Two Heaps for the Ends

### Intuition

A map from time to price is always right. A correction simply overwrites the old price. Together with the latest time, it answers `current()`.

The map is slow at finding the largest price. A heap is fast at that, but it can't change a price in its middle. So don't change it. Push the corrected price as a new entry and leave the old one where it is. This is **lazy deletion**.

An old entry does no harm until it reaches the top. There you check it against the map: if the map has a different price for that time, the entry is out of date, so throw it away and look at the next one. Use one heap for the largest price and one for the smallest.

### Algorithm

1. `update`: write the price into the map, move the latest time forward if needed, and push `(price, time)` on both heaps.
2. `current`: return the map's price at the latest time.
3. `maximum` and `minimum`: while the top of the heap disagrees with the map, pop it. Then return the top.

::tabs-start

```python
import heapq

class StockPrice:
    def __init__(self):
        self.prices = {}
        self.latest = 0
        self.low = []
        self.high = []  # prices are negated, so the largest comes first

    def update(self, timestamp: int, price: int) -> None:
        self.prices[timestamp] = price
        self.latest = max(self.latest, timestamp)
        heapq.heappush(self.low, (price, timestamp))
        heapq.heappush(self.high, (-price, timestamp))

    def current(self) -> int:
        return self.prices[self.latest]

    def maximum(self) -> int:
        while -self.high[0][0] != self.prices[self.high[0][1]]:
            heapq.heappop(self.high)
        return -self.high[0][0]

    def minimum(self) -> int:
        while self.low[0][0] != self.prices[self.low[0][1]]:
            heapq.heappop(self.low)
        return self.low[0][0]
```

```python check
s = StockPrice()
s.update(1, 10); s.update(2, 5)
assert s.current() == 5 and s.maximum() == 10
s.update(1, 3)
assert s.maximum() == 5
s.update(4, 2)
assert s.minimum() == 2
s.update(4, 8); s.update(3, 1); s.update(3, 7)
assert (s.current(), s.maximum(), s.minimum()) == (8, 8, 3)
```

```typescript
type Entry = { time: number; price: number };

class StockPrice {
    private prices = new Map<number, number>();
    private latest = 0;
    private low = new Heap<Entry>((a, b) => a.price < b.price);
    private high = new Heap<Entry>((a, b) => a.price > b.price);

    update(timestamp: number, price: number): void {
        this.prices.set(timestamp, price);
        this.latest = Math.max(this.latest, timestamp);
        this.low.push({ time: timestamp, price });
        this.high.push({ time: timestamp, price });
    }

    current(): number {
        return this.prices.get(this.latest)!;
    }

    maximum(): number {
        return this.topOf(this.high);
    }

    minimum(): number {
        return this.topOf(this.low);
    }

    /** The first entry that still agrees with the map. */
    private topOf(heap: Heap<Entry>): number {
        while (this.prices.get(heap.peek()!.time) !== heap.peek()!.price) heap.pop();
        return heap.peek()!.price;
    }
}
```

```typescript check
const s = new StockPrice();
s.update(1, 10);
s.update(2, 5);
assert.deepEqual([s.current(), s.maximum()], [5, 10]);
s.update(1, 3);
assert.equal(s.maximum(), 5);
s.update(4, 2);
assert.equal(s.minimum(), 2);
s.update(4, 8);
s.update(3, 1);
s.update(3, 7);
assert.deepEqual([s.current(), s.maximum(), s.minimum()], [8, 8, 3]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\log n)$ per update. Each entry is thrown away at most once, so a question costs $O(\log n)$ on average at worst, and usually $O(1)$.
- Space complexity: $O(n)$ for $n$ updates, corrections included

## Common Pitfalls

### Taking the last message as the current price

The last message may be a correction for an old time. `current()` means the price at the **latest time**, not the latest message.

### Searching the heap for the old price

Finding an entry in the middle of a heap takes $O(n)$. Leave it, and check the top when you need it.

### Knowing a sorted structure instead

With a sorted map of prices and their counts (`SortedDict` in Python, `TreeMap` in Java), you remove the old price right away and nothing goes out of date. It's just as fast. Mention it, and use what your language has.
