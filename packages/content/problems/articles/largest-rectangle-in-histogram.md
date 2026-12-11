## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Monotonic Stack** - Using a stack to efficiently track elements in increasing/decreasing order
- **Next Smaller Element Pattern** - Finding the nearest smaller element on left and right for each position
- **Divide and Conquer** - Breaking problems into subproblems based on minimum elements (for segment tree approach)
- **Array Traversal** - Iterating through arrays while maintaining state

## 1. Brute Force

### Intuition

For every bar, we try to treat it as the **shortest bar** in the rectangle.  
To find how wide this rectangle can extend, we look **left** and **right** until we hit a bar shorter than the current one.  
The width between these two boundaries gives the largest rectangle where this bar is the limiting height.  
We repeat this for every bar and keep track of the maximum rectangle found.

### Algorithm

1. Let `maxArea` store the largest rectangle found.
2. For each index `i`:
   - Let `height` be the height of the current bar.
   - Expand to the **right** until you find a bar shorter than `height`.
   - Expand to the **left** while bars are not shorter than `height`.
   - Compute the width between the boundaries.
   - Update `maxArea` with `height * width`.
3. Return `maxArea`.

::tabs-start

```python
class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        n = len(heights)
        maxArea = 0

        for i in range(n):
            height = heights[i]

            rightMost = i + 1
            while rightMost < n and heights[rightMost] >= height:
                rightMost += 1

            leftMost = i
            while leftMost >= 0 and heights[leftMost] >= height:
                leftMost -= 1

            rightMost -= 1
            leftMost += 1
            maxArea = max(maxArea, height * (rightMost - leftMost + 1))
        return maxArea
```

```java
public class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int maxArea = 0;

        for (int i = 0; i < n; i++) {
            int height = heights[i];

            int rightMost = i + 1;
            while (rightMost < n && heights[rightMost] >= height) {
                rightMost++;
            }

            int leftMost = i;
            while (leftMost >= 0 && heights[leftMost] >= height) {
                leftMost--;
            }

            rightMost--;
            leftMost++;
            maxArea = Math.max(maxArea, height * (rightMost - leftMost + 1));
        }
        return maxArea;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} heights
   * @return {number}
   */
  largestRectangleArea(heights: number[]): number {
    const n = heights.length;
    let maxArea = 0;

    for (let i = 0; i < n; i++) {
      let height = heights[i];

      let rightMost = i + 1;
      while (rightMost < n && heights[rightMost] >= height) {
        rightMost++;
      }

      let leftMost = i;
      while (leftMost >= 0 && heights[leftMost] >= height) {
        leftMost--;
      }

      rightMost--;
      leftMost++;
      maxArea = Math.max(maxArea, height * (rightMost - leftMost + 1));
    }
    return maxArea;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(1)$

## 2. Divide And Conquer (Segment Tree)

### Intuition

A large rectangle in the histogram must have some bar as its **shortest bar**.  
If we know the index of the **minimum height bar** in any range, then:

- The largest rectangle that **uses that bar as the limiting height** spans the entire range.
- Anything larger must lie **entirely on the left** or **entirely on the right** of that bar.

So we can solve the problem with a **divide and conquer** idea:

1. In a given range `[L, R]`, find the index of the smallest bar.
2. Compute:
   - The area using this bar across the whole range.
   - The best area entirely in `[L, minIndex - 1]`.
   - The best area entirely in `[minIndex + 1, R]`.
3. The answer for `[L, R]` is the maximum of those three.

To find the **index of the minimum height quickly** for any range, we use a **segment tree** built on heights. It supports “min index in range” queries in `O(log n)` time, which makes the whole divide-and-conquer efficient.

### Algorithm

1. Build a **segment tree** over the heights array:
   - Each node stores the index of the minimum height in its segment.
2. Define a recursive function `solve(L, R)`:
   - If `L > R`, return `0`.
   - If `L == R`, return `heights[L]` (only one bar).
   - Use the segment tree to find `minIndex` = index of the smallest bar in `[L, R]`.
   - Compute:
     - `area_with_min = heights[minIndex] * (R - L + 1)`
     - `area_left = solve(L, minIndex - 1)`
     - `area_right = solve(minIndex + 1, R)`
   - Return `max(area_with_min, area_left, area_right)`.
3. The final answer is `solve(0, n - 1)` where `n` is the number of bars.

::tabs-start

```python
class MinIdx_Segtree:
    def __init__(self, N, A):
        self.n = N
        self.INF = int(1e9)
        self.A = A
        while (self.n & (self.n - 1)) != 0:
            self.A.append(self.INF)
            self.n += 1
        self.tree = [0] * (2 * self.n)
        self.build()

    def build(self):
        for i in range(self.n):
            self.tree[self.n + i] = i
        for j in range(self.n - 1, 0, -1):
            a = self.tree[j << 1]
            b = self.tree[(j << 1) + 1]
            if self.A[a] <= self.A[b]:
                self.tree[j] = a
            else:
                self.tree[j] = b

    def update(self, i, val):
        self.A[i] = val
        j = (self.n + i) >> 1
        while j >= 1:
            a = self.tree[j << 1]
            b = self.tree[(j << 1) + 1]
            if self.A[a] <= self.A[b]:
                self.tree[j] = a
            else:
                self.tree[j] = b
            j >>= 1

    def query(self, ql, qh):
        return self._query(1, 0, self.n - 1, ql, qh)

    def _query(self, node, l, h, ql, qh):
        if ql > h or qh < l:
            return self.INF
        if l >= ql and h <= qh:
            return self.tree[node]
        a = self._query(node << 1, l, (l + h) >> 1, ql, qh)
        b = self._query((node << 1) + 1, ((l + h) >> 1) + 1, h, ql, qh)
        if a == self.INF:
            return b
        if b == self.INF:
            return a
        return a if self.A[a] <= self.A[b] else b

