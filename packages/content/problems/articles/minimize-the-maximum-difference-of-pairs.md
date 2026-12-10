## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting** - Optimal pairs are adjacent elements in sorted order, making sorting essential for the greedy approach
- **Dynamic Programming (Memoization)** - The take/skip decision pattern with overlapping subproblems requires DP for efficient solutions
- **Binary Search** - The optimal solution uses binary search on the answer space to find the minimum valid threshold
- **Greedy Algorithms** - Understanding when greedy choices (pairing adjacent elements) lead to optimal solutions

## 1. Greedy + Dynamic Programming (Top-Down) (May Exceed Time Limit)

### Intuition

To minimize the maximum difference among `p` pairs, we first sort the array. After sorting, optimal pairs are always adjacent elements because non-adjacent pairs would have larger differences. The problem becomes selecting `p` non-overlapping adjacent pairs to minimize the largest difference.

This is a classic DP problem: at each position, we decide whether to pair the current element with the next one (taking them both) or skip the current element. The goal is to minimize the maximum difference among all selected pairs.

### Algorithm

1. Sort the array.
2. Define `dfs(i, pairs)` as the minimum possible maximum difference when considering elements from index `i` onward and needing `pairs` more pairs.
3. Base cases:
   - If `pairs == p`, return `0` (no more pairs needed).
   - If `i >= n - 1`, return infinity (cannot form more pairs).
4. At each position, choose the better option:
   - **Take**: Pair elements at `i` and `i+1`, recursively solve for `i+2` with one fewer pair needed. The result is the `max` of this pair's difference and the recursive result.
   - **Skip**: Move to `i+1` without pairing.
5. Return the `min` of take and skip.

::tabs-start

```python
class Solution:
    def minimizeMax(self, nums: List[int], p: int) -> int:
        n = len(nums)
        nums.sort()
        dp = {}

        def dfs(i, pairs):
            if pairs == p:
                return 0
            if i >= n - 1:
                return float('inf')
            if (i, pairs) in dp:
                return dp[(i, pairs)]

            take = max(nums[i + 1] - nums[i], dfs(i + 2, pairs + 1))
            skip = dfs(i + 1, pairs)
            dp[(i, pairs)] = min(take, skip)
            return dp[(i, pairs)]

        return dfs(0, 0)
```

```java
public class Solution {
    private Map<String, Integer> dp;

    public int minimizeMax(int[] nums, int p) {
        Arrays.sort(nums);
        dp = new HashMap<>();
        return dfs(0, 0, nums, p);
    }

    private int dfs(int i, int pairs, int[] nums, int p) {
        if (pairs == p) return 0;
        if (i >= nums.length - 1) return Integer.MAX_VALUE;

        String key = i + "," + pairs;
        if (dp.containsKey(key)) return dp.get(key);

        int take = Math.max(nums[i + 1] - nums[i], dfs(i + 2, pairs + 1, nums, p));
        int skip = dfs(i + 1, pairs, nums, p);

        int res = Math.min(take, skip);
        dp.put(key, res);
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} p
   * @return {number}
   */
  minimizeMax(nums: number[], p: number): number {
    nums.sort((a, b) => a - b);
    const dp = new Map<string, number>();

    const dfs = (i: number, pairs: number): number => {
      if (pairs === p) return 0;
      if (i >= nums.length - 1) return Infinity;

      let key = `${i},${pairs}`;
      if (dp.has(key)) return dp.get(key)!;

      let take = Math.max(nums[i + 1] - nums[i], dfs(i + 2, pairs + 1));
      let skip = dfs(i + 1, pairs);

      let result = Math.min(take, skip);
      dp.set(key, result);
      return result;
    };

    return dfs(0, 0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * p)$
- Space complexity: $O(n * p)$

> Where $n$ is the size of the input array and $p$ is the number of pairs to select.

## 2. Greedy + Dynamic Programming (Bottom-Up)

### Intuition

The same logic as the top-down approach, but we fill the DP table iteratively from the end of the array backward. At each position and pair count, we compute the minimum maximum difference achievable.

### Algorithm

1. Sort the array.
2. Create a 2D DP table where `dp[i][pairs]` represents the minimum maximum difference starting from index `i` with `pairs` pairs still needed.
3. Initialize `dp[i][0] = 0` for all `i` (no pairs needed means `0` difference).
4. Fill the table from `i = n - 2` down to `0`:
   - For each number of pairs from `1` to `p`:
     - **Take**: `max(nums[i+1] - nums[i], dp[i+2][pairs-1])`
     - **Skip**: `dp[i+1][pairs]`
     - Store the `min` of take and skip.
5. Return `dp[0][p]`.

::tabs-start

```python
class Solution:
    def minimizeMax(self, nums: List[int], p: int) -> int:
        n = len(nums)
        nums.sort()

        dp = [[float('inf')] * (p + 1) for _ in range(n + 1)]
        for i in range(n + 1):
            dp[i][0] = 0

        for i in range(n - 2, -1, -1):
            for pairs in range(1, p + 1):
                take = float('inf')
                if i + 1 < n:
                    take = max(nums[i + 1] - nums[i], dp[i + 2][pairs - 1])

                skip = dp[i + 1][pairs]
                dp[i][pairs] = min(take, skip)

        return dp[0][p]
