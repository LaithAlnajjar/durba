## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Dynamic Programming (1D)** - The core technique for solving the linear house robber subproblems
- **House Robber I** - This problem extends the original by adding a circular constraint
- **Recursion with Memoization** - Understanding how to cache subproblem results for top-down DP

## 1. Recursion

### Intuition

This is **House Robber II**, where houses are in a **circle**.  
So the **first and last house cannot both be robbed**.

To handle the circular constraint, we split the problem into **two linear cases**:

1. **Rob from house `0` to `n-2`** (exclude last house)
2. **Rob from house `1` to `n-1`** (exclude first house)

The recursive function explores:

- **Skip the current house**
- **Rob the current house** and jump two steps ahead

A flag is used to ensure that **if the first house is robbed, the last house is not allowed**.

Finally, we take the **maximum result from the two cases**.

### Algorithm

1. If there is only one house, return its value.
2. Define a recursive function that:
   - Stops when index goes out of bounds
   - Prevents robbing the last house if the first was robbed
   - Chooses the max of:
     - skipping the current house
     - robbing the current house and moving two steps ahead
3. Run recursion in two scenarios:
   - Start from index `0` (first house considered)
   - Start from index `1` (first house skipped)
4. Return the maximum of both results.

::tabs-start

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        if len(nums) == 1:
            return nums[0]
        def dfs(i, flag):
            if i >= len(nums) or (flag and i == len(nums) - 1):
                return 0

            return max(dfs(i + 1, flag),
                       nums[i] + dfs(i + 2, flag or i == 0))
        return max(dfs(0, True), dfs(1, False))
```

```java
public class Solution {
    public int rob(int[] nums) {
        if (nums.length == 1) return nums[0];
        return Math.max(dfs(0, true, nums), dfs(1, false, nums));
    }