class Solution:
    def getMaxArea(self, heights, l, r, st):
        if l > r:
            return 0
        if l == r:
            return heights[l]
        minIdx = st.query(l, r)
        return max(max(self.getMaxArea(heights, l, minIdx - 1, st),
                       self.getMaxArea(heights, minIdx + 1, r, st)),
                   (r - l + 1) * heights[minIdx])

    def largestRectangleArea(self, heights):
        n = len(heights)
        st = MinIdx_Segtree(n, heights)
        return self.getMaxArea(heights, 0, n - 1, st)
```

```java
public class MinIdx_Segtree {
    int n;
    final int INF = (int) 1e9;
    int[] A, tree;

    public MinIdx_Segtree(int N, int[] heights) {
        this.n = N;
        this.A = heights;
        while (Integer.bitCount(n) != 1) {
            A = java.util.Arrays.copyOf(A, n + 1);
            A[n] = INF;
            n++;
        }
        tree = new int[2 * n];
        build();
    }

    public void build() {
        for (int i = 0; i < n; i++) {
            tree[n + i] = i;
        }
        for (int j = n - 1; j >= 1; j--) {
            int a = tree[j << 1];
            int b = tree[(j << 1) + 1];
            if (A[a] <= A[b]) {
                tree[j] = a;
            } else {
                tree[j] = b;
            }
        }
    }

    public void update(int i, int val) {
        A[i] = val;
        for (int j = (n + i) >> 1; j >= 1; j >>= 1) {
            int a = tree[j << 1];
            int b = tree[(j << 1) + 1];
            if (A[a] <= A[b]) {
                tree[j] = a;
            } else {
                tree[j] = b;
            }
        }
    }

    public int query(int ql, int qh) {
        return query(1, 0, n - 1, ql, qh);
    }

    public int query(int node, int l, int h, int ql, int qh) {
        if (ql > h || qh < l) return INF;
        if (l >= ql && h <= qh) return tree[node];
        int a = query(node << 1, l, (l + h) >> 1, ql, qh);
        int b = query((node << 1) + 1, ((l + h) >> 1) + 1, h, ql, qh);
        if (a == INF) return b;
        if (b == INF) return a;
        return A[a] <= A[b] ? a : b;
    }
}

public class Solution {
    public int getMaxArea(int[] heights, int l, int r, MinIdx_Segtree st) {
        if (l > r) return 0;
        if (l == r) return heights[l];

        int minIdx = st.query(l, r);
        return Math.max(Math.max(getMaxArea(heights, l, minIdx - 1, st),
                                getMaxArea(heights, minIdx + 1, r, st)),
                        (r - l + 1) * heights[minIdx]);
    }

    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        MinIdx_Segtree st = new MinIdx_Segtree(n, heights);
        return getMaxArea(heights, 0, n - 1, st);
    }
}
```

```typescript
class MinIdx_Segtree {
  n: number;
  INF: number;
  A: number[];
  tree: number[];

  /**
   * @param {number} N
   * @param {number[]} heights
   */
  constructor(N: number, heights: number[]) {
    this.n = N;
    this.INF = 1e9;
    this.A = heights.slice();
    while ((this.n & (this.n - 1)) !== 0) {
      this.A.push(this.INF);
      this.n++;
    }
    this.tree = new Array(2 * this.n).fill(0);
    this.build();
  }

