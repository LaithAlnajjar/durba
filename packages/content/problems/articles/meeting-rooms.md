## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting** - Required to process meetings in order and enable efficient overlap detection
- **Intervals** - Understanding how to represent and compare time intervals
- **Overlap Detection** - Knowing how to determine if two intervals share common time

## 1. Brute Force

### Intuition

We want to check whether a person can attend **all meetings without any overlap**.

Two meetings overlap if they share **any common time**.
For two intervals `A` and `B`, this happens when:

- the earlier ending time is **greater** than the later starting time

In a brute force approach, we simply:

- compare **every pair of meetings**
- if **any pair overlaps**, it is impossible to attend all meetings

This approach is very straightforward and easy to understand, making it ideal as a starting solution.

### Algorithm

1. Let `n` be the number of meetings.
2. For each meeting `i` from `0` to `n - 1`:
3. Compare it with every meeting `j` where `j > i`:
4. For meetings `A` and `B`:
   - Check if they overlap using:
     - `min(A.end, B.end) > max(A.start, B.start)`
5. If an overlap is found:
   - return `false` immediately
6. If no overlapping pair is found after checking all pairs:
   - return `true`

::tabs-start

```python
"""
Definition of Interval:
class Interval(object):
    def __init__(self, start, end):
        self.start = start
        self.end = end
"""

class Solution:
    def canAttendMeetings(self, intervals: List[Interval]) -> bool:
        n = len(intervals)
        for i in range(n):
            A = intervals[i]
            for j in range(i + 1, n):
                B = intervals[j]
                if min(A.end, B.end) > max(A.start, B.start):
                    return False
        return True
```

```java
/**
 * Definition of Interval:
 * public class Interval {
 *     public int start, end;
 *     public Interval(int start, int end) {
 *         this.start = start;
 *         this.end = end;
 *     }
 * }
 */

public class Solution {
    public boolean canAttendMeetings(List<Interval> intervals) {
        int n = intervals.size();
        for (int i = 0; i < n; i++) {
            Interval A = intervals.get(i);
            for (int j = i + 1; j < n; j++) {
                Interval B = intervals.get(j);
                if (Math.min(A.end, B.end) > Math.max(A.start, B.start)) {
                    return false;
                }
            }
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {Interval[]} intervals
   * @returns {boolean}
   */
  canAttendMeetings(intervals: Interval[]): boolean {
    const n = intervals.length;
    for (let i = 0; i < n; i++) {
      const A = intervals[i];
      for (let j = i + 1; j < n; j++) {
        const B = intervals[j];
        if (Math.min(A.end, B.end) > Math.max(A.start, B.start)) {
          return false;
        }
      }
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(1)$

## 2. Sorting

### Intuition

We want to determine whether a person can attend **all meetings without any overlaps**.

A key observation is:

- if meetings are sorted by their **start time**, then
- we only need to check **adjacent meetings** for overlap

Why this works:

- if two meetings overlap, they must appear next to each other after sorting by start time
- there is no need to compare every pair

So by sorting once and doing a single pass, we can efficiently detect any conflict.

### Algorithm

1. Sort all meetings by their start time.
2. Iterate through the sorted list starting from the second meeting:
3. For each pair of adjacent meetings:
   - let `i1` be the previous meeting
   - let `i2` be the current meeting
4. If `i1.end > i2.start`:
   - the meetings overlap
   - return `false`
5. If the loop finishes without finding any overlap:
   - return `true`

::tabs-start

```python
"""
Definition of Interval:
class Interval(object):
    def __init__(self, start, end):
        self.start = start
        self.end = end
"""

class Solution:
    def canAttendMeetings(self, intervals: List[Interval]) -> bool:
        intervals.sort(key=lambda i: i.start)

        for i in range(1, len(intervals)):
            i1 = intervals[i - 1]
            i2 = intervals[i]

            if i1.end > i2.start:
                return False
        return True
```

```java
/**
 * Definition of Interval:
 * public class Interval {
 *     public int start, end;
 *     public Interval(int start, int end) {
 *         this.start = start;
 *         this.end = end;
 *     }
 * }
 */

public class Solution {
    public boolean canAttendMeetings(List<Interval> intervals) {
        Collections.sort(intervals, Comparator.comparingInt(i -> i.start));

        for (int i = 1; i < intervals.size(); i++) {
            Interval i1 = intervals.get(i - 1);
            Interval i2 = intervals.get(i);

            if (i1.end > i2.start) {
                return false;
            }
        }

        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {Interval[]} intervals
   * @returns {boolean}
   */
  canAttendMeetings(intervals: Interval[]): boolean {
    intervals.sort((a, b) => a.start - b.start);
    for (let i = 1; i < intervals.length; i++) {
      if (intervals[i].start < intervals[i - 1].end) {
        return false;
      }
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(1)$ or $O(n)$ depending on the sorting algorithm.

## Common Pitfalls

### Using the Wrong Overlap Condition

Meetings overlap when `prev.end > curr.start`, not `prev.end >= curr.start`. If one meeting ends exactly when another starts, they do not overlap and can both be attended.

### Forgetting to Sort Before Comparing Adjacent Meetings

The sorting approach only works when meetings are sorted by start time. Comparing adjacent meetings in an unsorted list will miss overlaps between non-adjacent intervals.
