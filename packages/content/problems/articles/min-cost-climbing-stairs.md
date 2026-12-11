## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Recursion** - Breaking down problems into smaller subproblems and understanding base cases
- **Dynamic Programming** - Recognizing overlapping subproblems and optimal substructure for memoization or tabulation
- **Arrays** - Traversing and modifying array elements by index

## 1. Recursion

### Intuition

From any step, you can climb **1 or 2 steps**.
If you step on index `i`, you must **pay `cost[i]`**, then choose the cheaper path ahead.
So the problem is: **from each step, pick the minimum cost path to the top**.

### Algorithm

1. Define a recursive function `dfs(i)` = minimum cost to reach the top starting from step `i`.
2. If `i` is beyond the last step, cost is `0` (you reached the top).
3. Otherwise:
   - Pay `cost[i]`
   - Choose the minimum of:
     - Jump `1` step → `dfs(i + 1)`
     - Jump `2` steps → `dfs(i + 2)`
4. Since you can start from step `0` or `1`, return:
   - `min(dfs(0), dfs(1))`

::tabs-start

```python
class Solution:
    def minCostClimbingStairs(self, cost: List[int]) -> int:

        def dfs(i):
            if i >= len(cost):
                return 0
            return cost[i] + min(dfs(i + 1), dfs(i + 2))

        return min(dfs(0), dfs(1))
```

```java
public class Solution {
    public int minCostClimbingStairs(int[] cost) {

        return Math.min(dfs(cost, 0), dfs(cost, 1));
    }

    private int dfs(int[] cost, int i) {
        if (i >= cost.length) {
            return 0;
        }
        return cost[i] + Math.min(dfs(cost, i + 1),
                                  dfs(cost, i + 2));
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} cost
   * @return {number}
   */
  minCostClimbingStairs(cost: number[]): number {
    const dfs = (i: number): number => {
      if (i >= cost.length) {
        return 0;
      }
      return cost[i] + Math.min(dfs(i + 1), dfs(i + 2));
    };
    return Math.min(dfs(0), dfs(1));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2 ^ n)$
- Space complexity: $O(n)$

## 2. Dynamic Programming (Top-Down)

### Intuition

The brute force solution recomputes the same subproblems many times.
We can **optimize it by remembering results** once we compute them.

For each step `i`, the minimum cost to reach the top is:

- `cost[i]` + minimum cost from step `i+1` or `i+2`

By storing this result, we avoid repeated work.

### Algorithm

1. Create a `memo` array where `memo[i]` stores the minimum cost to reach the top from step `i`.
2. Define `dfs(i)`:
   - If `i` is beyond the last step, return `0`.
   - If `memo[i]` is already computed, return it.
   - Otherwise:
     - `memo[i] = cost[i] + min(dfs(i+1), dfs(i+2))`
3. Since you can start from step `0` or `1`, return:
   - `min(dfs(0), dfs(1))`

::tabs-start

```python
class Solution:
    def minCostClimbingStairs(self, cost: List[int]) -> int:
        memo = [-1] * len(cost)

        def dfs(i):
            if i >= len(cost):
                return 0
            if memo[i] != -1:
                return memo[i]
            memo[i] = cost[i] + min(dfs(i + 1), dfs(i + 2))
            return memo[i]

        return min(dfs(0), dfs(1))
```

```java
public class Solution {
    int[] memo;

    public int minCostClimbingStairs(int[] cost) {
        memo = new int[cost.length];
        Arrays.fill(memo, -1);
        return Math.min(dfs(cost, 0), dfs(cost, 1));
    }