  build(): void {
    for (let i = 0; i < this.n; i++) {
      this.tree[this.n + i] = i;
    }
    for (let j = this.n - 1; j >= 1; j--) {
      let a = this.tree[j << 1];
      let b = this.tree[(j << 1) + 1];
      this.tree[j] = this.A[a] <= this.A[b] ? a : b;
    }
  }

  /**
   * @param {number} i
   * @param {number} val
   */
  update(i: number, val: number): void {
    this.A[i] = val;
    for (let j = (this.n + i) >> 1; j >= 1; j >>= 1) {
      let a = this.tree[j << 1];
      let b = this.tree[(j << 1) + 1];
      this.tree[j] = this.A[a] <= this.A[b] ? a : b;
    }
  }

  /**
   * @param {number} ql
   * @param {number} qh
   * @return {number}
   */
  query(ql: number, qh: number): number {
    return this._query(1, 0, this.n - 1, ql, qh);
  }

  _query(node: number, l: number, h: number, ql: number, qh: number): number {
    if (ql > h || qh < l) return this.INF;
    if (l >= ql && h <= qh) return this.tree[node];
    let a = this._query(node << 1, l, (l + h) >> 1, ql, qh);
    let b = this._query((node << 1) + 1, ((l + h) >> 1) + 1, h, ql, qh);
    if (a === this.INF) return b;
    if (b === this.INF) return a;
    return this.A[a] <= this.A[b] ? a : b;
  }
}

class Solution {
  /**
   * @param {number[]} heights
   * @return {number}
   */
  largestRectangleArea(heights: number[]): number {
    const n = heights.length;
    const st = new MinIdx_Segtree(n, heights);
    return this.getMaxArea(heights, 0, n - 1, st);
  }

