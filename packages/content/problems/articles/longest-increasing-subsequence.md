## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Dynamic Programming** - Both top-down (memoization) and bottom-up approaches for tracking optimal subsequences
- **Binary Search** - Finding insertion positions in a sorted array to achieve O(n log n) time complexity
- **Recursion** - Breaking down the problem into subproblems of including or excluding each element

## 1. Recursion

### Intuition

To find the longest increasing subsequence, we consider each element and decide whether to include it. We can only include an element if it's larger than the previous one in our subsequence. This gives us two choices at each step: skip the current element or include it (if valid). We explore all possibilities recursively and return the maximum length found.

### Algorithm

1. Define `dfs(i, j)` where `i` is the current index and `j` is the index of the last included element (or `-1` if none).
2. Base case: If `i` reaches the end, return `0`.
3. Option 1: Skip `nums[i]` with `dfs(i + 1, j)`.
4. Option 2: If `j == -1` or `nums[j] < nums[i]`, include it with `1 + dfs(i + 1, i)`.
5. Return the maximum of both options.

::tabs-start

```python
class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:

        def dfs(i, j):
            if i == len(nums):
                return 0

            LIS = dfs(i + 1, j) # not include

            if j == -1 or nums[j] < nums[i]:
                LIS = max(LIS, 1 + dfs(i + 1, i)) # include

            return LIS

        return dfs(0, -1)
```

```java
public class Solution {
    public int lengthOfLIS(int[] nums) {
        return dfs(nums, 0, -1);
    }

    private int dfs(int[] nums, int i, int j) {
        if (i == nums.length) {
            return 0;
        }

        int LIS = dfs(nums, i + 1, j); // not include

        if (j == -1 || nums[j] < nums[i]) {
            LIS = Math.max(LIS, 1 + dfs(nums, i + 1, i)); // include
        }

        return LIS;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  lengthOfLIS(nums: number[]): number {
    return this.dfs(nums, 0, -1);
  }

  /**
   * @param {number[]} nums
   * @param {number} i
   * @param {number} j
   * @return {number}
   */
  dfs(nums: number[], i: number, j: number): number {
    if (i === nums.length) {
      return 0;
    }

    let LIS = this.dfs(nums, i + 1, j); // not include

    if (j === -1 || nums[j] < nums[i]) {
      LIS = Math.max(LIS, 1 + this.dfs(nums, i + 1, i)); // include
    }

    return LIS;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2 ^ n)$
- Space complexity: $O(n)$

## 2. Dynamic Programming (Top-Down) - I

### Intuition

The recursive solution revisits the same `(i, j)` pairs multiple times. We can memoize results using a 2D table indexed by current position and the last included index. Since `j` can range from `-1` to `n-1`, we offset by 1 when indexing the memo table.

### Algorithm

1. Create a memo table of size `n x (n + 1)`.
2. Before computing `dfs(i, j)`, check `memo[i][j + 1]`.
3. If cached, return the stored value.
4. Otherwise, compute using the recursive logic, store in memo, and return.

::tabs-start

```python
class Solution:
    def lengthOfLIS(self, nums):
        n = len(nums)
        memo = [[-1] * (n + 1) for _ in range(n)]

        def dfs(i, j):
            if i == n:
                return 0
            if memo[i][j + 1] != -1:
                return memo[i][j + 1]

            LIS = dfs(i + 1, j)

            if j == -1 or nums[j] < nums[i]:
                LIS = max(LIS, 1 + dfs(i + 1, i))

            memo[i][j + 1] = LIS
            return LIS

        return dfs(0, -1)
```

```java
public class Solution {
    private int[][] memo;

    private int dfs(int i, int j, int[] nums) {
        if (i == nums.length) {
            return 0;
        }
        if (memo[i][j + 1] != -1) {
            return memo[i][j + 1];
        }

        int LIS = dfs(i + 1, j, nums);

        if (j == -1 || nums[j] < nums[i]) {
            LIS = Math.max(LIS, 1 + dfs(i + 1, i, nums));
        }

        memo[i][j + 1] = LIS;
        return LIS;
    }