```

```java
public class Solution {
    public int minimizeMax(int[] nums, int p) {
        int n = nums.length;
        Arrays.sort(nums);

        int[][] dp = new int[n + 1][p + 1];
        for (int i = 0; i <= n; i++) {
            Arrays.fill(dp[i], Integer.MAX_VALUE);
            dp[i][0] = 0;
        }

        for (int i = n - 2; i >= 0; i--) {
            for (int pairs = 1; pairs <= p; pairs++) {
                int take = Integer.MAX_VALUE;
                if (i + 1 < n) {
                    take = Math.max(nums[i + 1] - nums[i], dp[i + 2][pairs - 1]);
                }
                int skip = dp[i + 1][pairs];
                dp[i][pairs] = Math.min(take, skip);
            }
        }

        return dp[0][p];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} p
   * @return {number}
   */
  minimizeMax(nums: number[], p: number): number {
    const n = nums.length;
    nums.sort((a, b) => a - b);

    const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(p + 1).fill(Infinity));
    for (let i = 0; i <= n; i++) {
      dp[i][0] = 0;
    }

    for (let i = n - 2; i >= 0; i--) {
      for (let pairs = 1; pairs <= p; pairs++) {
        let take = Infinity;
        if (i + 1 < n) {
          take = Math.max(nums[i + 1] - nums[i], dp[i + 2][pairs - 1]);
        }
        const skip = dp[i + 1][pairs];
        dp[i][pairs] = Math.min(take, skip);
      }
    }

    return dp[0][p];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * p)$
- Space complexity: $O(n * p)$

> Where $n$ is the size of the input array and $p$ is the number of pairs to select.

## 3. Greedy + Dynamic Programming (Space Optimized)

### Intuition

Since each row of the DP table only depends on the next two rows, we can reduce space by keeping only three 1D arrays instead of the full 2D table. We rotate these arrays as we iterate backward through the array.

### Algorithm

1. Sort the array.
2. Use three arrays `dp`, `dp1`, and `dp2` of size `p + 1`, all initialized to infinity except index `0` which is `0`.
3. Iterate from `i = n - 1` down to `0`:
   - For each `pairs` from `1` to `p`:
     - **Take**: `max(nums[i+1] - nums[i], dp2[pairs-1])` if `i + 1 < n`
     - **Skip**: `dp1[pairs]`
     - `dp[pairs] = min(take, skip)`
   - Rotate: `dp2 = dp1`, `dp1 = dp`, reset `dp`.
4. Return `dp1[p]`.

::tabs-start

```python
class Solution:
    def minimizeMax(self, nums: List[int], p: int) -> int:
        n = len(nums)
        nums.sort()

        dp = [float('inf')] * (p + 1)
        dp1 = [float('inf')] * (p + 1)
        dp2 = [float('inf')] * (p + 1)

        dp[0] = dp1[0] = dp2[0] = 0
        for i in range(n - 1, -1, -1):
            for pairs in range(1, p + 1):
                take = float('inf')
                if i + 1 < n:
                    take = max(nums[i + 1] - nums[i], dp2[pairs - 1])
                skip = dp1[pairs]
                dp[pairs] = min(take, skip)

            dp2 = dp1[:]
            dp1 = dp[:]
            dp = [float('inf')] * (p + 1)
            dp[0] = 0

        return dp1[p]
```