  /**
   * @param {number[]} heights
   * @param {number} l
   * @param {number} r
   * @param {MinIdx_Segtree} st
   * @return {number}
   */
  getMaxArea(heights: number[], l: number, r: number, st: MinIdx_Segtree): number {
    if (l > r) return 0;
    if (l === r) return heights[l];

    const minIdx = st.query(l, r);
    return Math.max(
      this.getMaxArea(heights, l, minIdx - 1, st),
      this.getMaxArea(heights, minIdx + 1, r, st),
      (r - l + 1) * heights[minIdx],
    );
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 3. Stack

### Intuition

For each bar, we want to know how far it can stretch left and right **before bumping into a shorter bar**.  
That distance tells us the widest rectangle where this bar is the limiting height.  
To efficiently find the nearest smaller bar on both sides, we use a **monotonic stack** that keeps indices of bars in increasing height order.  
This lets us compute boundaries in linear time instead of checking outward for every bar.

### Algorithm

1. Use a stack to find, for each index `i`, the nearest smaller bar on the **left**:
   - If the current bar is shorter than the bar on top of the stack, pop until this is no longer true.
   - The top of the stack becomes the left boundary.
   - If the stack is empty, no smaller bar exists, so left boundary is `-1`.
2. Repeat the same process from right to left to find the nearest smaller bar on the **right**:
   - If no smaller bar exists, the right boundary is `n`.
3. For each bar:
   - Expand between the boundaries and compute its max rectangle:
     `height[i] * (right - left - 1)`
4. Return the largest area found.

::tabs-start

```python
class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        n = len(heights)
        stack = []

        leftMost = [-1] * n
        for i in range(n):
            while stack and heights[stack[-1]] >= heights[i]:
                stack.pop()
            if stack:
                leftMost[i] = stack[-1]
            stack.append(i)

        stack = []
        rightMost = [n] * n
        for i in range(n - 1, -1, -1):
            while stack and heights[stack[-1]] >= heights[i]:
                stack.pop()
            if stack:
                rightMost[i] = stack[-1]
            stack.append(i)

        maxArea = 0
        for i in range(n):
            leftMost[i] += 1
            rightMost[i] -= 1
            maxArea = max(maxArea, heights[i] * (rightMost[i] - leftMost[i] + 1))
        return maxArea
```

```java
public class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int[] leftMost = new int[n];
        int[] rightMost = new int[n];
        Stack<Integer> stack = new Stack<>();

        for (int i = 0; i < n; i++) {
            leftMost[i] = -1;
            while (!stack.isEmpty() && heights[stack.peek()] >= heights[i]) {
                stack.pop();
            }
            if (!stack.isEmpty()) {
                leftMost[i] = stack.peek();
            }
            stack.push(i);
        }

        stack.clear();
        for (int i = n - 1; i >= 0; i--) {
            rightMost[i] = n;
            while (!stack.isEmpty() && heights[stack.peek()] >= heights[i]) {
                stack.pop();
            }
            if (!stack.isEmpty()) {
                rightMost[i] = stack.peek();
            }
            stack.push(i);
        }

        int maxArea = 0;
        for (int i = 0; i < n; i++) {
            leftMost[i] += 1;
            rightMost[i] -= 1;
            maxArea = Math.max(maxArea, heights[i] * (rightMost[i] - leftMost[i] + 1));
        }
        return maxArea;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} heights
   * @return {number}
   */
  largestRectangleArea(heights: number[]): number {
    const n = heights.length;
    const leftMost: number[] = Array(n).fill(-1);
    const rightMost: number[] = Array(n).fill(n);
    const stack: number[] = [];

    for (let i = 0; i < n; i++) {
      while (stack.length && heights[stack[stack.length - 1]] >= heights[i]) {
        stack.pop();
      }
      if (stack.length) {
        leftMost[i] = stack[stack.length - 1];
      }
      stack.push(i);
    }

    stack.length = 0;
    for (let i = n - 1; i >= 0; i--) {
      while (stack.length && heights[stack[stack.length - 1]] >= heights[i]) {
        stack.pop();
      }
      if (stack.length) {
        rightMost[i] = stack[stack.length - 1];
      }
      stack.push(i);
    }

    let maxArea = 0;
    for (let i = 0; i < n; i++) {
      leftMost[i] += 1;
      rightMost[i] -= 1;
      maxArea = Math.max(maxArea, heights[i] * (rightMost[i] - leftMost[i] + 1));
    }

    return maxArea;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Stack (One Pass)

### Intuition

We want, for each bar, the widest area where it can act as the **shortest bar**.  
With a single pass and a stack, we can do this on the fly:

- We keep a stack of bars in **increasing height order**, each stored with the earliest index where that height can start.
- When we see a new bar that is **shorter** than the top of the stack, it means the taller bar on top can’t extend further to the right.
  - So we pop it and compute the area it could cover.
- The new shorter bar can start from as far left as the popped bar’s start index, so we reuse that index.
- After the pass, we compute areas for any bars still in the stack, extending them to the end.

Each bar is pushed and popped at most once, giving an efficient, one-pass solution.

### Algorithm

1. Initialize:
   - An empty stack to store pairs `(start_index, height)`.
   - `maxArea = 0`.
2. Traverse the histogram from left to right with index `i` and height `h`:
   - Set `start = i`.
   - While the stack is not empty and the top height is **greater than** `h`:
     - Pop `(index, height)` from the stack.
     - Update `maxArea` with `height * (i - index)`.
     - Set `start = index` (the new bar can start from here).
   - Push `(start, h)` onto the stack.
3. After the loop, process remaining bars in the stack:
   - For each `(index, height)` in the stack:
     - Update `maxArea` with `height * (n - index)`, where `n` is the total number of bars.
4. Return `maxArea`.

::tabs-start

```python
class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        maxArea = 0
        stack = []  # pair: (index, height)

        for i, h in enumerate(heights):
            start = i
            while stack and stack[-1][1] > h:
                index, height = stack.pop()
                maxArea = max(maxArea, height * (i - index))
                start = index
            stack.append((start, h))

        for i, h in stack:
            maxArea = max(maxArea, h * (len(heights) - i))
        return maxArea
```

```java
class Solution {
    public int largestRectangleArea(int[] heights) {
        int maxArea = 0;
        Stack<int[]> stack = new Stack<>(); // pair: (index, height)

        for (int i = 0; i < heights.length; i++) {
            int start = i;
            while (!stack.isEmpty() && stack.peek()[1] > heights[i]) {
                int[] top = stack.pop();
                int index = top[0];
                int height = top[1];
                maxArea = Math.max(maxArea, height * (i - index));
                start = index;
            }
            stack.push(new int[]{start, heights[i]});
        }

        for (int[] pair : stack) {
            int index = pair[0];
            int height = pair[1];
            maxArea = Math.max(maxArea, height * (heights.length - index));
        }
        return maxArea;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} heights
   * @return {number}
   */
  largestRectangleArea(heights: number[]): number {
    let maxArea = 0;
    const stack: number[][] = []; // pair: (index, height)

    for (let i = 0; i < heights.length; i++) {
      let start = i;
      while (stack.length > 0 && stack[stack.length - 1][1] > heights[i]) {
        const [index, height] = stack.pop()!;
        maxArea = Math.max(maxArea, height * (i - index));
        start = index;
      }
      stack.push([start, heights[i]]);
    }

    for (const [index, height] of stack) {
      maxArea = Math.max(maxArea, height * (heights.length - index));
    }
    return maxArea;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 5. Stack (Optimal)

### Intuition

We want, for every bar, to know how wide it can stretch while still being the **shortest bar** in that rectangle.

A monotonic stack helps with this:

- We keep a stack of indices where the bar heights are in **increasing order**.
- As long as the next bar is **taller or equal**, we keep pushing indices.
- When we see a **shorter** bar, it means the bar on top of the stack can’t extend further to the right:
  - We pop it and treat it as the height of a rectangle.
  - Its width goes from the new top of the stack + 1 up to the current index − 1.

To make sure every bar eventually gets popped and processed, we run the loop one extra step with a “virtual” bar of height 0 at the end.  
Each bar is pushed and popped at most once, so this is both optimal and clean.

### Algorithm

1. Initialize:
   - `maxArea = 0`
   - An empty stack to store indices of bars (with heights in increasing order).
2. Loop `i` from `0` to `n` (inclusive):
   - While the stack is not empty **and** either:
     - `i == n` (we're past the last bar, acting like height `0`), or
     - `heights[i]` is **less than or equal** to the height at the top index of the stack:
       - Pop the top index; let its height be `h`.
       - Compute the width:
         - If the stack is empty, width = `i` (it extends from `0` to `i - 1`).
         - Otherwise, width = `i - stack.top() - 1`.
       - Update `maxArea` with `h * width`.
   - Push the current index `i` onto the stack.
3. After the loop, `maxArea` holds the largest rectangle area. Return it.

::tabs-start

```python
class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        n = len(heights)
        maxArea = 0
        stack = []

        for i in range(n + 1):
            while stack and (i == n  or heights[stack[-1]] >= heights[i]):
                height = heights[stack.pop()]
                width = i if not stack else i - stack[-1] - 1
                maxArea = max(maxArea, height * width)
            stack.append(i)
        return maxArea
```

```java
public class Solution {
    public int largestRectangleArea(int[] heights) {
        int n = heights.length;
        int maxArea = 0;
        Stack<Integer> stack = new Stack<>();

        for (int i = 0; i <= n; i++) {
            while (!stack.isEmpty() &&
                 (i == n || heights[stack.peek()] >= heights[i])) {
                int height = heights[stack.pop()];
                int width = stack.isEmpty() ? i : i - stack.peek() - 1;
                maxArea = Math.max(maxArea, height * width);
            }
            stack.push(i);
        }
        return maxArea;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} heights
   * @return {number}
   */
  largestRectangleArea(heights: number[]): number {
    const n = heights.length;
    let maxArea = 0;
    const stack: number[] = [];

    for (let i = 0; i <= n; i++) {
      while (stack.length && (i === n || heights[stack[stack.length - 1]] >= heights[i])) {
        const height = heights[stack.pop()!];
        const width = stack.length === 0 ? i : i - stack[stack.length - 1] - 1;
        maxArea = Math.max(maxArea, height * width);
      }
      stack.push(i);
    }
    return maxArea;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Off-by-One Errors in Width Calculation

When computing the width of a rectangle, it is easy to miscalculate the boundaries. The width should be `right - left - 1` when `left` and `right` are the indices of the nearest smaller bars (exclusive boundaries). Forgetting to subtract 1 or using inclusive boundaries incorrectly leads to wrong area calculations.

### Forgetting to Process Remaining Stack Elements

After iterating through all bars, the stack may still contain indices of bars that never encountered a shorter bar to their right. These bars can extend all the way to the end of the histogram. Failing to pop and process these remaining elements misses potentially valid rectangles.

### Using Strict vs Non-Strict Inequality

When comparing heights to decide whether to pop from the stack, using `>` versus `>=` matters. Using strict greater-than may cause bars of equal height to remain on the stack incorrectly, leading to wrong boundary calculations. The choice depends on how you handle the left boundary for bars with equal heights.

### Incorrect Handling of Empty Stack

When the stack becomes empty while computing the left boundary, it means no shorter bar exists to the left. The width should extend from index `0` to the current position. Using `stack[-1]` or `stack.top()` on an empty stack causes runtime errors or incorrect results if not handled explicitly.

### Not Handling Single-Element Arrays

Edge cases like arrays with a single bar or all bars having the same height require careful handling. The algorithm should correctly return the height of the single bar or the product of height and array length for uniform arrays without special-case bugs.
