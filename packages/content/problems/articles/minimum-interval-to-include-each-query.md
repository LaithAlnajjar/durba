## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting** - Sorting intervals and queries to process them in order
- **Min Heap / Priority Queue** - Efficiently retrieving the smallest interval covering a query
- **Sweep Line Algorithm** - Processing events (interval starts, ends, queries) in sorted order
- **Segment Trees with Lazy Propagation** - Advanced technique for range minimum queries and updates
- **Coordinate Compression** - Mapping large coordinate values to smaller indices

## 1. Brute Force

### Intuition

For each query value `q`, we want to find the **smallest interval length** among all intervals `[l, r]` that **contain** `q` (meaning `l <= q <= r`).
If no interval contains `q`, we return `-1`.

The brute force idea is very direct:

- handle queries one by one
- for a query, scan through every interval
- whenever an interval covers the query, compute its length `r - l + 1`
- keep the minimum length seen

### Algorithm

1. Initialize an empty list `res`.
2. For each query `q` in `queries`:
   - set `cur = -1` to represent "no covering interval found yet"
3. Iterate through every interval `[l, r]`:
   - if `l <= q <= r`, then the interval covers `q`
   - compute its length `len = r - l + 1`
   - update `cur` if:
     - `cur == -1` (first valid interval), or
     - `len < cur` (found a smaller covering interval)
4. Append `cur` to `res` for this query.
5. After all queries are processed, return `res`.

::tabs-start

```python
class Solution:
    def minInterval(self, intervals: List[List[int]], queries: List[int]) -> List[int]:
        n = len(intervals)
        res = []
        for q in queries:
            cur = -1
            for l, r in intervals:
                if l <= q <= r:
                    if cur == -1 or (r - l + 1) < cur:
                        cur = r - l + 1
            res.append(cur)
        return res
```

```java
public class Solution {
    public int[] minInterval(int[][] intervals, int[] queries) {
        int[] res = new int[queries.length];
        int idx = 0;
        for (int q : queries) {
            int cur = -1;
            for (int[] interval : intervals) {
                int l = interval[0], r = interval[1];
                if (l <= q && q <= r) {
                    if (cur == -1 || (r - l + 1) < cur) {
                        cur = r - l + 1;
                    }
                }
            }
            res[idx++] = cur;
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} intervals
   * @param {number[]} queries
   * @return {number[]}
   */
  minInterval(intervals: number[][], queries: number[]): number[] {
    const res: number[] = [];
    for (const q of queries) {
      let cur = -1;
      for (const [l, r] of intervals) {
        if (l <= q && q <= r) {
          if (cur === -1 || r - l + 1 < cur) {
            cur = r - l + 1;
          }
        }
      }
      res.push(cur);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity:
  - $O(1)$ extra space.
  - $O(m)$ space for the output array.

> Where $m$ is the length of the array $queries$ and $n$ is the length of the array $intervals$.

## 2. Sweep Line Algorithm

### Intuition

For each query value `q`, we want the length of the **smallest interval** `[l, r]` that contains `q` (`l <= q <= r`). If none exists, the answer is `-1`.

A sweep line approach processes everything (interval starts, interval ends, and queries) in **sorted order of time**.  
While sweeping from left to right, we maintain a data structure of “currently active intervals” (intervals that have started but have not ended yet).  
For a query time `q`, the answer is simply the **smallest interval length among the active intervals**.

To get that smallest length quickly, we use a **min-heap** ordered by interval size.

Because intervals can end later, we also need a way to remove expired intervals:

- when an interval ends, we mark it as inactive
- when answering a query, we pop inactive intervals from the heap until the top is active

### Algorithm

1. Build a list of events:
   - For each interval `[start, end]`:
     - Add a **start event** at `start` containing its length and index
     - Add an **end event** at `end` containing its index
   - For each query `q`:
     - Add a **query event** at `q` containing the query's original position
2. Sort all events by `(time, type)` so they are processed in time order.
3. Use:
   - a min-heap `sizes` storing `(interval_length, interval_index)` for active intervals
   - an array `inactive` to mark intervals that have ended
   - an output array `ans` initialized with `-1`
4. Sweep through events in sorted order:
   - If it is an interval start:
     - push `(length, idx)` into the heap
   - If it is an interval end:
     - mark that interval index as inactive
   - If it is a query:
     - pop from the heap while the top interval is inactive
     - if heap is not empty, the top length is the smallest covering interval store it in `ans`
     - otherwise leave `-1`
5. Return `ans` in the original query order.

::tabs-start

```python
class Solution:
    def minInterval(self, intervals: List[List[int]], queries: List[int]) -> List[int]:
        events = []
        # Create events for intervals
        for idx, (start, end) in enumerate(intervals):
            events.append((start, 0, end - start + 1, idx))
            events.append((end, 2, end - start + 1, idx))

        # Create events for queries
        for i, q in enumerate(queries):
            events.append((q, 1, i))

        # Sort by time and type (end before query)
        events.sort(key=lambda x: (x[0], x[1]))

        # Min heap storing [size, index]
        sizes = []
        ans = [-1] * len(queries)
        inactive = [False] * len(intervals)

        for time, type, *rest in events:
            if type == 0:  # Interval start
                interval_size, idx = rest
                heapq.heappush(sizes, (interval_size, idx))
            elif type == 2: #Interval end
                idx = rest[1]
                inactive[idx] = True
            else: # Query
                query_idx = rest[0]
                while sizes and inactive[sizes[0][1]]:
                    heapq.heappop(sizes)
                if sizes:
                    ans[query_idx] = sizes[0][0]

        return ans
