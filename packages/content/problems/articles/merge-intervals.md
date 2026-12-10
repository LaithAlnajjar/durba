## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting** - Required to process intervals in order by start time for efficient merging
- **Intervals** - Understanding how to represent, compare, and merge overlapping ranges
- **Sweep Line Algorithm** - Alternative approach that tracks active intervals using events on a timeline

## 1. Sorting

### Intuition

We are given a list of intervals, and some of them may **overlap**.
The goal is to merge all overlapping intervals so that the final list contains only **non-overlapping intervals**, covering the same ranges.

A natural way to approach this is:

- if intervals are processed in **sorted order by start time**, then
- any overlap can only happen with the **most recently added interval**

So after sorting:

- we keep track of the last merged interval
- if the current interval overlaps with it, we merge them
- otherwise, we start a new interval

### Algorithm

1. Sort all intervals by their start time.
2. Initialize the result list `output` with the first interval.
3. Iterate through each interval `(start, end)` in the sorted list:
4. Let `lastEnd` be the end of the last interval in `output`.
5. If the current interval overlaps with the last one (`start <= lastEnd`):
   - Merge them by updating the end:
     - `output[-1][1] = max(lastEnd, end)`
6. Otherwise (no overlap):
   - Append the current interval to `output` as a new interval
7. After processing all intervals, return `output`

::tabs-start

```python
class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        intervals.sort(key=lambda pair: pair[0])
        output = [intervals[0]]

        for start, end in intervals:
            lastEnd = output[-1][1]

            if start <= lastEnd:
                output[-1][1] = max(lastEnd, end)
            else:
                output.append([start, end])
        return output
```

```java
public class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> output = new ArrayList<>();
        output.add(intervals[0]);

        for (int[] interval : intervals) {
            int start = interval[0];
            int end = interval[1];
            int lastEnd = output.get(output.size() - 1)[1];

            if (start <= lastEnd) {
                output.get(output.size() - 1)[1] = Math.max(lastEnd, end);
            } else {
                output.add(new int[]{start, end});
            }
        }
        return output.toArray(new int[output.size()][]);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} intervals
   * @return {number[][]}
   */
  merge(intervals: number[][]): number[][] {
    intervals.sort((a, b) => a[0] - b[0]);
    const output: number[][] = [];
    output.push(intervals[0]);

    for (const interval of intervals) {
      const start = interval[0];
      const end = interval[1];
      const lastEnd = output[output.length - 1][1];

      if (start <= lastEnd) {
        output[output.length - 1][1] = Math.max(lastEnd, end);
      } else {
        output.push([start, end]);
      }
    }
    return output;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity:
  - $O(1)$ or $O(n)$ space depending on the sorting algorithm.
  - $O(n)$ for the output list.

## 2. Sweep Line Algorithm

### Intuition

This approach treats each interval as a pair of **events** on a number line:

- an interval **starts** at `start`
- an interval **ends** at `end`

Instead of merging intervals directly, we track **how many intervals are currently active** as we move from left to right along the number line.

The key idea:

- when the number of active intervals goes from `0 → positive`, a merged interval **starts**
- when it goes from `positive → 0`, a merged interval **ends**

By recording how the count changes at each boundary and sweeping through them in order, we can reconstruct all merged intervals.

### Algorithm

1. Create a map `mp` to store boundary changes:
   - for each interval `[start, end]`:
     - increment `mp[start]` (interval starts)
     - decrement `mp[end]` (interval ends)
2. Initialize:
   - `have = 0` to track how many intervals are currently active
   - `interval = []` to build the current merged interval
   - `res = []` to store the final merged intervals
3. Iterate through all keys in `mp` in **sorted order**:
4. For each position `i`:
   - If `interval` is empty, this position may mark the start of a new merged interval:
     - set `interval = [i]`
   - Update the active count:
     - `have += mp[i]`
   - If `have == 0`:
     - all intervals have closed at this point
     - append `i` as the end of the current merged interval
     - add `interval` to `res`
     - reset `interval` to empty
5. After processing all events, return `res`

::tabs-start

```python
class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        mp = defaultdict(int)
        for start, end in intervals:
            mp[start] += 1
            mp[end] -= 1

        res = []
        interval = []
        have = 0
        for i in sorted(mp):
            if not interval:
                interval.append(i)
            have += mp[i]
            if have == 0:
                interval.append(i)
                res.append(interval)
                interval = []
        return res
