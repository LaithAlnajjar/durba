## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sliding Window Technique** - Understanding how to maintain a fixed-size window while iterating through an array
- **Deque (Double-Ended Queue)** - Efficiently adding/removing elements from both ends in O(1) time
- **Monotonic Queue** - Maintaining elements in sorted order within a queue for range queries
- **Heap/Priority Queue** - Finding maximum/minimum elements efficiently with lazy deletion

## 1. Brute Force

### Intuition

For every possible window of size `k`, we simply look at all `k` elements and pick the maximum.  
We slide the window one step at a time, and each time we scan all elements inside it to find the max.  
This method is very easy to understand but slow, because we repeatedly re-scan many of the same elements.

### Algorithm

1. Create an empty list `output` to store the maximum of each window.
2. For each starting index `i` from `0` to `len(nums) - k`:
   - Set `maxi` to `nums[i]`.
   - Scan all elements from `i` to `i + k - 1` and update `maxi`.
   - Append `maxi` to `output`.
3. Return `output` after checking all windows.

::tabs-start

```python
class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        output = []

        for i in range(len(nums) - k + 1):
            maxi = nums[i]
            for j in range(i, i + k):
                maxi = max(maxi, nums[j])
            output.append(maxi)

        return output
```

```java
public class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        int[] output = new int[n - k + 1];

        for (int i = 0; i <= n - k; i++) {
            int maxi = nums[i];
            for (int j = i; j < i + k; j++) {
                maxi = Math.max(maxi, nums[j]);
            }
            output[i] = maxi;
        }

        return output;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number[]}
   */
  maxSlidingWindow(nums: number[], k: number): number[] {
    let output: number[] = [];

    for (let i = 0; i <= nums.length - k; i++) {
      let maxi = nums[i];
      for (let j = i; j < i + k; j++) {
        maxi = Math.max(maxi, nums[j]);
      }
      output.push(maxi);
    }

    return output;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * k)$
- Space complexity:
  - $O(1)$ extra space.
  - $O(n - k + 1)$ space for the output array.

> Where $n$ is the length of the array and $k$ is the size of the window.

## 2. Segment Tree

### Intuition

The brute-force solution recomputes the maximum for every window by scanning all `k` elements each time, which is slow.  
A **Segment Tree** helps us answer “what is the maximum in this range?” much faster after some preprocessing.

Think of the segment tree as a special structure built on top of the array where:

- Each node stores the **maximum** of a segment (range) of the array.
- The root stores the maximum of the whole array.
- Its children store the maximum of left half and right half, and so on.

Once we build this tree:

- We can query the maximum for any range `[L, R]` (our sliding window) in `O(log n)` time.
- We just slide the window and ask the segment tree for the max in each range.

So the process is:
**build once → query many times efficiently.**

### Algorithm

1. **Build the Segment Tree**
   - Start with an array `tree` big enough to store a full binary tree.
   - Place the original elements in the leaves (second half of `tree`).
   - For each internal node, store the maximum of its two children.
   - After this step, `tree[1]` (the root) holds the maximum of the entire array.

2. **Range Maximum Query (Segment Tree `query(l, r)`):**
   - Shift `l` and `r` to point to the leaves representing those indices.
   - While `l <= r` in the tree:
     - If `l` is a right child, consider `tree[l]` in the answer and move `l` to the next segment.
     - If `r` is a left child, consider `tree[r]` in the answer and move `r` to the previous segment.
     - Move both `l` and `r` up one level by dividing by `2`.
   - Return the maximum found.

3. **Sliding Window using the Segment Tree**
   - For each window starting at index `i` (from `0` to `n - k`):
     - Query the segment tree for the range `[i, i + k - 1]`.
     - Append this maximum to the `output` list.

4. Return the `output` list containing the maximum for each sliding window.

::tabs-start

```python
class SegmentTree:
    def __init__(self, N, A):
        self.n = N
        while (self.n & (self.n - 1)) != 0:
            self.n += 1
        self.build(N, A)

    def build(self, N, A):
        self.tree = [float('-inf')] * (2 * self.n)
        for i in range(N):
            self.tree[self.n + i] = A[i]
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = max(self.tree[i << 1], self.tree[i << 1 | 1])

    def query(self, l, r):
        res = float('-inf')
        l += self.n
        r += self.n + 1
        while l < r:
            if l & 1:
                res = max(res, self.tree[l])
                l += 1
            if r & 1:
                r -= 1
                res = max(res, self.tree[r])
            l >>= 1
            r >>= 1
        return res