```

```java
public class Solution {
   public int[] minInterval(int[][] intervals, int[] queries) {
       List<int[]> events = new ArrayList<>();
       for (int i = 0; i < intervals.length; i++) {
           events.add(new int[]{intervals[i][0], 0, intervals[i][1] - intervals[i][0] + 1, i});
           events.add(new int[]{intervals[i][1], 2, intervals[i][1] - intervals[i][0] + 1, i});
       }

       for (int i = 0; i < queries.length; i++) {
           events.add(new int[]{queries[i], 1, i});
       }

       // Sort by time and type (end before query)
       events.sort((a, b) -> a[0] != b[0] ?
                  Integer.compare(a[0], b[0]) :
                  Integer.compare(a[1], b[1]));

       int[] ans = new int[queries.length];
       Arrays.fill(ans, -1);

       // Min heap storing [size, index]
       PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
       boolean[] inactive = new boolean[intervals.length];

       for (int[] event : events) {
           if (event[1] == 0) { // Interval start
               pq.offer(new int[]{event[2], event[3]});
           }
           else if (event[1] == 2) { // Interval end
               inactive[event[3]] = true;
           }
           else { // Query
               while (!pq.isEmpty() && inactive[pq.peek()[1]]) {
                   pq.poll();
               }
               if (!pq.isEmpty()) {
                   ans[event[2]] = pq.peek()[0];
               }
           }
       }

       return ans;
   }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} intervals
   * @param {number[]} queries
   * @return {number[]}
   */
  minInterval(intervals: number[][], queries: number[]): number[] {
    let events: number[][] = [];
    // Create events for intervals
    for (let i = 0; i < intervals.length; i++) {
      const [start, end] = intervals[i];
      events.push([start, 0, end - start + 1, i]);
      events.push([end, 2, end - start + 1, i]);
    }

    // Create events for queries
    queries.forEach((q, i) => {
      events.push([q, 1, i]);
    });
    // Sort by time and type (end before query)
    events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

    const ans: number[] = Array(queries.length).fill(-1);
    // Min heap storing [size, index]
    const pq = new PriorityQueue((a: number[], b: number[]) => a[0] - b[0]);
    const inactive: boolean[] = Array(intervals.length).fill(false);

    for (const [time, type, ...rest] of events) {
      if (type === 0) {
        // Interval start
        pq.push([rest[0], rest[1]]);
      } else if (type === 2) {
        // Interval end
        inactive[rest[1]] = true;
      } else {
        // Query
        while (!pq.isEmpty() && inactive[pq.front()[1]]) {
          pq.pop();
        }
        if (!pq.isEmpty()) {
          ans[rest[0]] = pq.front()[0];
        }
      }
    }

    return ans;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((n + m) \log (n + m))$
- Space complexity: $O(n + m)$

> Where $m$ is the length of the array $queries$ and $n$ is the length of the array $intervals$.

## 3. Min Heap

### Intuition

For each query `q`, we want the **length of the smallest interval** `[l, r]` such that
`l ≤ q ≤ r`. If no interval covers `q`, the answer is `-1`.

A very efficient way to do this is:

- process queries in **sorted order**
- as queries increase, we **add intervals whose start ≤ q**
- among those active intervals, remove any that end before `q`
- the smallest valid interval is always at the **top of a min heap**

The heap is ordered by **interval length**, so the smallest covering interval is easy to find.

### Algorithm

1. Sort `intervals` by their start value.
2. Sort the `queries`, but keep their original order for the final answer.
3. Initialize:
   - a min heap `minHeap` storing `(interval_length, interval_end)`
   - an index `i = 0` to iterate through intervals
   - a map `res` to store answers for each query
4. For each query `q` in sorted order:
   - While there are intervals whose start `≤ q`:
     - push `(r - l + 1, r)` into the heap
     - move `i` forward
   - While the heap is not empty and the top interval ends before `q`:
     - pop it from the heap
   - If the heap is not empty:
     - the top element's length is the answer for `q`
   - Otherwise:
     - the answer for `q` is `-1`
   - Store the result for `q`
5. Return the answers in the original query order.

::tabs-start

```python
class Solution:
    def minInterval(self, intervals: List[List[int]], queries: List[int]) -> List[int]:
        intervals.sort()
        minHeap = []
        res = {}
        i = 0
        for q in sorted(queries):
            while i < len(intervals) and intervals[i][0] <= q:
                l, r = intervals[i]
                heapq.heappush(minHeap, (r - l + 1, r))
                i += 1

            while minHeap and minHeap[0][1] < q:
                heapq.heappop(minHeap)
            res[q] = minHeap[0][0] if minHeap else -1
        return [res[q] for q in queries]
```

```java
public class Solution {
    public int[] minInterval(int[][] intervals, int[] queries) {
        Arrays.sort(intervals, Comparator.comparingInt(a -> a[0]));
        PriorityQueue<int[]> minHeap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        Map<Integer, Integer> res = new HashMap<>();
        int i = 0;
        for (int q : Arrays.stream(queries).sorted().toArray()) {
            while (i < intervals.length && intervals[i][0] <= q) {
                int l = intervals[i][0];
                int r = intervals[i][1];
                minHeap.offer(new int[]{r - l + 1, r});
                i++;
            }

            while (!minHeap.isEmpty() && minHeap.peek()[1] < q) {
                minHeap.poll();
            }
            res.put(q, minHeap.isEmpty() ? -1 : minHeap.peek()[0]);
        }
        int[] result = new int[queries.length];
        for (int j = 0; j < queries.length; j++) {
            result[j] = res.get(queries[j]);
        }
        return result;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} intervals
   * @param {number[]} queries
   * @return {number[]}
   */
  minInterval(intervals: number[][], queries: number[]): number[] {
    intervals.sort((a, b) => a[0] - b[0]);
    const minHeap = new MinPriorityQueue((entry: number[]) => entry[0]);
    const res: { [key: number]: number } = {};
    let i = 0;

    const sortedQueries = [...queries].sort((a, b) => a - b);

    for (const q of sortedQueries) {
      while (i < intervals.length && intervals[i][0] <= q) {
        const [l, r] = intervals[i];
        minHeap.enqueue([r - l + 1, r]);
        i += 1;
      }

      while (!minHeap.isEmpty() && minHeap.front()[1] < q) {
        minHeap.dequeue();
      }

      res[q] = !minHeap.isEmpty() ? minHeap.front()[0] : -1;
    }

    return queries.map((q) => res[q]);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n + m \log m)$
- Space complexity: $O(n + m)$

> Where $m$ is the length of the array $queries$ and $n$ is the length of the array $intervals$.

## 4. Min Segment Tree (Lazy Propagation)

### Intuition

For each query `q`, we need the length of the **smallest interval** `[l, r]` such that `l <= q <= r`.  
If no interval covers `q`, the answer is `-1`.

This solution treats the number line as a set of **discrete important points** (all interval endpoints and all queries).  
Then it uses a **segment tree** that supports:

- **Range update**: “For every point covered by this interval, the best (minimum) interval length might become smaller.”
- **Point query**: “At this query point, what is the minimum interval length that covers it?”

Since many intervals update large ranges, we use **lazy propagation** to apply updates efficiently without touching every point in the range.

Because coordinates can be large, we first do **coordinate compression**:

- map every unique coordinate to a compact index `0..M-1`
- this allows the segment tree to work on a small index range

### Algorithm

1. **Collect all important points**
   - Add every interval start and end
   - Add every query value
2. **Coordinate compress**
   - Sort and deduplicate points
   - Create a map `compress[value] -> index`
3. **Build a min segment tree with lazy propagation**
   - Each node stores the minimum interval length applied to that segment
   - Lazy values store “pending minimum updates” that still need to be pushed down
4. **Apply each interval as a range update**
   - For interval `[l, r]`:
     - convert to compressed indices `[L, R]`
     - compute its length `len = r - l + 1`
     - update the segment tree on range `[L, R]` with `len` using:
       - `tree[node] = min(tree[node], len)`
     - lazy propagation ensures this is efficient
5. **Answer each query with a point query**
   - Convert query `q` to compressed index `idx`
   - Query the segment tree at `idx` to get the minimum covering length
   - If the value is still infinity, return `-1` (no interval covers it)
6. Return answers in the original query order.

::tabs-start

```python
class SegmentTree:
    def __init__(self, N):
        self.n = N
        self.tree = [float('inf')] * (4 * N)
        self.lazy = [float('inf')] * (4 * N)

    def propagate(self, treeidx, lo, hi):
        if self.lazy[treeidx] != float('inf'):
            self.tree[treeidx] = min(self.tree[treeidx], self.lazy[treeidx])
            if lo != hi:
                self.lazy[2 * treeidx + 1] = min(self.lazy[2 * treeidx + 1], self.lazy[treeidx])
                self.lazy[2 * treeidx + 2] = min(self.lazy[2 * treeidx + 2], self.lazy[treeidx])
            self.lazy[treeidx] = float('inf')

    def update(self, treeidx, lo, hi, left, right, val):
        self.propagate(treeidx, lo, hi)
        if lo > right or hi < left:
            return
        if lo >= left and hi <= right:
            self.lazy[treeidx] = min(self.lazy[treeidx], val)
            self.propagate(treeidx, lo, hi)
            return
        mid = (lo + hi) // 2
        self.update(2 * treeidx + 1, lo, mid, left, right, val)
        self.update(2 * treeidx + 2, mid + 1, hi, left, right, val)
        self.tree[treeidx] = min(self.tree[2 * treeidx + 1], self.tree[2 * treeidx + 2])

    def query(self, treeidx, lo, hi, idx):
        self.propagate(treeidx, lo, hi)
        if lo == hi:
            return self.tree[treeidx]
        mid = (lo + hi) // 2
        if idx <= mid:
            return self.query(2 * treeidx + 1, lo, mid, idx)
        else:
            return self.query(2 * treeidx + 2, mid + 1, hi, idx)

    def update_range(self, left, right, val):
        self.update(0, 0, self.n - 1, left, right, val)

    def query_point(self, idx):
        return self.query(0, 0, self.n - 1, idx)

class Solution:
    def minInterval(self, intervals: List[List[int]], queries: List[int]) -> List[int]:
        points = []
        for interval in intervals:
            points.append(interval[0])
            points.append(interval[1])
        for q in queries:
            points.append(q)

        # Compress the coordinates
        points = sorted(set(points))
        compress = {points[i]: i for i in range(len(points))}

        # Lazy Segment Tree
        segTree = SegmentTree(len(points))

        for interval in intervals:
            start = compress[interval[0]]
            end = compress[interval[1]]
            length = interval[1] - interval[0] + 1
            segTree.update_range(start, end, length)

        ans = []
        for q in queries:
            idx = compress[q]

            # query for minSize
            res = segTree.query_point(idx)
            ans.append(res if res != float('inf') else -1)
        return ans
```

```java
class SegmentTree {
    int n;
    int[] tree;
    int[] lazy;

    SegmentTree(int N) {
        this.n = N;
        tree = new int[4 * N];
        lazy = new int[4 * N];
        Arrays.fill(tree, Integer.MAX_VALUE);
        Arrays.fill(lazy, Integer.MAX_VALUE);
    }

    void propagate(int treeidx, int lo, int hi) {
        if (lazy[treeidx] != Integer.MAX_VALUE) {
            tree[treeidx] = Math.min(tree[treeidx], lazy[treeidx]);
            if (lo != hi) {
                lazy[2 * treeidx + 1] = Math.min(lazy[2 * treeidx + 1], lazy[treeidx]);
                lazy[2 * treeidx + 2] = Math.min(lazy[2 * treeidx + 2], lazy[treeidx]);
            }
            lazy[treeidx] = Integer.MAX_VALUE;
        }
    }

    void update(int treeidx, int lo, int hi, int left, int right, int val) {
        propagate(treeidx, lo, hi);
        if (lo > right || hi < left) return;
        if (lo >= left && hi <= right) {
            lazy[treeidx] = Math.min(lazy[treeidx], val);
            propagate(treeidx, lo, hi);
            return;
        }
        int mid = (lo + hi) / 2;
        update(2 * treeidx + 1, lo, mid, left, right, val);
        update(2 * treeidx + 2, mid + 1, hi, left, right, val);
        tree[treeidx] = Math.min(tree[2 * treeidx + 1], tree[2 * treeidx + 2]);
    }

    int query(int treeidx, int lo, int hi, int idx) {
        propagate(treeidx, lo, hi);
        if (lo == hi) return tree[treeidx];
        int mid = (lo + hi) / 2;
        if (idx <= mid) return query(2 * treeidx + 1, lo, mid, idx);
        else return query(2 * treeidx + 2, mid + 1, hi, idx);
    }

    void update(int left, int right, int val) {
        update(0, 0, n - 1, left, right, val);
    }

    int query(int idx) {
        return query(0, 0, n - 1, idx);
    }
}

public class Solution {
    public int[] minInterval(int[][] intervals, int[] queries) {
        List<Integer> points = new ArrayList<>();
        for (int[] interval : intervals) {
            points.add(interval[0]);
            points.add(interval[1]);
        }
        for (int q : queries) {
            points.add(q);
        }
        points = new ArrayList<>(new HashSet<>(points));
        Collections.sort(points);

        // Compress the points to indices
        Map<Integer, Integer> compress = new HashMap<>();
        for (int i = 0; i < points.size(); i++) {
            compress.put(points.get(i), i);
        }

        // Create the segment tree
        SegmentTree segTree = new SegmentTree(points.size());

        // Update the segment tree with intervals
        for (int[] interval : intervals) {
            int start = compress.get(interval[0]);
            int end = compress.get(interval[1]);
            int length = interval[1] - interval[0] + 1;
            segTree.update(start, end, length);
        }

        // Query the segment tree for each query
        int[] ans = new int[queries.length];
        for (int i = 0; i < queries.length; i++) {
            int idx = compress.get(queries[i]);
            int res = segTree.query(idx);
            ans[i] = (res == Integer.MAX_VALUE) ? -1 : res;
        }

        return ans;
    }
}
```

```typescript
class SegmentTree {
  private n: number;
  private tree: number[];
  private lazy: number[];

  constructor(N: number) {
    this.n = N;
    this.tree = new Array(4 * N).fill(Infinity);
    this.lazy = new Array(4 * N).fill(Infinity);
  }

  /**
   * @param {number} treeidx
   * @param {number} lo
   * @param {number} hi
   * @return {void}
   */
  propagate(treeidx: number, lo: number, hi: number): void {
    if (this.lazy[treeidx] !== Infinity) {
      this.tree[treeidx] = Math.min(this.tree[treeidx], this.lazy[treeidx]);
      if (lo !== hi) {
        this.lazy[2 * treeidx + 1] = Math.min(this.lazy[2 * treeidx + 1], this.lazy[treeidx]);
        this.lazy[2 * treeidx + 2] = Math.min(this.lazy[2 * treeidx + 2], this.lazy[treeidx]);
      }
      this.lazy[treeidx] = Infinity;
    }
  }

  /**
   * @param {number} treeidx
   * @param {number} lo
   * @param {number} hi
   * @param {number} left
   * @param {number} right
   * @param {number} val
   * @return {void}
   */
  update(treeidx: number, lo: number, hi: number, left: number, right: number, val: number): void {
    this.propagate(treeidx, lo, hi);
    if (lo > right || hi < left) return;
    if (lo >= left && hi <= right) {
      this.lazy[treeidx] = Math.min(this.lazy[treeidx], val);
      this.propagate(treeidx, lo, hi);
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    this.update(2 * treeidx + 1, lo, mid, left, right, val);
    this.update(2 * treeidx + 2, mid + 1, hi, left, right, val);
    this.tree[treeidx] = Math.min(this.tree[2 * treeidx + 1], this.tree[2 * treeidx + 2]);
  }

  /**
   * @param {number} treeidx
   * @param {number} lo
   * @param {number} hi
   * @param {number} idx
   * @return {number}
   */
  query(treeidx: number, lo: number, hi: number, idx: number): number {
    this.propagate(treeidx, lo, hi);
    if (lo === hi) return this.tree[treeidx];
    const mid = Math.floor((lo + hi) / 2);
    if (idx <= mid) return this.query(2 * treeidx + 1, lo, mid, idx);
    else return this.query(2 * treeidx + 2, mid + 1, hi, idx);
  }

  /**
   * @param {number} left
   * @param {number} right
   * @param {number} val
   * @return {number}
   */
  updateRange(left: number, right: number, val: number): void {
    this.update(0, 0, this.n - 1, left, right, val);
  }

  /**
   * @param {number} idx
   * @return {number}
   */
  queryPoint(idx: number): number {
    return this.query(0, 0, this.n - 1, idx);
  }
}

class Solution {
  /**
   * @param {number[][]} intervals
   * @param {number[]} queries
   * @return {number[]}
   */
  minInterval(intervals: number[][], queries: number[]): number[] {
    const points: number[] = [];
    for (const interval of intervals) {
      points.push(interval[0]);
      points.push(interval[1]);
    }
    for (const q of queries) {
      points.push(q);
    }
    const uniquePoints = [...new Set(points)].sort((a, b) => a - b);
    const compress = new Map<number, number>();
    uniquePoints.forEach((point, idx) => {
      compress.set(point, idx);
    });
    const segTree = new SegmentTree(uniquePoints.length);
    for (const interval of intervals) {
      const start = compress.get(interval[0])!;
      const end = compress.get(interval[1])!;
      const length = interval[1] - interval[0] + 1;
      segTree.updateRange(start, end, length);
    }
    const ans: number[] = [];
    for (const q of queries) {
      const idx = compress.get(q)!;
      const res = segTree.queryPoint(idx);
      ans.push(res === Infinity ? -1 : res);
    }
    return ans;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((n + m)\log k)$
- Space complexity:
  - $O(k)$ extra space.
  - $O(m)$ space for the output array.

> Where $m$ is the length of the array $queries$, $n$ is the length of the array $intervals$ and $k$ is the number of unique points.

## Common Pitfalls

### Losing Original Query Order After Sorting

When sorting queries for efficient processing, the original indices must be preserved. Returning results in sorted query order instead of the original order produces incorrect output. Always pair each query with its original index before sorting.

### Forgetting to Remove Expired Intervals from the Heap

Intervals that have ended (their right endpoint is less than the current query) must be removed from the heap before answering. Failing to pop expired intervals means the heap may return an interval that does not actually contain the query point.

### Incorrect Event Ordering in Sweep Line Approach

When multiple events occur at the same coordinate, processing order matters. Interval end events should typically be processed before query events at the same point to ensure intervals ending exactly at the query point are still considered active.

### Using Wrong Interval Length Calculation

The length of interval `[l, r]` is `r - l + 1`, not `r - l`. This off-by-one error affects which interval is considered smallest and leads to incorrect results when intervals differ by exactly one unit.

### Not Handling Queries Outside All Intervals

When no interval covers a query, the answer must be `-1`. Forgetting to initialize the result array with `-1` or not checking for an empty heap after removing expired intervals causes undefined or incorrect values to be returned.