```java
public class Solution {
    public int minimizeMax(int[] nums, int p) {
        int n = nums.length;
        Arrays.sort(nums);

        int[] dp = new int[p + 1];
        int[] dp1 = new int[p + 1];
        int[] dp2 = new int[p + 1];
        Arrays.fill(dp, Integer.MAX_VALUE);
        Arrays.fill(dp1, Integer.MAX_VALUE);
        Arrays.fill(dp2, Integer.MAX_VALUE);
        dp[0] = dp1[0] = dp2[0] = 0;

        for (int i = n - 1; i >= 0; i--) {
            for (int pairs = 1; pairs <= p; pairs++) {
                int take = Integer.MAX_VALUE;
                if (i + 1 < n) {
                    take = Math.max(nums[i + 1] - nums[i], dp2[pairs - 1]);
                }
                int skip = dp1[pairs];
                dp[pairs] = Math.min(take, skip);
            }
            dp2 = dp1.clone();
            dp1 = dp.clone();
            Arrays.fill(dp, Integer.MAX_VALUE);
            dp[0] = 0;
        }

        return dp1[p];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} p
   * @return {number}
   */
  minimizeMax(nums: number[], p: number): number {
    const n = nums.length;
    nums.sort((a, b) => a - b);

    let dp: number[] = new Array(p + 1).fill(Infinity);
    let dp1: number[] = new Array(p + 1).fill(Infinity);
    let dp2: number[] = new Array(p + 1).fill(Infinity);

    dp[0] = dp1[0] = dp2[0] = 0;

    for (let i = n - 1; i >= 0; i--) {
      for (let pairs = 1; pairs <= p; pairs++) {
        let take = Infinity;
        if (i + 1 < n) {
          take = Math.max(nums[i + 1] - nums[i], dp2[pairs - 1]);
        }
        let skip = dp1[pairs];
        dp[pairs] = Math.min(take, skip);
      }
      dp2 = dp1.slice();
      dp1 = dp.slice();
      dp.fill(Infinity);
      dp[0] = 0;
    }

    return dp1[p];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * p)$
- Space complexity: $O(p)$

> Where $n$ is the size of the input array and $p$ is the number of pairs to select.

## 4. Greedy + Binary Search

### Intuition

Instead of DP, we can binary search on the answer. Given a threshold `t`, we greedily check if we can form `p` pairs where each pair has difference at most `t`. After sorting, we scan left to right: whenever two adjacent elements have difference at most `t`, we pair them and skip both. This greedy approach works because pairing earlier elements never blocks better options later.

The answer lies between 0 and `max - min` of the sorted array, so we binary search to find the smallest threshold that allows forming `p` pairs.

### Algorithm

1. Handle edge case: if `p == 0`, return `0`.
2. Sort the array.
3. Binary search on threshold between `0` and `nums[n-1] - nums[0]`:
   - For each threshold `mid`, check if we can greedily form `p` pairs:
     - Scan the sorted array. If `nums[i+1] - nums[i] <= mid`, count a pair and skip to `i+2`. Otherwise move to `i+1`.
     - If count reaches `p`, the threshold is valid.
   - If valid, try a smaller threshold. Otherwise try larger.
4. Return the smallest valid threshold.

::tabs-start

```python
class Solution:
    def minimizeMax(self, nums: List[int], p: int) -> int:
        if p == 0:
            return 0

        def isValid(threshold):
            i, cnt = 0, 0
            while i < len(nums) - 1:
                if abs(nums[i] - nums[i + 1]) <= threshold:
                    cnt += 1
                    i += 2
                else:
                    i += 1
                if cnt == p:
                    return True
            return False

        nums.sort()
        l, r = 0, nums[-1] - nums[0]
        res = nums[-1] - nums[0]

        while l <= r:
            m = l + (r - l) // 2
            if isValid(m):
                res = m
                r = m - 1
            else:
                l = m + 1

        return res
```

```java
public class Solution {
    public int minimizeMax(int[] nums, int p) {
        if (p == 0) return 0;

        Arrays.sort(nums);
        int left = 0, right = nums[nums.length - 1] - nums[0];
        int result = right;

        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (isValid(nums, mid, p)) {
                result = mid;
                right = mid - 1;
            } else {
                left = mid + 1;
            }
        }

        return result;
    }

    private boolean isValid(int[] nums, int threshold, int p) {
        int i = 0, count = 0;
        while (i < nums.length - 1) {
            if (Math.abs(nums[i] - nums[i + 1]) <= threshold) {
                count++;
                i += 2;
            } else {
                i++;
            }
            if (count == p) return true;
        }
        return false;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} p
   * @return {number}
   */
  minimizeMax(nums: number[], p: number): number {
    if (p === 0) return 0;

    nums.sort((a, b) => a - b);
    let l = 0,
      r = nums[nums.length - 1] - nums[0],
      res = r;

    const isValid = (threshold: number): boolean => {
      let i = 0,
        cnt = 0;
      while (i < nums.length - 1) {
        if (Math.abs(nums[i] - nums[i + 1]) <= threshold) {
          cnt++;
          i += 2;
        } else {
          i++;
        }
        if (cnt === p) return true;
      }
      return false;
    };

    while (l <= r) {
      let m = Math.floor(l + (r - l) / 2);
      if (isValid(m)) {
        res = m;
        r = m - 1;
      } else {
        l = m + 1;
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n\log n + n\log m)$
- Space complexity: $O(1)$ or $O(n)$ depending on the sorting algorithm.

> Where $n$ is the size of the input array and $m$ is the maximum value in the array.

## Common Pitfalls

### Forgetting to Sort the Array First

Optimal pairs in this problem are always adjacent elements in the sorted array. If you try to form pairs without sorting, you might pair elements that are far apart in value, leading to suboptimal or incorrect results. Always sort the array before applying either the DP or binary search approach.

### Incorrect Greedy Pairing in Binary Search Validation

When validating a threshold in the binary search approach, you must skip both elements when forming a pair (move to `i + 2`), not just one. A common bug is incrementing by 1 after forming a pair, which would allow the same element to be used in multiple pairs. Remember: if `nums[i]` and `nums[i+1]` form a valid pair, jump to index `i + 2` to ensure non-overlapping pairs.

### Not Handling the Edge Case When p Equals Zero

When `p = 0`, no pairs need to be formed, so the answer is always `0` regardless of the array contents. Some solutions fail to handle this edge case and may return incorrect results or encounter errors when attempting to form zero pairs. Always check for `p == 0` at the start and return `0` immediately.