    private int dfs(int i, boolean flag, int[] nums) {
        if (i >= nums.length || (flag && i == nums.length - 1))
            return 0;

        return Math.max(dfs(i + 1, flag, nums),
                        nums[i] + dfs(i + 2, flag || i == 0, nums));
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  rob(nums: number[]): number {
    if (nums.length === 1) return nums[0];

    const dfs = (i: number, flag: boolean): number => {
      if (i >= nums.length || (flag && i === nums.length - 1)) return 0;

      return Math.max(dfs(i + 1, flag), nums[i] + dfs(i + 2, flag || i === 0));
    };

    return Math.max(dfs(0, true), dfs(1, false));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2 ^ n)$
- Space complexity: $O(n)$

## 2. Dynamic Programming (Top-Down)

### Intuition

This is **House Robber II (circular houses)** with **Top-Down DP**.

Because houses form a **circle**, the **first and last houses cannot both be robbed**.  
We handle this by tracking a **flag** that tells us whether the **first house was robbed**.

At each house, we have two choices:

- **Skip the house**
- **Rob the house** (then skip the next one)

Memoization is used so each state `(index, flag)` is solved only once.

### Algorithm

1. If there is only one house, return its value.
2. Use a DP table `memo[index][flag]`:
   - `index` -> current house
   - `flag` -> whether the first house was robbed
3. Define a recursive function:
   - Stop if index is out of bounds
   - Stop if trying to rob the last house while the first was already robbed
4. At each step, compute:
   - Max of skipping the house
   - Robbing the house and jumping two steps
5. Run two cases:
   - Start from house `0` (first house included)
   - Start from house `1` (first house excluded)
6. Return the maximum of both cases.

::tabs-start

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        if len(nums) == 1:
            return nums[0]

        memo = [[-1] * 2 for _ in range(len(nums))]

        def dfs(i, flag):
            if i >= len(nums) or (flag and i == len(nums) - 1):
                return 0
            if memo[i][flag] != -1:
                return memo[i][flag]
            memo[i][flag] = max(dfs(i + 1, flag),
                            nums[i] + dfs(i + 2, flag or (i == 0)))
            return memo[i][flag]

        return max(dfs(0, True), dfs(1, False))
```

```java
public class Solution {
    private int[][] memo;

    public int rob(int[] nums) {
        if (nums.length == 1) return nums[0];

        memo = new int[nums.length][2];
        for (int i = 0; i < nums.length; i++) {
            memo[i][0] = -1;
            memo[i][1] = -1;
        }

        return Math.max(dfs(0, 1, nums), dfs(1, 0, nums));
    }

    private int dfs(int i, int flag, int[] nums) {
        if (i >= nums.length || (flag == 1 && i == nums.length - 1))
            return 0;
        if (memo[i][flag] != -1)
            return memo[i][flag];
        memo[i][flag] = Math.max(dfs(i + 1, flag, nums),
                        nums[i] + dfs(i + 2, flag | (i == 0 ? 1 : 0), nums));
        return memo[i][flag];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  rob(nums: number[]): number {
    if (nums.length === 1) return nums[0];

    const n = nums.length;
    const memo: number[][] = Array.from({ length: n }, () => Array(2).fill(-1));

    const dfs = (i: number, flag: number): number => {
      if (i >= n || (flag && i === n - 1)) return 0;
      if (memo[i][flag] !== -1) return memo[i][flag];

      memo[i][flag] = Math.max(dfs(i + 1, flag), nums[i] + dfs(i + 2, flag | (i === 0 ? 1 : 0)));
      return memo[i][flag];
    };

    return Math.max(dfs(0, 1), dfs(1, 0));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Dynamic Programming (Bottom-Up)

### Intuition

This is **House Robber II (circular houses)** solved using **Bottom-Up Dynamic Programming**.

Because houses are in a **circle**, you **cannot rob both the first and last house**.  
So we split the problem into **two linear cases**:

- Rob houses from **index 1 to n-1** (exclude first house)
- Rob houses from **index 0 to n-2** (exclude last house)

Each case becomes the normal **House Robber I** problem.

### Algorithm

1. If there is only one house, return its value.
2. Solve two cases:
   - Case 1: Rob houses `nums[1:]`
   - Case 2: Rob houses `nums[:-1]`
3. For each case, use bottom-up DP:
   - `dp[i]` = maximum money up to house `i`
   - Transition:

     ```
     dp[i] = max(dp[i-1], nums[i] + dp[i-2])
     ```

4. Return the **maximum** of both cases.

::tabs-start

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        if len(nums) == 1:
            return nums[0]
        return max(self.helper(nums[1:]),
                   self.helper(nums[:-1]))

    def helper(self, nums: List[int]) -> int:
        if not nums:
            return 0
        if len(nums) == 1:
            return nums[0]

        dp = [0] * len(nums)
        dp[0] = nums[0]
        dp[1] = max(nums[0], nums[1])

        for i in range(2, len(nums)):
            dp[i] = max(dp[i - 1], nums[i] + dp[i - 2])

        return dp[-1]
```

```java
public class Solution {
    public int rob(int[] nums) {
        if (nums.length == 1) return nums[0];

        return Math.max(helper(Arrays.copyOfRange(nums, 1, nums.length)),
                        helper(Arrays.copyOfRange(nums, 0, nums.length - 1)));
    }

    private int helper(int[] nums) {
        if (nums.length == 0) return 0;
        if (nums.length == 1) return nums[0];

        int[] dp = new int[nums.length];
        dp[0] = nums[0];
        dp[1] = Math.max(nums[0], nums[1]);

        for (int i = 2; i < nums.length; i++) {
            dp[i] = Math.max(dp[i - 1], nums[i] + dp[i - 2]);
        }

        return dp[nums.length - 1];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  rob(nums: number[]): number {
    if (nums.length === 0) return 0;
    if (nums.length === 1) return nums[0];

    return Math.max(this.helper(nums.slice(1)), this.helper(nums.slice(0, -1)));
  }

  /**
   * @param {number[]} nums
   * @return {number}
   */
  helper(nums: number[]): number {
    if (nums.length === 0) return 0;
    if (nums.length === 1) return nums[0];

    const dp: number[] = new Array(nums.length);
    dp[0] = nums[0];
    dp[1] = Math.max(nums[0], nums[1]);

    for (let i = 2; i < nums.length; i++) {
      dp[i] = Math.max(dp[i - 1], nums[i] + dp[i - 2]);
    }

    return dp[nums.length - 1];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Dynamic Programming (Space Optimized)

### Intuition

This is **House Robber II**, where houses are arranged in a **circle**.  
Because of the circular setup, **you cannot rob both the first and last house**.

To handle this, split the problem into **two linear subproblems**:

1. Rob houses **excluding the first house**.
2. Rob houses **excluding the last house**.

Each subproblem becomes the classic **House Robber I**, which can be solved using **two variables** instead of a full DP array.

### Algorithm

1. If there is only one house, return its value.
2. Compute the maximum money for:
   - Houses `nums[1:]` (skip first)
   - Houses `nums[:-1]` (skip last)
3. For each linear list:
   - Maintain two variables:
     - `rob1` -> best up to house `i-2`
     - `rob2` -> best up to house `i-1`
   - For each house:

     ```
     newRob = max(rob1 + current_house, rob2)
     rob1 = rob2
     rob2 = newRob
     ```

4. Return the maximum of the two cases.

::tabs-start

```python
class Solution:

    def rob(self, nums: List[int]) -> int:
        return max(nums[0], self.helper(nums[1:]),
                            self.helper(nums[:-1]))

    def helper(self, nums):
        rob1, rob2 = 0, 0

        for num in nums:
            newRob = max(rob1 + num, rob2)
            rob1 = rob2
            rob2 = newRob
        return rob2
```

```java
public class Solution {

    public int rob(int[] nums) {
        return Math.max(nums[0],
               Math.max(helper(Arrays.copyOfRange(nums, 1, nums.length)),
               helper(Arrays.copyOfRange(nums, 0, nums.length - 1))));
    }

    private int helper(int[] nums) {
        int rob1 = 0, rob2 = 0;

        for (int num : nums) {
            int newRob = Math.max(rob1 + num, rob2);
            rob1 = rob2;
            rob2 = newRob;
        }
        return rob2;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  rob(nums: number[]): number {
    return Math.max(nums[0], Math.max(this.helper(nums.slice(1)), this.helper(nums.slice(0, -1))));
  }

  /**
   * @param {number[]} nums
   * @return {number}
   */
  helper(nums: number[]): number {
    let rob1 = 0;
    let rob2 = 0;
    for (const num of nums) {
      const newRob = Math.max(rob1 + num, rob2);
      rob1 = rob2;
      rob2 = newRob;
    }
    return rob2;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## Common Pitfalls

### Forgetting the Single House Edge Case

When there is only one house, the circular constraint does not apply since there is no adjacency conflict. If you split the problem into `nums[1:]` and `nums[:-1]` without handling this case, both subarrays become empty when `n=1`, and the function returns 0 instead of `nums[0]`. Always check if the array has only one element and return its value directly.

### Incorrectly Handling the Circular Constraint

The key insight is that the first and last houses cannot both be robbed. A common mistake is to add complex flag logic throughout the recursion when a simpler approach exists: run the standard House Robber algorithm twice, once excluding the first house and once excluding the last house. Taking the maximum of these two results correctly handles the circular dependency without overcomplicating the code.

### Off-by-One Errors in Array Slicing

When splitting the array into `nums[1:]` (exclude first) and `nums[:-1]` (exclude last), be careful with language-specific slicing syntax. In some languages, you need to manually copy subarrays or adjust loop bounds. An off-by-one error here can lead to including both the first and last houses in one subproblem, or excluding more houses than intended, producing incorrect results.
