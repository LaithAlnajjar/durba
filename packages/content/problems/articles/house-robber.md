## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Dynamic Programming Fundamentals** - Understanding optimal substructure and overlapping subproblems
- **Recursion** - Breaking down problems into smaller subproblems
- **Memoization** - Caching computed results to avoid redundant calculations
- **Array Traversal** - Iterating through elements while maintaining state

## 1. Recursion

### Intuition

At every house, you have **two choices**:

- **Skip** the current house → move to the next house.
- **Rob** the current house → take its money and skip the next house.

The goal is to choose the option that gives the **maximum total money**.
Recursion tries **both choices at each index** and returns the best result.

### Algorithm

1. Start from house `0`.
2. For each index `i`:
   - Option 1: Skip the house → solve for `i + 1`
   - Option 2: Rob the house → `nums[i] + solve(i + 2)`
3. Return the maximum of the two options.
4. If `i` goes out of bounds, return `0`.

::tabs-start

```python
class Solution:
    def rob(self, nums: List[int]) -> int:

        def dfs(i):
            if i >= len(nums):
                return 0
            return max(dfs(i + 1),
                       nums[i] + dfs(i + 2))

        return dfs(0)
```

```java
public class Solution {
    public int rob(int[] nums) {
        return dfs(nums, 0);
    }

    private int dfs(int[] nums, int i) {
        if (i >= nums.length) {
            return 0;
        }
        return Math.max(dfs(nums, i + 1),
                        nums[i] + dfs(nums, i + 2));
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
    const dfs = (i: number): number => {
      if (i >= nums.length) {
        return 0;
      }
      return Math.max(dfs(i + 1), nums[i] + dfs(i + 2));
    };
    return dfs(0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2 ^ n)$
- Space complexity: $O(n)$

## 2. Dynamic Programming (Top-Down)

### Intuition

The recursive solution recomputes the same subproblems many times.
To optimize this, we **store the result for each index** once it’s computed.

At every house `i`, you still have **two choices**:

- Skip the house → go to `i + 1`
- Rob the house → take `nums[i]` and go to `i + 2`

Using **memoization**, each index is solved only once.

### Algorithm

1. Create a memo array where `memo[i]` stores the maximum money from house `i`.
2. Define a recursive function `dfs(i)`:
   - If `i` is out of bounds, return `0`.
   - If `memo[i]` is already computed, return it.
   - Compute:
     - `skip = dfs(i + 1)`
     - `rob = nums[i] + dfs(i + 2)`
   - Store and return `max(skip, rob)` in `memo[i]`.
3. Start recursion from index `0`.

::tabs-start

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        memo = [-1] * len(nums)

        def dfs(i):
            if i >= len(nums):
                return 0
            if memo[i] != -1:
                return memo[i]
            memo[i] = max(dfs(i + 1), nums[i] + dfs(i + 2))
            return memo[i]

        return dfs(0)
```

```java
public class Solution {
    private int[] memo;

    public int rob(int[] nums) {
        memo = new int[nums.length];
        Arrays.fill(memo, -1);
        return dfs(nums, 0);
    }

    private int dfs(int[] nums, int i) {
        if (i >= nums.length) {
            return 0;
        }
        if (memo[i] != -1) {
            return memo[i];
        }
        memo[i] = Math.max(dfs(nums, i + 1),
                         nums[i] + dfs(nums, i + 2));
        return memo[i];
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
    const memo = new Int32Array(nums.length).fill(-1);
    const dfs = (i: number): number => {
      if (i >= nums.length) {
        return 0;
      }
      if (memo[i] !== -1) {
        return memo[i];
      }
      return (memo[i] = Math.max(dfs(i + 1), nums[i] + dfs(i + 2)));
    };
    return dfs(0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Dynamic Programming (Bottom-Up)

### Intuition

Instead of deciding recursively, we **build the answer step by step**.

For each house `i`, the maximum money we can have depends on:

- **Not robbing it** → same money as `i - 1`
- **Robbing it** → money at `i` + best up to `i - 2`

We choose the **better of the two** at every step.

### Algorithm

1. Handle edge cases:
   - No houses → return `0`
   - One house → return its value
2. Create a DP array where `dp[i]` = max money up to house `i`.
3. Initialize:
   - `dp[0] = nums[0]`
   - `dp[1] = max(nums[0], nums[1])`
4. For each house `i` from `2` to `n - 1`:
   - `dp[i] = max(dp[i - 1], nums[i] + dp[i - 2])`
5. Return `dp[n - 1]`.

::tabs-start

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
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

    const dp: number[] = new Array(nums.length).fill(0);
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

We don’t actually need a full DP array.

At any house, we only care about:

- the **best result up to the previous house**
- the **best result up to the house before that**

So instead of storing everything, we just keep **two variables** and update them as we move forward.

For each house:

- Either **skip it** → keep previous best
- Or **rob it** → current money + best from two steps back  
  Pick the maximum.

### Algorithm

1. Initialize two variables:
   - `rob1` → best up to house `i - 2`
   - `rob2` → best up to house `i - 1`
2. For each house value:
   - Compute `newRob = max(rob2, rob1 + currentHouseValue)`
   - Move pointers:
     - `rob1 = rob2`
     - `rob2 = newRob`
3. After processing all houses, `rob2` is the answer.

::tabs-start

```python
class Solution:
    def rob(self, nums: List[int]) -> int:
        rob1, rob2 = 0, 0

        for num in nums:
            temp = max(num + rob1, rob2)
            rob1 = rob2
            rob2 = temp
        return rob2
```

```java
public class Solution {
    public int rob(int[] nums) {
        int rob1 = 0, rob2 = 0;

        for (int num : nums) {
            int temp = Math.max(num + rob1, rob2);
            rob1 = rob2;
            rob2 = temp;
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
    let rob1 = 0;
    let rob2 = 0;

    for (const num of nums) {
      const temp = Math.max(num + rob1, rob2);
      rob1 = rob2;
      rob2 = temp;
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

### Incorrect Base Case Initialization

In the bottom-up DP approach, `dp[1]` should be initialized as `max(nums[0], nums[1])`, not just `nums[1]`. This represents the maximum money obtainable from the first two houses. If you set `dp[1] = nums[1]`, you ignore the possibility that the first house might have more money, leading to suboptimal results.

### Confusing the Recurrence Relation

The recurrence `dp[i] = max(dp[i-1], nums[i] + dp[i-2])` represents choosing between skipping house `i` (keeping the best from `i-1`) or robbing house `i` (adding its value to the best from `i-2`). A common mistake is writing `dp[i] = max(dp[i-1] + nums[i], dp[i-2])`, which incorrectly adds the current house value when skipping it. Remember: robbing requires jumping over the previous house, not adding to it.

### Not Handling Edge Cases for Empty or Single-Element Arrays

When the input array is empty, return 0. When it has only one element, return that element. The bottom-up approach with a DP array requires at least two elements to initialize `dp[0]` and `dp[1]`. Failing to handle these edge cases causes index-out-of-bounds errors or incorrect results. The space-optimized solution with two variables naturally handles the single-element case but still needs an empty array check.