class Solution:
    def maxSlidingWindow(self, nums, k):
        n = len(nums)
        segTree = SegmentTree(n, nums)
        output = []
        for i in range(n - k + 1):
            output.append(segTree.query(i, i + k - 1))
        return output
```

```java
class SegmentTree {
    int n;
    int[] tree;

    SegmentTree(int N, int[] A) {
        this.n = N;
        while (Integer.bitCount(n) != 1) {
            n++;
        }
        build(N, A);
    }

    void build(int N, int[] A) {
        tree = new int[2 * n];
        Arrays.fill(tree, Integer.MIN_VALUE);
        for (int i = 0; i < N; i++) {
            tree[n + i] = A[i];
        }
        for (int i = n - 1; i > 0; --i) {
            tree[i] = Math.max(tree[i << 1], tree[i << 1 | 1]);
        }
    }

    int query(int l, int r) {
        int res = Integer.MIN_VALUE;
        for (l += n, r += n + 1; l < r; l >>= 1, r >>= 1) {
            if ((l & 1) == 1) res = Math.max(res, tree[l++]);
            if ((r & 1) == 1) res = Math.max(res, tree[--r]);
        }
        return res;
    }
}

public class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        SegmentTree segTree = new SegmentTree(n, nums);
        int[] output = new int[n - k + 1];
        for (int i = 0; i <= n - k; i++) {
            output[i] = segTree.query(i, i + k - 1);
        }
        return output;
    }
}
```

```typescript
class SegmentTree {
  private n: number;
  private tree: number[];

  /**
   * @constructor
   * @param {number} N
   * @param {number[]} A
   */
  constructor(N: number, A: number[]) {
    this.n = N;
    while ((this.n & (this.n - 1)) !== 0) {
      this.n++;
    }
    this.tree = [];
    this.build(N, A);
  }

  /**
   * @param {number} N
   * @param {number[]} A
   * @return {void}
   */
  build(N: number, A: number[]): void {
    this.tree = new Array(2 * this.n).fill(-Infinity);
    for (let i = 0; i < N; i++) {
      this.tree[this.n + i] = A[i];
    }
    for (let i = this.n - 1; i > 0; i--) {
      this.tree[i] = Math.max(this.tree[i << 1], this.tree[(i << 1) | 1]);
    }
  }

  /**
   * @param {number} l
   * @param {number} r
   * @return {number}
   */
  query(l: number, r: number): number {
    let res = -Infinity;
    l += this.n;
    r += this.n + 1;

    while (l < r) {
      if (l & 1) res = Math.max(res, this.tree[l++]);
      if (r & 1) res = Math.max(res, this.tree[--r]);
      l >>= 1;
      r >>= 1;
    }

    return res;
  }
}

