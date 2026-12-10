---
number: 871
title: Minimum Number of Refueling Stops
difficulty: Hard
pattern: Heap / Priority Queue
summary: 'A car drives to a target, and uses one litre per mile. Along the way there are stations `[position, litres]`, where it can take all the petrol there. With how few stops can it get there? Return -1 if it can not. The tank has no limit.'
example: { input: 'target = 100, startFuel = 10, stations = [[10, 60], [20, 30], [30, 30], [60, 40]]', output: '2' }
complexity: 'Aim for `O(n log n)` time for `n` stations.'
hints:
  - 'At a station, can you tell whether you should stop? What would you have to know?'
  - 'You can not tell. So can you put the decision off?'
  - 'When the tank runs out, at which of the stations you have passed do you wish you had stopped?'
---
## 1. How Far With Each Number of Stops

### Intuition

Turn the question round. Instead of "how few stops to the target?", ask "**how far** can I get with 0 stops, with 1, with 2?".

Keep a list: `far[k]` is the furthest point you can reach with `k` stops. For each new station, check for every `k` whether you get there with `k` stops. If so, stopping there gives you one more stop and its petrol on top.

At the end, the answer is the first `k` for which `far[k]` reaches the target.

### Algorithm

1. `far[0]` is the petrol at the start, the others are 0.
2. For each station, go through `k` from large to small. If `far[k]` reaches the station, then `far[k + 1]` is at least `far[k]` plus its litres.
3. Return the first `k` with `far[k] >= target`, or -1.

::tabs-start

```python
class Solution:
    def minRefuelStops(self, target: int, startFuel: int, stations: List[List[int]]) -> int:
        far = [startFuel] + [0] * len(stations)
        for i, (position, litres) in enumerate(stations):
            for k in range(i, -1, -1):
                if far[k] >= position:
                    far[k + 1] = max(far[k + 1], far[k] + litres)
        return next((k for k, reach in enumerate(far) if reach >= target), -1)
```

```python check
s = Solution()
assert s.minRefuelStops(1, 1, []) == 0
assert s.minRefuelStops(100, 1, [[10, 100]]) == -1
assert s.minRefuelStops(100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]) == 2
```

```typescript
function minRefuelStops(target: number, startFuel: number, stations: number[][]): number {
    const far = [startFuel, ...stations.map(() => 0)];
    stations.forEach(([position, litres], i) => {
        for (let k = i; k >= 0; k--) {
            if (far[k] >= position) far[k + 1] = Math.max(far[k + 1], far[k] + litres);
        }
    });
    return far.findIndex((reach) => reach >= target);
}
```

```typescript check
assert.equal(minRefuelStops(1, 1, []), 0);
assert.equal(minRefuelStops(100, 1, [[10, 100]]), -1);
assert.equal(minRefuelStops(100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]), 2);
```

::tabs-end

`k` goes down, so that one station isn't used twice. That's the same trick as in the knapsack problem.

### Time & Space Complexity

- Time complexity: $O(n^2)$
- Space complexity: $O(n)$

## 2. Decide Later

### Intuition

When you pass a station, you can't know whether you'll need it. So don't decide. **Drive past, and put its litres into a heap**, as if you could still take them.

When you can't get any further, you have to have stopped somewhere. Where? At the station with the **most** petrol among all that you've passed. Any other choice gives you less, at the same price of one stop. So take the largest from the heap, count a stop, and look at how far you get now.

If the heap is empty and the target is still out of reach, it's impossible.

It's allowed to stop "in the past", because the order doesn't matter. All that counts is the sum of the petrol, and that you only use stations you've really got to.

### Algorithm

1. `reach` is the petrol at the start.
2. While the target isn't in reach: put all the stations in reach into the heap.
3. If the heap is empty, return -1. Otherwise take the largest, add it to `reach`, and count a stop.

::tabs-start

```python
from heapq import heappop, heappush

class Solution:
    def minRefuelStops(self, target: int, startFuel: int, stations: List[List[int]]) -> int:
        reach, stops, i = startFuel, 0, 0
        passed = []  # negative, so that the largest comes first
        while reach < target:
            while i < len(stations) and stations[i][0] <= reach:
                heappush(passed, -stations[i][1])
                i += 1
            if not passed:
                return -1
            reach -= heappop(passed)
            stops += 1
        return stops
```

```python check
s = Solution()
assert s.minRefuelStops(1, 1, []) == 0
assert s.minRefuelStops(100, 1, [[10, 100]]) == -1
assert s.minRefuelStops(100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]) == 2
assert s.minRefuelStops(100, 50, [[25, 25], [50, 50]]) == 1
```

```typescript
function minRefuelStops(target: number, startFuel: number, stations: number[][]): number {
    let reach = startFuel, stops = 0, i = 0;
    const passed = new Heap<number>((a, b) => a > b); // the largest first
    while (reach < target) {
        while (i < stations.length && stations[i][0] <= reach) passed.push(stations[i++][1]);
        if (passed.size === 0) return -1;
        reach += passed.pop()!;
        stops++;
    }
    return stops;
}
```

```typescript check
assert.equal(minRefuelStops(1, 1, []), 0);
assert.equal(minRefuelStops(100, 1, [[10, 100]]), -1);
assert.equal(minRefuelStops(100, 10, [[10, 60], [20, 30], [30, 30], [60, 40]]), 2);
assert.equal(minRefuelStops(100, 50, [[25, 25], [50, 50]]), 1);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$, since each station goes into the heap and out of it once at most
- Space complexity: $O(n)$

## Common Pitfalls

### Always stopping at the largest station ahead

You may not get there. Only stations that you've reached count.

### Working with the amount in the tank

It's possible, but you have to subtract each stretch. "How far can I get in total?" is one number that only ever goes up.

### No stations

With enough petrol at the start, the answer is 0, even if the list is empty.