```

```java
public class Solution {
    public int[][] merge(int[][] intervals) {
        TreeMap<Integer, Integer> map = new TreeMap<>();

        for (int[] interval : intervals) {
            map.put(interval[0], map.getOrDefault(interval[0], 0) + 1);
            map.put(interval[1], map.getOrDefault(interval[1], 0) - 1);
        }

        List<int[]> res = new ArrayList<>();
        int have = 0;
        int[] interval = new int[2];

        for (int point : map.keySet()) {
            if (have == 0) interval[0] = point;
            have += map.get(point);
            if (have == 0) {
                interval[1] = point;
                res.add(new int[] {interval[0], interval[1]});
            }
        }

        return res.toArray(new int[res.size()][]);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} intervals
   * @return {number[][]}
   */
  merge(intervals: number[][]): number[][] {
    const mp = new Map<number, number>();
    for (const [start, end] of intervals) {
      mp.set(start, (mp.get(start) || 0) + 1);
      mp.set(end, (mp.get(end) || 0) - 1);
    }

    const sortedKeys = Array.from(mp.keys()).sort((a, b) => a - b);
    const res: number[][] = [];
    let interval: number[] = [];
    let have = 0;

    for (const i of sortedKeys) {
      if (interval.length === 0) {
        interval.push(i);
      }
      have += mp.get(i)!;
      if (have === 0) {
        interval.push(i);
        res.push(interval);
        interval = [];
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 3. Greedy

### Intuition

We want to merge all overlapping intervals so the result contains only **non-overlapping ranges**.

This solution uses a greedy idea with an auxiliary array:

- For every possible start point `start`, we record the **farthest end** of any interval that begins at `start`
- Then we scan from left to right, maintaining the farthest point we must still cover (`have`)

While scanning:

- if we see an interval starting at position `i`, we may need to extend our current merged interval’s end to include it
- once our scan index reaches the farthest required end, we can safely close the current merged interval

So the scan behaves like:

- “start a merged interval when we first see coverage”
- “keep extending its end while overlaps exist”
- “close it when we finish the coverage”

### Algorithm

1. Find the maximum start value among all intervals (`max_val`).
2. Create an array `mp` of size `max_val + 1`:
   - `mp[start]` will store the farthest `(end + 1)` among intervals that start at `start`
3. For each interval `[start, end]`:
   - update `mp[start] = max(mp[start], end + 1)`
4. Initialize:
   - `res` as an empty list for merged intervals
   - `interval_start = -1` to mark the start of the current merged interval
   - `have = -1` to track the farthest end of the current merged interval
5. Scan `i` from `0` to `len(mp) - 1`:
   - If `mp[i] != 0`, it means some interval starts at `i`:
     - if we are not already in a merged interval, set `interval_start = i`
     - update `have = max(have, mp[i] - 1)` (convert back to real end)
   - If `have == i`, it means we reached the end of the current merged interval:
     - append `[interval_start, have]` to `res`
     - reset `interval_start` and `have`
6. After the scan, if a merged interval is still open, append it to `res`.
7. Return `res`.

::tabs-start

```python
class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        max_val = max(interval[0] for interval in intervals)

        mp = [0] * (max_val + 1)
        for start, end in intervals:
            mp[start] = max(end + 1, mp[start])

        res = []
        have = -1
        interval_start = -1
        for i in range(len(mp)):
            if mp[i] != 0:
                if interval_start == -1:
                    interval_start = i
                have = max(mp[i] - 1, have)
            if have == i:
                res.append([interval_start, have])
                have = -1
                interval_start = -1

        if interval_start != -1:
            res.append([interval_start, have])

        return res
```

```java
public class Solution {
    public int[][] merge(int[][] intervals) {
        int max = 0;
        for (int i = 0; i < intervals.length; i++) {
            max = Math.max(intervals[i][0], max);
        }

        int[] mp = new int[max + 1];
        for (int i = 0; i < intervals.length; i++) {
            int start = intervals[i][0];
            int end = intervals[i][1];
            mp[start] = Math.max(end + 1, mp[start]);
        }

        int r = 0;
        int have = -1;
        int intervalStart = -1;
        for (int i = 0; i < mp.length; i++) {
            if (mp[i] != 0) {
                if (intervalStart == -1) intervalStart = i;
                have = Math.max(mp[i] - 1, have);
            }
            if (have == i) {
                intervals[r++] = new int[] { intervalStart, have };
                have = -1;
                intervalStart = -1;
            }
        }

        if (intervalStart != -1) {
            intervals[r++] = new int[] { intervalStart, have };
        }
        if (intervals.length == r) {
            return intervals;
        }

        int[][] res = new int[r][];
        for (int i = 0; i < r; i++) {
            res[i] = intervals[i];
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} intervals
   * @return {number[][]}
   */
  merge(intervals: number[][]): number[][] {
    let max = 0;
    for (let i = 0; i < intervals.length; i++) {
      max = Math.max(intervals[i][0], max);
    }

    let mp: number[] = new Array(max + 1).fill(0);
    for (let i = 0; i < intervals.length; i++) {
      let start = intervals[i][0];
      let end = intervals[i][1];
      mp[start] = Math.max(end + 1, mp[start]);
    }

    let res: number[][] = [];
    let have = -1;
    let intervalStart = -1;
    for (let i = 0; i < mp.length; i++) {
      if (mp[i] !== 0) {
        if (intervalStart === -1) intervalStart = i;
        have = Math.max(mp[i] - 1, have);
      }
      if (have === i) {
        res.push([intervalStart, have]);
        have = -1;
        intervalStart = -1;
      }
    }

    if (intervalStart !== -1) {
      res.push([intervalStart, have]);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity:
  - $O(m)$ extra space.
  - $O(n)$ space for the output list.

> Where $n$ is the length of the array and $m$ is the maximum start value among all the intervals.

## Common Pitfalls

### Using Strict Inequality for Overlap Check

Two intervals overlap when `current.start <= last.end`, not `<`. Intervals `[1, 3]` and `[3, 5]` are considered overlapping and should merge to `[1, 5]`.

### Forgetting to Update the End When Merging

When merging overlapping intervals, the new end should be `max(last.end, current.end)`, not just `current.end`. An earlier interval might extend further than a later-starting one.

### Not Sorting Before Processing

The sorting approach assumes intervals are processed in order of start time. Without sorting, you cannot guarantee that overlapping intervals are adjacent, leading to missed merges.