class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number[]}
   */
  maxSlidingWindow(nums: number[], k: number): number[] {
    let n = nums.length;
    let segTree = new SegmentTree(n, nums);
    let output: number[] = [];

    for (let i = 0; i <= n - k; i++) {
      output.push(segTree.query(i, i + k - 1));
    }

    return output;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 3. Heap

### Intuition

We want to quickly get the maximum value inside a sliding window that moves across the array.  
A **max-heap** is perfect for this because it always lets us access the largest element instantly.

As we slide the window:

- We keep inserting new elements into the heap.
- Some old elements will fall out of the left side of the window.
- If the largest element in the heap is no longer inside the window, we remove it.
- The top of the heap always represents the current maximum for the window.

This way, we efficiently maintain the maximum even as the window moves.

### Algorithm

1. Use a max-heap to store pairs of `(value, index)` for all elements we encounter.
2. Expand the window by inserting each new element into the heap.
3. Once the window size becomes `k`:
   - Remove elements from the heap if their `index` is outside the current window.
   - The top of the heap now gives the maximum for the window.
4. Add this maximum to the `result` list.
5. Continue sliding the window until the end of the array and return all collected maximums.

::tabs-start

```python
class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        heap = []
        output = []
        for i in range(len(nums)):
            heapq.heappush(heap, (-nums[i], i))
            if i >= k - 1:
                while heap[0][1] <= i - k:
                    heapq.heappop(heap)
                output.append(-heap[0][0])
        return output
```

```java
public class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> b[0] - a[0]);
        int[] output = new int[nums.length - k + 1];
        int idx = 0;
        for (int i = 0; i < nums.length; i++) {
            heap.offer(new int[]{nums[i], i});
            if (i >= k - 1) {
                while (heap.peek()[1] <= i - k) {
                    heap.poll();
                }
                output[idx++] = heap.peek()[0];
            }
        }
        return output;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number[]}
   */
  maxSlidingWindow(nums: number[], k: number): number[] {
    const heap = new MaxPriorityQueue((x: number[]) => x[0]);
    const output: number[] = [];
    const length = nums.length;

    for (let i = 0; i < length; i++) {
      heap.enqueue([nums[i], i]);

      if (i >= k - 1) {
        while (heap.front()[1] <= i - k) {
          heap.dequeue();
        }
        output.push(heap.front()[0]);
      }
    }

    return output;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 4. Dynamic Programming

### Intuition

Instead of recalculating the maximum for each sliding window, we can preprocess the array so that every window’s maximum can be answered in **O(1)** time.

We divide the array into blocks of size `k`.  
Within each block, we build:

- a **leftMax** array: left-to-right maximums inside each block
- a **rightMax** array: right-to-left maximums inside each block

For any sliding window:

- its left part falls inside some block, so the maximum for that region is in `rightMax[i]`
- its right part falls inside a block, so the maximum is in `leftMax[i + k - 1]`

The true window maximum is the larger of those two.  
This lets us compute each window's maximum instantly.

### Algorithm

1. Split the array conceptually into blocks of size `k`.
2. Build a `leftMax` array:
   - Scan left to right.
   - For each block, restart the maximum at the block boundary.
3. Build a `rightMax` array:
   - Scan right to left.
   - For each block, restart the maximum at the block boundary.
4. For each sliding window of size `k`:
   - The maximum is `max(rightMax[window_start], leftMax[window_end])`.
5. Return all computed maximums.

::tabs-start

```python
class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        n = len(nums)
        leftMax = [0] * n
        rightMax = [0] * n

        leftMax[0] = nums[0]
        rightMax[n - 1] = nums[n - 1]

        for i in range(1, n):
            if i % k == 0:
                leftMax[i] = nums[i]
            else:
                leftMax[i] = max(leftMax[i - 1], nums[i])

            if (n - 1 - i) % k == 0:
                rightMax[n - 1 - i] = nums[n - 1 - i]
            else:
                rightMax[n - 1 - i] = max(rightMax[n - i], nums[n - 1 - i])

        output = [0] * (n - k + 1)

        for i in range(n - k + 1):
            output[i] = max(leftMax[i + k - 1], rightMax[i])

        return output
```

```java
public class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        int[] leftMax = new int[n];
        int[] rightMax = new int[n];

        leftMax[0] = nums[0];
        rightMax[n - 1] = nums[n - 1];

        for (int i = 1; i < n; i++) {
            if (i % k == 0) {
                leftMax[i] = nums[i];
            } else {
                leftMax[i] = Math.max(leftMax[i - 1], nums[i]);
            }

            if ((n - 1 - i) % k == 0) {
                rightMax[n - 1 - i] = nums[n - 1 - i];
            } else {
                rightMax[n - 1 - i] = Math.max(rightMax[n - i], nums[n - 1 - i]);
            }
        }

        int[] output = new int[n - k + 1];

        for (int i = 0; i < n - k + 1; i++) {
            output[i] = Math.max(leftMax[i + k - 1], rightMax[i]);
        }

        return output;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number[]}
   */
  maxSlidingWindow(nums: number[], k: number): number[] {
    const n = nums.length;
    const leftMax: number[] = new Array(n);
    const rightMax: number[] = new Array(n);

    leftMax[0] = nums[0];
    rightMax[n - 1] = nums[n - 1];

    for (let i = 1; i < n; i++) {
      if (i % k === 0) {
        leftMax[i] = nums[i];
      } else {
        leftMax[i] = Math.max(leftMax[i - 1], nums[i]);
      }

      if ((n - 1 - i) % k === 0) {
        rightMax[n - 1 - i] = nums[n - 1 - i];
      } else {
        rightMax[n - 1 - i] = Math.max(rightMax[n - i], nums[n - 1 - i]);
      }
    }

    const output: number[] = new Array(n - k + 1);

    for (let i = 0; i < n - k + 1; i++) {
      output[i] = Math.max(leftMax[i + k - 1], rightMax[i]);
    }

    return output;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 5. Deque

### Intuition

A deque helps us efficiently track the maximum inside the sliding window.  
The key idea is to keep the deque storing **indices** of elements in **decreasing order of their values**.  
This guarantees that:

- The **front** of the deque always holds the index of the current window’s maximum.
- Smaller elements behind a bigger one are useless (they can never become the max later),  
  so we remove them when pushing a new number.
- If the element at the front falls out of the window, we remove it.

By maintaining this structure, each element is added and removed at most once, giving an optimal solution.

### Algorithm

1. Use a deque to store indices of elements in decreasing order of their values.
2. Expand the window by moving the `right` pointer:
   - Before inserting the new index, remove indices whose values are smaller than the new value (they cannot be future maximums).
   - Add the new index to the deque.
3. If the `left` pointer passes the front index, remove it (it's outside the window).
4. Once the window reaches size `k`, the front of the deque represents the maximum — add it to the `output`.
5. Slide the window and repeat.

::tabs-start

```python
class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        output = []
        q = deque()  # index
        l = r = 0

        while r < len(nums):
            while q and nums[q[-1]] < nums[r]:
                q.pop()
            q.append(r)

            if l > q[0]:
                q.popleft()

            if (r + 1) >= k:
                output.append(nums[q[0]])
                l += 1
            r += 1

        return output
```

```java
public class Solution {
    public int[] maxSlidingWindow(int[] nums, int k) {
        int n = nums.length;
        int[] output = new int[n - k + 1];
        Deque<Integer> q = new LinkedList<>();
        int l = 0, r = 0;

        while (r < n) {
            while (!q.isEmpty() && nums[q.getLast()] < nums[r]) {
                q.removeLast();
            }
            q.addLast(r);

            if (l > q.getFirst()) {
                q.removeFirst();
            }

            if ((r + 1) >= k) {
                output[l] = nums[q.getFirst()];
                l++;
            }
            r++;
        }

        return output;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number[]}
   */
  maxSlidingWindow(nums: number[], k: number): number[] {
    const n = nums.length;
    const output: number[] = new Array(n - k + 1);
    const q = new Deque();
    let l = 0,
      r = 0;

    while (r < n) {
      while (q.size() && nums[q.back()] < nums[r]) {
        q.popBack();
      }
      q.pushBack(r);

      if (l > q.front()) {
        q.popFront();
      }

      if (r + 1 >= k) {
        output[l] = nums[q.front()];
        l++;
      }
      r++;
    }

    return output;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Choosing Between Values and Indices in the Deque

The deque can store either indices or values. Indices make it straightforward to detect when an element leaves the window by comparing its position with the left boundary.

A value-only deque is also correct when the original array is available. Keep duplicate values by removing only strictly smaller values from the back. When the window moves, remove one value from the front if it equals the outgoing value `nums[l]`. If duplicates are discarded without storing indices or counts, the deque can remove a value that still has another occurrence inside the window.

### Incorrect Window Boundary Checks

Many solutions fail by using wrong conditions for when to start recording results or when to shrink the window. The first valid window exists when `right >= k - 1` (or equivalently `right + 1 >= k`). Off-by-one errors here cause either missing the first window's maximum or including results before the window is fully formed.

### Not Maintaining Decreasing Order in Deque

The deque must remain monotonic in decreasing order of value. For an index deque, both `<` and `<=` are correct when removing elements from the back. Using `<` retains equal values, while `<=` discards the older equal value because the newer occurrence has the same value and expires later. For a value-only deque without counts, use `<` so duplicate occurrences are retained. Forgetting to remove smaller values is the actual error because the front may no longer represent the current window's maximum.

### Forgetting to Handle the Output Array Size

The number of windows is `n - k + 1`, not `n` or `n - k`. Allocating an output array of the wrong size leads to index out of bounds errors or missing results. This is especially problematic when `k` equals the array length, where there should be exactly one result.

### Incorrect Segment Tree Range Queries

When using segment trees, a frequent mistake is confusing inclusive versus exclusive range boundaries. The query range `[i, i + k - 1]` is inclusive on both ends for a window starting at index `i`. Mixing up these boundaries causes queries to include elements outside the window or miss elements at the boundaries.
