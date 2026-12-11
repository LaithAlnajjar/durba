## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting** - Sorting a collection of numbers to process them in order for interval construction
- **Hash Sets** - Using sets to store unique values and eliminate duplicates efficiently
- **Ordered Sets / Maps (TreeMap, SortedDict)** - Maintaining elements in sorted order for efficient insertion and traversal
- **Interval Merging** - Identifying consecutive numbers and combining them into contiguous intervals

## 1. Brute Force (Sorting)

### Intuition

The simplest approach is to store all incoming numbers in a list and compute the intervals on demand. When `getIntervals()` is called, we sort the list and scan through it to identify consecutive sequences. Two numbers belong to the same interval if they differ by exactly `1`.

### Algorithm

1. Initialize an empty list to store all added numbers.
2. For `addNum(value)`, append the value to the list.
3. For `getIntervals()`:
   - If the list is empty, return an empty result.
   - Sort the list.
   - Initialize `start` with the first element.
   - Iterate through the sorted list. When the current number differs from the previous by more than `1`, close the current interval and start a new one.
   - After the loop, add the final interval.
4. Return the list of intervals.

::tabs-start

```python
class SummaryRanges:

    def __init__(self):
        self.arr = []

    def addNum(self, value: int) -> None:
        self.arr.append(value)

    def getIntervals(self) -> List[List[int]]:
        if not self.arr:
            return []

        self.arr.sort()
        n = len(self.arr)
        start = self.arr[0]
        res = []
        for i in range(1, n):
            if self.arr[i] - self.arr[i - 1] > 1:
                res.append([start, self.arr[i - 1]])
                start = self.arr[i]

        res.append([start, self.arr[n - 1]])
        return res
```

```java
public class SummaryRanges {
    private List<Integer> arr;

    public SummaryRanges() {
        arr = new ArrayList<>();
    }

    public void addNum(int value) {
        arr.add(value);
    }

    public int[][] getIntervals() {
        List<int[]> res = new ArrayList<>();
        if (arr.isEmpty()) return new int[0][];

        Collections.sort(arr);
        int start = arr.get(0);
        for (int i = 1; i < arr.size(); i++) {
            if (arr.get(i) - arr.get(i - 1) > 1) {
                res.add(new int[]{start, arr.get(i - 1)});
                start = arr.get(i);
            }
        }
        res.add(new int[]{start, arr.get(arr.size() - 1)});
        return res.toArray(new int[0][]);
    }
}
```

```typescript
class SummaryRanges {
  private arr: number[];

  constructor() {
    this.arr = [];
  }

  /**
   * @param {number} value
   * @return {void}
   */
  addNum(value: number): void {
    this.arr.push(value);
  }

  /**
   * @return {number[][]}
   */
  getIntervals(): number[][] {
    if (this.arr.length === 0) return [];

    this.arr.sort((a, b) => a - b);
    let start = this.arr[0];
    let res: number[][] = [];

    for (let i = 1; i < this.arr.length; i++) {
      if (this.arr[i] - this.arr[i - 1] > 1) {
        res.push([start, this.arr[i - 1]]);
        start = this.arr[i];
      }
    }
    res.push([start, this.arr[this.arr.length - 1]]);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for each $addNum()$ function call.
  - $O(n \log n)$ time for each $getIntervals()$ function call.
- Space complexity: $O(n)$

## 2. Hash Set + Sorting

### Intuition

The brute force approach stores duplicates, which wastes space and processing time during sorting. By using a hash set instead of a list, we automatically eliminate duplicates. This makes the interval computation cleaner since we only deal with unique values.

### Algorithm

1. Initialize a hash set to store unique numbers.
2. For `addNum(value)`, add the value to the set (duplicates are ignored).
3. For `getIntervals()`:
   - If the set is empty, return an empty result.
   - Convert the set to a sorted list.
   - Initialize `start` with the first element.
   - Iterate through the sorted list. When consecutive elements differ by more than `1`, close the current interval and start a new one.
   - Add the final interval after the loop.
4. Return the list of intervals.

::tabs-start

```python
class SummaryRanges:

    def __init__(self):
        self.arr = set()

    def addNum(self, value: int) -> None:
        self.arr.add(value)

    def getIntervals(self) -> List[List[int]]:
        if not self.arr:
            return []

        lst = sorted(list(self.arr))
        n = len(lst)
        start = lst[0]
        res = []
        for i in range(1, n):
            if lst[i] - lst[i - 1] > 1:
                res.append([start, lst[i - 1]])
                start = lst[i]

        res.append([start, lst[n - 1]])
        return res