    public int lengthOfLIS(int[] nums) {
        int n = nums.length;
        memo = new int[n][n + 1];
        for (int[] row : memo) {
            Arrays.fill(row, -1);
        }
        return dfs(0, -1, nums);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  lengthOfLIS(nums: number[]): number {
    const n = nums.length;
    const memo: number[][] = Array.from({ length: n }, () => Array(n + 2).fill(-1));

    return this.dfs(nums, 0, -1, memo);
  }

  /**
   * @param {number[]} nums
   * @param {number} i
   * @param {number} j
   * @param {number[][]} memo
   * @return {number}
   */
  dfs(nums: number[], i: number, j: number, memo: number[][]): number {
    if (i === nums.length) return 0;
    if (memo[i][j + 1] !== -1) return memo[i][j + 1];

    let LIS = this.dfs(nums, i + 1, j, memo);

    if (j === -1 || nums[j] < nums[i]) {
      LIS = Math.max(LIS, 1 + this.dfs(nums, i + 1, i, memo));
    }

    memo[i][j + 1] = LIS;
    return LIS;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n ^ 2)$

## 3. Dynamic Programming (Top-Down) - II

### Intuition

Instead of tracking both current index and last included index, we can define `dfs(i)` as the length of the longest increasing subsequence starting at index `i`. For each starting position, we look at all positions `j > i` where `nums[j] > nums[i]` and take the maximum. This reduces the state to just one dimension.

### Algorithm

1. Create a `memo` array of size `n`.
2. Define `dfs(i)` as the LIS length starting from index `i`.
3. For each `j` from `i + 1` to `n - 1`, if `nums[i] < nums[j]`, consider `1 + dfs(j)`.
4. Cache and return the maximum.
5. The answer is the maximum of `dfs(i)` for all `i`.

::tabs-start

```python
class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        n = len(nums)
        memo = [-1] * n

        def dfs(i):
            if memo[i] != -1:
                return memo[i]

            LIS = 1
            for j in range(i + 1, n):
                if nums[i] < nums[j]:
                    LIS = max(LIS, 1 + dfs(j))

            memo[i] = LIS
            return LIS

        return max(dfs(i) for i in range(n))
```

```java
public class Solution {
    private int[] memo;

    public int lengthOfLIS(int[] nums) {
        int n = nums.length;
        memo = new int[n];
        Arrays.fill(memo, -1);

        int maxLIS = 1;
        for (int i = 0; i < n; i++) {
            maxLIS = Math.max(maxLIS, dfs(nums, i));
        }
        return maxLIS;
    }

    private int dfs(int[] nums, int i) {
        if (memo[i] != -1) {
            return memo[i];
        }

        int LIS = 1;
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[i] < nums[j]) {
                LIS = Math.max(LIS, 1 + dfs(nums, j));
            }
        }

        memo[i] = LIS;
        return LIS;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  lengthOfLIS(nums: number[]): number {
    const n = nums.length;
    const memo: number[] = new Array(n).fill(-1);

    const dfs = (i: number): number => {
      if (memo[i] !== -1) {
        return memo[i];
      }

      let LIS = 1;
      for (let j = i + 1; j < n; j++) {
        if (nums[i] < nums[j]) {
          LIS = Math.max(LIS, 1 + dfs(j));
        }
      }

      memo[i] = LIS;
      return LIS;
    };

    return Math.max(...nums.map((_, i) => dfs(i)));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 4. Dynamic Programming (Bottom-Up) - I

### Intuition

This is the iterative version of the two-dimensional memoization approach. We fill a 2D table `dp[i][j]` from right to left. The value represents the longest increasing subsequence considering elements from index `i` onward, given that the last included element was at index `j` (or no element if `j == -1`).

### Algorithm

1. Create a 2D array `dp` of size `(n + 1) x (n + 1)`.
2. Iterate `i` from `n - 1` down to `0`.
3. For each `j` from `i - 1` down to `-1`:
   - Start with `LIS = dp[i + 1][j + 1]` (skipping `nums[i]`).
   - If `j == -1` or `nums[j] < nums[i]`, also consider `1 + dp[i + 1][i + 1]`.
   - Set `dp[i][j + 1]` to the maximum.
4. Return `dp[0][0]`.

::tabs-start

```python
class Solution:
    def lengthOfLIS(self, nums):
        n = len(nums)
        dp = [[0] * (n + 1) for _ in range(n + 1)]

        for i in range(n - 1, -1, -1):
            for j in range(i - 1, -2, -1):
                LIS = dp[i + 1][j + 1]  # Not including nums[i]

                if j == -1 or nums[j] < nums[i]:
                    LIS = max(LIS, 1 + dp[i + 1][i + 1])  # Including nums[i]

                dp[i][j + 1] = LIS

        return dp[0][0]
```

```java
public class Solution {
    public int lengthOfLIS(int[] nums) {
        int n = nums.length;
        int[][] dp = new int[n + 1][n + 1];

        for (int i = n - 1; i >= 0; i--) {
            for (int j = i - 1; j >= -1; j--) {
                int LIS = dp[i + 1][j + 1]; // Not including nums[i]

                if (j == -1 || nums[j] < nums[i]) {
                    LIS = Math.max(LIS, 1 + dp[i + 1][i + 1]); // Including nums[i]
                }

                dp[i][j + 1] = LIS;
            }
        }

        return dp[0][0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  lengthOfLIS(nums: number[]): number {
    const n = nums.length;
    const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));

    for (let i = n - 1; i >= 0; i--) {
      for (let j = i - 1; j >= -1; j--) {
        let LIS = dp[i + 1][j + 1]; // Not including nums[i]

        if (j === -1 || nums[j] < nums[i]) {
          LIS = Math.max(LIS, 1 + dp[i + 1][i + 1]); // Including nums[i]
        }

        dp[i][j + 1] = LIS;
      }
    }

    return dp[0][0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n ^ 2)$

## 5. Dynamic Programming (Bottom-Up) - II

### Intuition

A simpler 1D approach: let `LIS[i]` be the length of the longest increasing subsequence starting at index `i`. Working from right to left, for each `i`, we check all `j > i`. If `nums[i] < nums[j]`, we can extend the subsequence starting at `j`. We take the maximum extension and add 1 for the current element.

### Algorithm

1. Create an array `LIS` of size `n`, initialized to `1` (each element alone is a subsequence of length 1).
2. Iterate `i` from `n - 1` down to `0`.
3. For each `j` from `i + 1` to `n - 1`:
   - If `nums[i] < nums[j]`, set `LIS[i] = max(LIS[i], 1 + LIS[j])`.
4. Return the maximum value in `LIS`.

::tabs-start

```python
class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        LIS = [1] * len(nums)

        for i in range(len(nums) - 1, -1, -1):
            for j in range(i + 1, len(nums)):
                if nums[i] < nums[j]:
                    LIS[i] = max(LIS[i], 1 + LIS[j])
        return max(LIS)
```

```java
public class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] LIS = new int[nums.length];
        Arrays.fill(LIS, 1);

        for (int i = nums.length - 1; i >= 0; i--) {
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[i] < nums[j]) {
                    LIS[i] = Math.max(LIS[i], 1 + LIS[j]);
                }
            }
        }
        return Arrays.stream(LIS).max().getAsInt();
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  lengthOfLIS(nums: number[]): number {
    const LIS: number[] = new Array(nums.length).fill(1);

    for (let i = nums.length - 1; i >= 0; i--) {
      for (let j = i + 1; j < nums.length; j++) {
        if (nums[i] < nums[j]) {
          LIS[i] = Math.max(LIS[i], 1 + LIS[j]);
        }
      }
    }
    return Math.max(...LIS);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 6. Segment Tree

### Intuition

We can use a segment tree to efficiently query the maximum LIS length among all elements smaller than the current one. First, we compress the values to indices. Then, for each element, we query the segment tree for the maximum LIS among all values less than the current value, add 1, and update the segment tree at the current value's position.

### Algorithm

1. Compress the array values to indices `0` to `n - 1` based on sorted order.
2. Build a segment tree that supports range maximum queries and point updates.
3. For each compressed value `num`:
   - Query the maximum in range `[0, num - 1]`.
   - The current LIS ending here is `query result + 1`.
   - Update the segment tree at position `num` with this value.
4. Return the overall maximum LIS found.

::tabs-start

```python
from bisect import bisect_left
class SegmentTree:
    def __init__(self, N):
        self.n = N
        while (self.n & (self.n - 1)) != 0:
            self.n += 1
        self.tree = [0] * (2 * self.n)

    def update(self, i, val):
        self.tree[self.n + i] = val
        j = (self.n + i) >> 1
        while j >= 1:
            self.tree[j] = max(self.tree[j << 1], self.tree[j << 1 | 1])
            j >>= 1

    def query(self, l, r):
        if l > r:
            return 0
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
    def lengthOfLIS(self, nums: List[int]) -> int:
        def compress(arr):
            sortedArr = sorted(set(arr))
            order = []
            for num in arr:
                order.append(bisect_left(sortedArr, num))
            return order

        nums = compress(nums)
        n = len(nums)
        segTree = SegmentTree(n)

        LIS = 0
        for num in nums:
            curLIS = segTree.query(0, num - 1) + 1
            segTree.update(num, curLIS)
            LIS = max(LIS, curLIS)
        return LIS
```

```java
class SegmentTree {
    int n;
    int[] tree;

    public SegmentTree(int N) {
        n = N;
        while ((n & (n - 1)) != 0) {
            n++;
        }
        tree = new int[2 * n];
    }

    void update(int i, int val) {
        tree[n + i] = val;
        int j = (n + i) >> 1;
        while (j >= 1) {
            tree[j] = Math.max(tree[j << 1], tree[j << 1 | 1]);
            j >>= 1;
        }
    }

    int query(int l, int r) {
        if (l > r) {
            return 0;
        }
        int res = Integer.MIN_VALUE;
        l += n;
        r += n + 1;
        while (l < r) {
            if ((l & 1) != 0) {
                res = Math.max(res, tree[l]);
                l++;
            }
            if ((r & 1) != 0) {
                r--;
                res = Math.max(res, tree[r]);
            }
            l >>= 1;
            r >>= 1;
        }
        return res;
    }
}

public class Solution {
    public int lengthOfLIS(int[] nums) {
        int[] sortedArr = Arrays.stream(nums).distinct().sorted().toArray();
        int[] order = new int[nums.length];
        for (int i = 0; i < nums.length; i++) {
            order[i] = Arrays.binarySearch(sortedArr, nums[i]);
        }
        int n = sortedArr.length;
        SegmentTree segTree = new SegmentTree(n);

        int LIS = 0;
        for (int num : order) {
            int curLIS = segTree.query(0, num - 1) + 1;
            segTree.update(num, curLIS);
            LIS = Math.max(LIS, curLIS);
        }
        return LIS;
    }
}
```

```typescript
class SegmentTree {
  private n: number;
  private tree: number[];

  constructor(N: number, a: number[]) {
    this.n = N;
    while ((this.n & (this.n - 1)) !== 0) {
      this.n++;
    }
    this.tree = new Array(2 * this.n).fill(0);
  }

  /**
   * @param {number} i
   * @param {number} val
   */
  update(i: number, val: number): void {
    this.tree[this.n + i] = val;
    let j = (this.n + i) >> 1;
    while (j >= 1) {
      this.tree[j] = Math.max(this.tree[j << 1], this.tree[(j << 1) | 1]);
      j >>= 1;
    }
  }

  /**
   * @param {number} l
   * @param {number} r
   * @return {number}
   */
  query(l: number, r: number): number {
    if (l > r) {
      return 0;
    }
    let res = -Infinity;
    l += this.n;
    r += this.n + 1;
    while (l < r) {
      if (l & 1) {
        res = Math.max(res, this.tree[l]);
        l++;
      }
      if (r & 1) {
        r--;
        res = Math.max(res, this.tree[r]);
      }
      l >>= 1;
      r >>= 1;
    }
    return res;
  }
}

class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  lengthOfLIS(nums: number[]): number {
    const sortedArr = Array.from(new Set(nums)).sort((a, b) => a - b);
    const map = new Map<number, number>();

    sortedArr.forEach((num, index) => {
      map.set(num, index);
    });

    const order = nums.map((num) => map.get(num)!);
    const n = sortedArr.length;
    const segTree = new SegmentTree(n, order);

    let LIS = 0;
    for (const num of order) {
      const curLIS = segTree.query(0, num - 1) + 1;
      segTree.update(num, curLIS);
      LIS = Math.max(LIS, curLIS);
    }
    return LIS;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 7. Dynamic Programming + Binary Search

### Intuition

We maintain an array `dp` where `dp[i]` is the smallest ending element of all increasing subsequences of length `i + 1`. This array stays sorted. For each new element, if it's larger than the last element in `dp`, it extends the longest subsequence. Otherwise, we use binary search to find the position where it can replace an element, keeping the array optimal for future extensions.

### Algorithm

1. Initialize `dp` with the first element.
2. For each subsequent element `nums[i]`:
   - If `nums[i]` is greater than `dp[-1]`, append it to `dp`.
   - Otherwise, find the leftmost position in `dp` where `dp[pos] >= nums[i]` using binary search, and replace `dp[pos]` with `nums[i]`.
3. The length of `dp` is the answer.

::tabs-start

```python
from bisect import bisect_left
class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        dp = []
        dp.append(nums[0])

        LIS = 1
        for i in range(1, len(nums)):
            if dp[-1] < nums[i]:
                dp.append(nums[i])
                LIS += 1
                continue

            idx = bisect_left(dp, nums[i])
            dp[idx] = nums[i]

        return LIS
```

```java
public class Solution {
    public int lengthOfLIS(int[] nums) {
        List<Integer> dp = new ArrayList<>();
        dp.add(nums[0]);

        int LIS = 1;
        for (int i = 1; i < nums.length; i++) {
            if (dp.get(dp.size() - 1) < nums[i]) {
                dp.add(nums[i]);
                LIS++;
                continue;
            }

            int idx = Collections.binarySearch(dp, nums[i]);
            if (idx < 0) idx = -idx - 1;
            dp.set(idx, nums[i]);
        }

        return LIS;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  lengthOfLIS(nums: number[]): number {
    const dp: number[] = [];
    dp.push(nums[0]);

    let LIS = 1;
    for (let i = 1; i < nums.length; i++) {
      if (dp[dp.length - 1] < nums[i]) {
        dp.push(nums[i]);
        LIS++;
        continue;
      }

      let left = 0,
        right = dp.length - 1;
      while (left < right) {
        const mid = Math.floor((left + right) / 2);
        if (dp[mid] < nums[i]) {
          left = mid + 1;
        } else {
          right = mid;
        }
      }
      dp[left] = nums[i];
    }

    return LIS;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Confusing the Binary Search Array with the Actual LIS

In the binary search approach, the `dp` array at the end does not contain the actual longest increasing subsequence. It contains the smallest tail elements for subsequences of each length. The length of this array is the LIS length, but the elements themselves may not form a valid increasing subsequence from the original array.

### Using Wrong Binary Search Condition

When finding the position to replace in the `dp` array, you need to find the leftmost position where `dp[pos] >= nums[i]`. Using `>` instead of `>=` can lead to duplicate values being treated as increasing, which violates the strictly increasing requirement.

### Returning Wrong Value in Bottom-Up DP

In the O(n^2) DP approach, the answer is the maximum value across all `dp[i]`, not just `dp[n-1]`. The longest increasing subsequence might end at any index, not necessarily the last one. Returning only the last element of the DP array misses cases where the LIS ends earlier in the array.
