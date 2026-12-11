## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Recursion** - Breaking down problems into smaller subproblems with base cases and recursive cases
- **Dynamic Programming** - Recognizing overlapping subproblems and using memoization to avoid redundant computation
- **State Machine DP** - Tracking multiple states (even/odd position) and transitioning between them optimally

## 1. Recursion

### Intuition

An alternating subsequence sum adds elements at even positions and subtracts elements at odd positions. At each index, we have two choices: include the current element in our subsequence or skip it. If we include it, the sign depends on whether we are at an even or odd position in our chosen subsequence.

The recursive approach explores both choices at every index and tracks whether the next element we pick would be at an even or odd position.

### Algorithm

1. Define `dfs(i, even)` where `i` is the current index and `even` indicates if the next picked element contributes positively.
2. Base case: if `i == n`, return `0`.
3. If `even` is `true`, we can either:
   - Pick `nums[i]` (adding it) and recurse with `even = false`.
   - Skip and recurse with `even = true`.
4. If `even` is `false`, we can either:
   - Pick `nums[i]` (subtracting it) and recurse with `even = true`.
   - Skip and recurse with `even = false`.
5. Return the maximum of including or skipping.
6. Start with `dfs(0, true)`.

::tabs-start

```python
class Solution:
    def maxAlternatingSum(self, nums: List[int]) -> int:
        def dfs(i, even):
            if i == len(nums):
                return 0
            total = nums[i] if even else -nums[i]
            return max(total + dfs(i + 1, not even), dfs(i + 1, even))

        return dfs(0, True)
```

```java
public class Solution {
    public long maxAlternatingSum(int[] nums) {
        return dfs(nums, 0, true);
    }

    private long dfs(int[] nums, int i, boolean even) {
        if (i == nums.length) {
            return 0;
        }
        long total = even ? nums[i] : -nums[i];
        return Math.max(total + dfs(nums, i + 1, !even), dfs(nums, i + 1, even));
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  maxAlternatingSum(nums: number[]): number {
    const dfs = (i: number, even: boolean): number => {
      if (i === nums.length) {
        return 0;
      }

      const total = even ? nums[i] : -nums[i];
      return Math.max(total + dfs(i + 1, !even), dfs(i + 1, even));
    };

    return dfs(0, true);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2 ^ n)$
- Space complexity: $O(n)$ for recursion stack.

## 2. Dynamic Programming (Top-Down)

### Intuition

The recursive solution has overlapping subproblems. The state `(i, even)` can be reached multiple times through different paths, so we can cache results to avoid redundant computation.

Since there are `n` possible indices and `2` possible parity states, we have `O(n)` unique states. Memoizing these transforms the exponential time complexity into linear.

### Algorithm

1. Create a memoization table `dp[i][even]` initialized to `-1` (unvisited).
2. Define `dfs(i, even)` with the same logic as before.
3. Before computing, check if `dp[i][even]` is cached and return it if so.
4. After computing the result, store it in `dp[i][even]`.
5. Return `dfs(0, 1)` where `1` represents the even state.

::tabs-start

```python
class Solution:
    def maxAlternatingSum(self, nums: List[int]) -> int:
        dp = {}

        def dfs(i, even):
            if i == len(nums):
                return 0
            if (i, even) in dp:
                return dp[(i, even)]

            total = nums[i] if even else -nums[i]
            dp[(i, even)] = max(total + dfs(i + 1, not even), dfs(i + 1, even))
            return dp[(i, even)]

        return dfs(0, True)
```

```java
public class Solution {
    private long dp[][];

    public long maxAlternatingSum(int[] nums) {
        int n = nums.length;
        dp = new long[n][2];
        for (int i = 0; i < n; i++) {
            dp[i][0] = -1;
            dp[i][1] = -1;
        }
        return dfs(nums, 0, 1);
    }