    private int dfs(int[] cost, int i) {
        if (i >= cost.length) {
            return 0;
        }
        if (memo[i] != -1) {
            return memo[i];
        }
        memo[i] = cost[i] + Math.min(dfs(cost, i + 1),
                                     dfs(cost, i + 2));
        return memo[i];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} cost
   * @return {number}
   */
  minCostClimbingStairs(cost: number[]): number {
    const memo = new Int32Array(cost.length).fill(-1);
    const dfs = (i: number): number => {
      if (i >= cost.length) {
        return 0;
      }
      if (memo[i] !== -1) {
        return memo[i];
      }
      memo[i] = cost[i] + Math.min(dfs(i + 1), dfs(i + 2));
      return memo[i];
    };
    return Math.min(dfs(0), dfs(1));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Dynamic Programming (Bottom-Up)

### Intuition

Instead of solving the problem recursively, we build the answer **from the bottom up**.

Let `dp[i]` represent the **minimum cost to reach step `i`**.
To reach step `i`, you can:

- Come from step `i-1`, after spending `dp[i-1]` to get there, then pay `cost[i-1]`
- Come from step `i-2`, after spending `dp[i-2]` to get there, then pay `cost[i-2]`

We choose the cheaper total cost, not just the cheaper single step cost.

### Algorithm

1. Let `n` be the number of steps.
2. Create a DP array `dp` of size `n+1`.
3. Initialize:
   - `dp[0] = 0`, `dp[1] = 0` (you can start at step `0` or `1` for free).
4. For each step `i` from `2` to `n`:
   - `dp[i] = min(dp[i-1] + cost[i-1], dp[i-2] + cost[i-2])`
5. Return `dp[n]` as the minimum cost to reach the top.

::tabs-start

```python
class Solution:
    def minCostClimbingStairs(self, cost: List[int]) -> int:
        n = len(cost)
        dp = [0] * (n + 1)

        for i in range(2, n + 1):
            dp[i] = min(dp[i - 1] + cost[i - 1],
                        dp[i - 2] + cost[i - 2])

        return dp[n]
```

```java
public class Solution {
    public int minCostClimbingStairs(int[] cost) {
        int n = cost.length;
        int[] dp = new int[n + 1];

        for (int i = 2; i <= n; i++) {
            dp[i] = Math.min(dp[i - 1] + cost[i - 1],
                             dp[i - 2] + cost[i - 2]);
        }

        return dp[n];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} cost
   * @return {number}
   */
  minCostClimbingStairs(cost: number[]): number {
    const n = cost.length;
    const dp: number[] = new Array(n + 1).fill(0);

    for (let i = 2; i <= n; i++) {
      dp[i] = Math.min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2]);
    }

    return dp[n];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Dynamic Programming (Space Optimized)

### Intuition

At each step, you only need the **minimum cost of the next one or two steps**.
So instead of using a full DP array, we can **reuse the input array** and update it in place.

Each `cost[i]` is updated to represent:

> the minimum cost to reach the top starting from step `i`.

By the end, the answer is simply the minimum cost starting from step `0` or `1`.

### Algorithm

1. Start from the **third-last step** and move backwards.
2. For each step `i`:
   - Update `cost[i] = cost[i] + min(cost[i+1], cost[i+2])`
3. After processing all steps:
   - Return `min(cost[0], cost[1])` since you can start from either.

::tabs-start

```python
class Solution:
    def minCostClimbingStairs(self, cost: List[int]) -> int:
        for i in range(len(cost) - 3, -1, -1):
            cost[i] += min(cost[i + 1], cost[i + 2])

        return min(cost[0], cost[1])
```

```java
public class Solution {
    public int minCostClimbingStairs(int[] cost) {
        for (int i = cost.length - 3; i >= 0; i--) {
            cost[i] += Math.min(cost[i + 1], cost[i + 2]);
        }
        return Math.min(cost[0], cost[1]);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} cost
   * @return {number}
   */
  minCostClimbingStairs(cost: number[]): number {
    for (let i = cost.length - 3; i >= 0; i--) {
      cost[i] += Math.min(cost[i + 1], cost[i + 2]);
    }
    return Math.min(cost[0], cost[1]);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## Common Pitfalls

### Misunderstanding the Goal Position

The top of the staircase is at index `n` (one step past the last stair), not at index `n-1`. You need to reach beyond the last step, so your DP array or recursion must account for landing on position `n`, not just visiting the last cost element.

### Forgetting You Can Start from Step 0 or Step 1

The problem allows starting from either step `0` or step `1` without paying any cost initially. A common mistake is assuming you must start from step `0` only, which can lead to suboptimal solutions when starting from step `1` would be cheaper.

### Incorrect Base Cases in DP

When using bottom-up DP, the base cases should be `dp[0] = 0` and `dp[1] = 0` because you can stand on step `0` or step `1` for free before paying to move forward. Setting these incorrectly, such as `dp[0] = cost[0]`, misinterprets when you pay the cost.