```

```java
public class SummaryRanges {
    private Set<Integer> arr;

    public SummaryRanges() {
        arr = new TreeSet<>();
    }

    public void addNum(int value) {
        arr.add(value);
    }

    public int[][] getIntervals() {
        List<int[]> res = new ArrayList<>();
        if (arr.isEmpty()) return new int[0][];

        List<Integer> lst = new ArrayList<>(arr);
        int start = lst.get(0);
        for (int i = 1; i < lst.size(); i++) {
            if (lst.get(i) - lst.get(i - 1) > 1) {
                res.add(new int[]{start, lst.get(i - 1)});
                start = lst.get(i);
            }
        }
        res.add(new int[]{start, lst.get(lst.size() - 1)});
        return res.toArray(new int[0][]);
    }
}
```

```typescript
class SummaryRanges {
  private arr: Set<number>;

  constructor() {
    this.arr = new Set();
  }

  /**
   * @param {number} value
   * @return {number[][]}
   */
  addNum(value: number): void {
    this.arr.add(value);
  }

  /**
   * @return {number[][]}
   */
  getIntervals(): number[][] {
    if (this.arr.size === 0) return [];

    let lst = Array.from(this.arr).sort((a, b) => a - b);
    let start = lst[0];
    let res: number[][] = [];

    for (let i = 1; i < lst.length; i++) {
      if (lst[i] - lst[i - 1] > 1) {
        res.push([start, lst[i - 1]]);
        start = lst[i];
      }
    }
    res.push([start, lst[lst.length - 1]]);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for each $addNum()$ function call.
  - $O(n \log n)$ time for each $getIntervals()$ function call.
- Space complexity: $O(n)$

## 3. Ordered Map

### Intuition

Using an ordered map (like TreeMap or SortedDict), we can maintain elements in sorted order as they are inserted. This eliminates the need to sort during `getIntervals()`. We simply iterate through the keys in order and merge consecutive numbers into intervals on the fly.

### Algorithm

1. Initialize an ordered map (TreeMap/SortedDict).
2. For `addNum(value)`, insert the value into the map.
3. For `getIntervals()`:
   - Initialize an empty result list.
   - Iterate through the keys of the ordered map in sorted order.
   - If the result is non-empty and the current number is exactly one more than the end of the last interval, extend that interval.
   - Otherwise, start a new interval `[n, n]`.
4. Return the list of intervals.

::tabs-start

```python
from sortedcontainers import SortedDict

class SummaryRanges:
    def __init__(self):
        self.treeMap = SortedDict()

    def addNum(self, value: int) -> None:
        self.treeMap[value] = True

    def getIntervals(self) -> List[List[int]]:
        res = []
        for n in self.treeMap:
            if res and res[-1][1] + 1 == n:
                res[-1][1] = n
            else:
                res.append([n, n])
        return res
```

```java
public class SummaryRanges {
    private TreeMap<Integer, Boolean> treeMap;

    public SummaryRanges() {
        treeMap = new TreeMap<>();
    }

    public void addNum(int value) {
        treeMap.put(value, true);
    }

    public int[][] getIntervals() {
        List<int[]> res = new ArrayList<>();
        for (int n : treeMap.keySet()) {
            if (!res.isEmpty() && res.get(res.size() - 1)[1] + 1 == n) {
                res.get(res.size() - 1)[1] = n;
            } else {
                res.add(new int[]{n, n});
            }
        }
        return res.toArray(new int[0][]);
    }
}
```

```typescript
class SummaryRanges {
  private treeMap: Map<number, boolean>;

  constructor() {
    this.treeMap = new Map();
  }

  /**
   * @param {number} value
   * @return {void}
   */
  addNum(value: number): void {
    this.treeMap.set(value, true);
  }

  /**
   * @return {number[][]}
   */
  getIntervals(): number[][] {
    const keys = Array.from(this.treeMap.keys()).sort((a, b) => a - b);
    const res: number[][] = [];
    for (const n of keys) {
      if (res.length > 0 && res[res.length - 1][1] + 1 === n) {
        res[res.length - 1][1] = n;
      } else {
        res.push([n, n]);
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(\log n)$ time for each $addNum()$ function call.
  - $O(n)$ time for each $getIntervals()$ function call.
- Space complexity: $O(n)$

## 4. Ordered Set

### Intuition

An ordered set provides the same benefits as an ordered map but with simpler semantics when we only need to track the presence of numbers. Elements are kept sorted automatically, and duplicates are ignored. The interval construction logic remains the same: iterate in order and merge consecutive numbers.

### Algorithm

1. Initialize an ordered set (TreeSet/SortedSet).
2. For `addNum(value)`, insert the value into the set.
3. For `getIntervals()`:
   - Initialize an empty result list.
   - Iterate through the set in sorted order.
   - If the result is non-empty and the current number equals the last interval's end plus one, extend that interval.
   - Otherwise, create a new interval `[n, n]`.
4. Return the list of intervals.

::tabs-start

```python
from sortedcontainers import SortedSet

class SummaryRanges:
    def __init__(self):
        self.orderedSet = SortedSet()

    def addNum(self, value: int) -> None:
        self.orderedSet.add(value)

    def getIntervals(self) -> List[List[int]]:
        res = []
        for n in self.orderedSet:
            if res and res[-1][1] + 1 == n:
                res[-1][1] = n
            else:
                res.append([n, n])
        return res
```

```java
public class SummaryRanges {
    private TreeSet<Integer> orderedSet;

    public SummaryRanges() {
        orderedSet = new TreeSet<>();
    }

    public void addNum(int value) {
        orderedSet.add(value);
    }

    public int[][] getIntervals() {
        List<int[]> res = new ArrayList<>();
        for (int n : orderedSet) {
            if (!res.isEmpty() && res.get(res.size() - 1)[1] + 1 == n) {
                res.get(res.size() - 1)[1] = n;
            } else {
                res.add(new int[]{n, n});
            }
        }
        return res.toArray(new int[0][]);
    }
}
```

```typescript
class SummaryRanges {
  private orderedSet: Set<number>;

  constructor() {
    this.orderedSet = new Set();
  }

  /**
   * @param {number} value
   * @return {void}
   */
  addNum(value: number): void {
    this.orderedSet.add(value);
  }

  /**
   * @return {number[][]}
   */
  getIntervals(): number[][] {
    const sorted = Array.from(this.orderedSet).sort((a, b) => a - b);
    const res: number[][] = [];
    for (const n of sorted) {
      if (res.length > 0 && res[res.length - 1][1] + 1 === n) {
        res[res.length - 1][1] = n;
      } else {
        res.push([n, n]);
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(\log n)$ time for each $addNum()$ function call.
  - $O(n)$ time for each $getIntervals()$ function call.
- Space complexity: $O(n)$

## Common Pitfalls

### Not Handling Duplicates

When adding numbers to the data stream, duplicates may appear. If using a list-based approach, duplicates cause intervals like `[1, 1]` to appear multiple times or create incorrect interval boundaries. Using a set automatically handles this.

```python
# Wrong: allows duplicates
self.arr.append(value)

# Correct: prevents duplicates
self.arr.add(value)
```

### Off-by-One in Consecutive Check

When merging intervals, two numbers are consecutive if they differ by exactly 1. A common mistake is using `>=` instead of `>` when checking for gaps, which incorrectly merges non-consecutive numbers.

```python
# Wrong: merges [1,2] and [2,3] into one interval incorrectly
if arr[i] - arr[i - 1] >= 1:
    # start new interval

# Correct: only starts new interval when gap > 1
if arr[i] - arr[i - 1] > 1:
    res.append([start, arr[i - 1]])
    start = arr[i]
```

### Forgetting the Final Interval

When iterating through sorted numbers to build intervals, the loop only closes intervals when a gap is found. The last interval is never closed inside the loop and must be added after.

```python
# Wrong: missing final interval
for i in range(1, n):
    if lst[i] - lst[i - 1] > 1:
        res.append([start, lst[i - 1]])
        start = lst[i]
return res  # Missing the last interval!

# Correct: add final interval after loop
res.append([start, lst[n - 1]])
return res
```

### Incorrect Interval Extension Logic

When using ordered structures and extending intervals on the fly, the condition to extend must check if the current number is exactly one more than the interval end, not just greater.

```python
# Wrong: extends interval incorrectly
if res and res[-1][1] < n:
    res[-1][1] = n

# Correct: only extend if consecutive
if res and res[-1][1] + 1 == n:
    res[-1][1] = n
else:
    res.append([n, n])
```

### Empty Input Edge Case

When `getIntervals()` is called before any numbers are added, or when all numbers have been processed, the function should return an empty list. Forgetting this check causes index errors.

```python
# Wrong: crashes on empty input
start = self.arr[0]  # IndexError if empty

# Correct: handle empty case first
if not self.arr:
    return []
start = self.arr[0]
```
