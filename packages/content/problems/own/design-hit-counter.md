---
number: 362
title: Design Hit Counter
difficulty: Medium
pattern: Queue
summary: 'Count the hits of the last 5 minutes. `hit(timestamp)` records one, and `getHits(timestamp)` returns how many there were in the last 300 seconds. Times arrive in order.'
example: { input: 'hit(1), hit(2), hit(300), getHits(300), getHits(301)', output: '3, 2', why: 'At 301, the hit at second 1 is too old.' }
complexity: 'Aim for `O(1)` time per call on average. Then think about many hits in the same second.'
hints:
  - 'Times only ever grow. Once a hit is too old, can it matter again?'
  - 'The oldest hits become too old first. Which structure gives you the oldest one?'
  - 'If a million hits share one second, do you need a million entries?'
---
## 1. A Queue of Seconds

### Intuition

Hits arrive in order and become too old in the same order. First in, first out: that's a queue. Before you answer, throw away everything at the front that's too old.

If many hits can share a second, don't store each one. Store the second **once, with a count**, and keep the total in a variable. Then the queue never holds more than 300 entries, however many hits there are.

### Algorithm

1. Keep a queue of pairs `[second, count]`, and the total of all counts in it.
2. For a hit: if the last pair has the same second, add 1 to it. Otherwise add a new pair.
3. Before answering at `now`, remove pairs from the front with `second <= now - 300`, and take their counts off the total.
4. Return the total.

::tabs-start

```python
from collections import deque

class HitCounter:
    WINDOW = 300

    def __init__(self):
        self.seconds = deque()
        self.total = 0

    def hit(self, timestamp: int) -> None:
        if self.seconds and self.seconds[-1][0] == timestamp:
            self.seconds[-1][1] += 1
        else:
            self._forget_old(timestamp)
            self.seconds.append([timestamp, 1])
        self.total += 1

    def getHits(self, timestamp: int) -> int:
        self._forget_old(timestamp)
        return self.total

    def _forget_old(self, now: int) -> None:
        while self.seconds and self.seconds[0][0] <= now - self.WINDOW:
            self.total -= self.seconds.popleft()[1]
```

```python check
counter = HitCounter()
for second in (1, 2, 300):
    counter.hit(second)
assert counter.getHits(300) == 3 and counter.getHits(301) == 2
counter.hit(301); counter.hit(301)
assert counter.getHits(301) == 4 and counter.getHits(600) == 2 and counter.getHits(601) == 0
```

```typescript
class HitCounter {
    private static readonly WINDOW = 300;
    private seconds: [second: number, count: number][] = [];
    private first = 0; // everything before it is too old
    private total = 0;

    hit(timestamp: number): void {
        const last = this.seconds[this.seconds.length - 1];
        if (last?.[0] === timestamp) last[1]++;
        else this.seconds.push([timestamp, 1]);
        this.total++;
    }

    getHits(timestamp: number): number {
        while (
            this.first < this.seconds.length &&
            this.seconds[this.first][0] <= timestamp - HitCounter.WINDOW
        ) {
            this.total -= this.seconds[this.first++][1];
        }
        return this.total;
    }
}
```

```typescript check
const counter = new HitCounter();
for (const second of [1, 2, 300]) counter.hit(second);
assert.equal(counter.getHits(300), 3);
assert.equal(counter.getHits(301), 2);
counter.hit(301);
assert.equal(counter.getHits(600), 1);
assert.equal(counter.getHits(601), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ on average per call, since each pair is added and removed once
- Space complexity: $O(300)$ with the Python version, so constant. The TypeScript version keeps old pairs to stay short. In an interview, say that you'd cut the list off now and then.

## 2. 300 Fixed Places

### Intuition

Each second belongs to one of 300 places: `second % 300`. Two different seconds that share a place are at least 300 apart, so only the newer one can still count. Store which second a place currently stands for, and how many hits it had. If a newer second arrives, overwrite.

Nothing is ever added or removed, which makes this version easy to share between several machines or threads.

### Algorithm

1. Keep two lists with 300 places: `seconds` and `counts`.
2. For a hit, look at place `timestamp % 300`. If it stands for this second, add 1. Otherwise set the second, with a count of 1.
3. To answer, add up the counts of all places whose second is recent enough.

::tabs-start

```python
class HitCounter:
    def __init__(self):
        self.seconds = [0] * 300
        self.counts = [0] * 300

    def hit(self, timestamp: int) -> None:
        place = timestamp % 300
        if self.seconds[place] != timestamp:
            self.seconds[place] = timestamp
            self.counts[place] = 0
        self.counts[place] += 1

    def getHits(self, timestamp: int) -> int:
        return sum(
            count
            for second, count in zip(self.seconds, self.counts)
            if second > timestamp - 300
        )
```

```python check
counter = HitCounter()
for second in (1, 2, 300, 301, 301):
    counter.hit(second)
assert counter.getHits(301) == 4 and counter.getHits(600) == 2 and counter.getHits(601) == 0
```

```typescript
class HitCounter {
    private seconds: number[] = new Array(300).fill(0);
    private counts: number[] = new Array(300).fill(0);

    hit(timestamp: number): void {
        const place = timestamp % 300;
        if (this.seconds[place] !== timestamp) {
            this.seconds[place] = timestamp;
            this.counts[place] = 0;
        }
        this.counts[place]++;
    }

    getHits(timestamp: number): number {
        return this.counts.reduce(
            (sum, count, i) => (this.seconds[i] > timestamp - 300 ? sum + count : sum),
            0,
        );
    }
}
```

```typescript check
const counter = new HitCounter();
for (const second of [1, 2, 300, 301, 301]) counter.hit(second);
assert.equal(counter.getHits(301), 4);
assert.equal(counter.getHits(601), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for a hit, $O(300)$ for an answer. Both are constant.
- Space complexity: $O(300)$, so constant

## Common Pitfalls

### Where the window ends

At second 301, a hit at second 1 is exactly 300 seconds old and no longer counts. So remove while `second <= now - 300`. Try it with the example.

### Counting per element as well

A popular change: also return how many hits a certain element had. Keep one counter per element in a map, and one for the total. For few hits, a single queue of elements and a map of counts is simpler: when an old entry leaves the queue, lower the count of its element.