    private long dfs(int[] nums, int i, int even) {
        if (i == nums.length) {
            return 0;
        }
        if (dp[i][even] != -1) {
            return dp[i][even];
        }

        long total = even == 1 ? nums[i] : -nums[i];
        dp[i][even] = Math.max(total + dfs(nums, i + 1, 1 - even), dfs(nums, i + 1, even));
        return dp[i][even];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  maxAlternatingSum(nums: number[]): number {
    const n = nums.length;
    const dp: number[][] = Array.from({ length: n }, () => Array(2).fill(-1));

    const dfs = (i: number, even: number): number => {
      if (i === n) {
        return 0;
      }
      if (dp[i][even] !== -1) {
        return dp[i][even];
      }

      const total = even === 1 ? nums[i] : -nums[i];
      dp[i][even] = Math.max(total + dfs(i + 1, 1 - even), dfs(i + 1, even));
      return dp[i][even];
    };

    return dfs(0, 1);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Dynamic Programming (Bottom-Up)

### Intuition

We can convert the top-down approach to bottom-up by filling the DP table iteratively. For each position, we track two values: the maximum alternating sum if the next element we pick would be at an even position, and the maximum if it would be at an odd position.

Working backwards from the end of the array, we compute these values based on the two choices at each position (pick or skip).

### Algorithm

1. Create a 2D array `dp[n+1][2]` initialized to `0`.
2. Iterate from `i = n-1` down to `0`:
   - `dp[i][1]` (even) = max of picking `nums[i]` plus `dp[i+1][0]`, or skipping with `dp[i+1][1]`.
   - `dp[i][0]` (odd) = max of picking `-nums[i]` plus `dp[i+1][1]`, or skipping with `dp[i+1][0]`.
3. Return `dp[0][1]` since we start expecting an even-positioned pick.

::tabs-start

```python
class Solution:
    def maxAlternatingSum(self, nums: List[int]) -> int:
        n = len(nums)
        dp = [[0] * 2 for _ in range(n + 1)]  # dp[i][0] -> odd, dp[i][1] -> even

        for i in range(n - 1, -1, -1):
            dp[i][1] = max(nums[i] + dp[i + 1][0], dp[i + 1][1])  # even
            dp[i][0] = max(-nums[i] + dp[i + 1][1], dp[i + 1][0])  # odd

        return dp[0][1]
```

```java
public class Solution {
    public long maxAlternatingSum(int[] nums) {
        int n = nums.length;
        long[][] dp = new long[n + 1][2]; // dp[i][0] -> odd, dp[i][1] -> even

        for (int i = n - 1; i >= 0; i--) {
            dp[i][1] = Math.max(nums[i] + dp[i + 1][0], dp[i + 1][1]); // even
            dp[i][0] = Math.max(-nums[i] + dp[i + 1][1], dp[i + 1][0]); // odd
        }

        return dp[0][1];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  maxAlternatingSum(nums: number[]): number {
    const n = nums.length;
    const dp: number[][] = Array.from({ length: n + 1 }, () => [0, 0]); // dp[i][0] -> odd, dp[i][1] -> even

    for (let i = n - 1; i >= 0; i--) {
      dp[i][1] = Math.max(nums[i] + dp[i + 1][0], dp[i + 1][1]); // even
      dp[i][0] = Math.max(-nums[i] + dp[i + 1][1], dp[i + 1][0]); // odd
    }

    return dp[0][1]; // Result starts with even index
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Dynamic Programming (Space Optimized)

### Intuition

Notice that each state only depends on the state at the next index. We do not need the entire DP table; just two variables suffice to track the best even-position sum and odd-position sum for the suffix starting at the current index.

This reduces space from O(n) to O(1) while maintaining the same logic.

### Algorithm

1. Initialize `sumEven = 0` and `sumOdd = 0`.
2. Iterate from `i = n-1` down to `0`:
   - `tmpEven = max(nums[i] + sumOdd, sumEven)` represents the best sum if next pick is even.
   - `tmpOdd = max(-nums[i] + sumEven, sumOdd)` represents the best sum if next pick is odd.
   - Update `sumEven = tmpEven` and `sumOdd = tmpOdd`.
3. Return `sumEven`.

::tabs-start

```python
class Solution:
    def maxAlternatingSum(self, nums: List[int]) -> int:
        sumEven = sumOdd = 0

        for i in range(len(nums) - 1, -1, -1):
            tmpEven = max(sumOdd + nums[i], sumEven)
            tmpOdd = max(sumEven - nums[i], sumOdd)
            sumEven, sumOdd = tmpEven, tmpOdd

        return sumEven
```

```java
public class Solution {
    public long maxAlternatingSum(int[] nums) {
        long sumEven = 0, sumOdd = 0;

        for (int i = nums.length - 1; i >= 0; i--) {
            long tmpEven = Math.max(nums[i] + sumOdd, sumEven);
            long tmpOdd = Math.max(-nums[i] + sumEven, sumOdd);
            sumEven = tmpEven;
            sumOdd = tmpOdd;
        }

        return sumEven;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  maxAlternatingSum(nums: number[]): number {
    let sumEven = 0,
      sumOdd = 0;

    for (let i = nums.length - 1; i >= 0; i--) {
      let tmpEven = Math.max(nums[i] + sumOdd, sumEven);
      let tmpOdd = Math.max(-nums[i] + sumEven, sumOdd);
      sumEven = tmpEven;
      sumOdd = tmpOdd;
    }

    return sumEven;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$ extra space.

## Common Pitfalls

### Confusing Subsequence with Subarray

A subsequence does not require elements to be contiguous, while a subarray does. In this problem, you can skip elements freely. For example, from `[4, 2, 5, 3]`, you can pick `[4, 2, 5]` (indices 0, 1, 2) or `[4, 5]` (indices 0, 2). Treating this as a subarray problem leads to incorrect answers.

### Misunderstanding the Alternating Pattern

The alternating sum starts with addition for the first picked element, then subtracts the second, adds the third, and so on. The pattern is based on the position within the chosen subsequence, not the original array indices. Starting with subtraction or miscounting the parity will produce wrong results.

### Integer Overflow

The sum can exceed 32-bit integer limits when the array is large and contains values up to $10^5$. Use `long` in Java/C++ or ensure your language handles big integers. Failing to account for this causes overflow errors on larger test cases.
