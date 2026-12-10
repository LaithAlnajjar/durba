## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Recursion** - Exploring all valid orderings by branching on pickup and delivery choices
- **Dynamic Programming** - Memoizing states to avoid redundant computation of overlapping subproblems
- **Combinatorics** - Understanding permutations and how constraints reduce valid arrangements
- **Modular Arithmetic** - Applying modulo operations to prevent integer overflow in large results

## 1. Recursion

### Intuition

We need to count all valid orderings where each delivery happens after its corresponding pickup. At any point, we can either pick up a new order (if any remain) or deliver an order that has already been picked up. The number of choices at each step depends on how many orders are still available for pickup and how many are picked but not yet delivered.

### Algorithm

1. Use recursion with two state variables: the count of `picked` orders and `delivered` orders.
2. At each step, if we can pick up more orders, branch with `(n - picked)` choices for which order to pick next.
3. If there are orders picked but not delivered, branch with `(picked - delivered)` choices for which order to deliver.
4. Return `1` when all orders are picked and delivered (base case).
5. Multiply the count of choices at each branch and sum all paths.

::tabs-start

```python
class Solution:
    def countOrders(self, n: int) -> int:
        MOD = 1000000007

        def dfs(picked, delivered):
            if picked == n and delivered == n:
                return 1

            res = 0
            if picked < n:
                res = (res + (n - picked) * dfs(picked + 1, delivered)) % MOD
            if delivered < picked:
                res = (res + (picked - delivered) * dfs(picked, delivered + 1)) % MOD

            return res

        return dfs(0, 0)
```

```java
public class Solution {
    private static final int MOD = 1_000_000_007;

    public int countOrders(int n) {
        return dfs(0, 0, n);
    }

    private int dfs(int picked, int delivered, int n) {
        if (picked == n && delivered == n) {
            return 1;
        }

        long res = 0;
        if (picked < n) {
            res = ((res + (n - picked) * 1L * dfs(picked + 1, delivered, n)) % MOD);
        }
        if (delivered < picked) {
            res = ((res + (picked - delivered) * 1L * dfs(picked, delivered + 1, n)) % MOD);
        }

        return (int) res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {number}
   */
  countOrders(n: number): number {
    const MOD = 1_000_000_007;

    const dfs = (picked: number, delivered: number): number => {
      if (picked === n && delivered === n) {
        return 1;
      }

      let res = 0;
      if (picked < n) {
        res = (res + (n - picked) * dfs(picked + 1, delivered)) % MOD;
      }
      if (delivered < picked) {
        res = (res + (picked - delivered) * dfs(picked, delivered + 1)) % MOD;
      }

      return res;
    };

    return dfs(0, 0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2 ^ n)$
- Space complexity: $O(n)$ for recursion stack.

## 2. Dynamic Programming (Top-Down)

### Intuition

The recursive solution recalculates the same states multiple times. For example, the state `(picked=2, delivered=1)` might be reached through different orderings. By caching these results, we avoid redundant computation.

### Algorithm

1. Create a 2D memoization table indexed by `(picked, delivered)`.
2. Before computing a state, check if it exists in the cache and return it if found.
3. Apply the same recursive logic as before: pick an unpicked order or deliver a picked order.
4. Store the computed result in the cache before returning.
5. Start the recursion from `(0, 0)` and return the cached result.

::tabs-start

```python
class Solution:
    def countOrders(self, n: int) -> int:
        MOD = 1000000007
        dp = [[-1] * (n + 1) for _ in range(n + 1)]
        dp[n][n] = 1

        def dfs(picked, delivered):
            if dp[picked][delivered] != -1:
                return dp[picked][delivered]

            res = 0
            if picked < n:
                res = (res + (n - picked) * dfs(picked + 1, delivered)) % MOD
            if delivered < picked:
                res = (res + (picked - delivered) * dfs(picked, delivered + 1)) % MOD

            dp[picked][delivered] = res
            return res

        return dfs(0, 0)
```

```java
public class Solution {
    private static final int MOD = 1_000_000_007;
    private int[][] dp;

    public int countOrders(int n) {
        dp = new int[n + 1][n + 1];
        for (int i = 0; i <= n; i++) {
            for (int j = 0; j <= n; j++) {
                dp[i][j] = -1;
            }
        }
        dp[n][n] = 1;
        return dfs(0, 0, n);
    }

    private int dfs(int picked, int delivered, int n) {
        if (dp[picked][delivered] != -1) {
            return dp[picked][delivered];
        }

        long res = 0;
        if (picked < n) {
            res = ((res + (n - picked) * 1L * dfs(picked + 1, delivered, n)) % MOD);
        }
        if (delivered < picked) {
            res = ((res + (picked - delivered) * 1L * dfs(picked, delivered + 1, n)) % MOD);
        }

        return dp[picked][delivered] = (int)res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {number}
   */
  countOrders(n: number): number {
    const MOD = 1_000_000_007;
    const dp: number[][] = Array.from({ length: n + 1 }, () => Array(n + 1).fill(-1));

    const dfs = (picked: number, delivered: number): number => {
      if (picked === n && delivered === n) {
        return 1;
      }
      if (dp[picked][delivered] !== -1) {
        return dp[picked][delivered];
      }

      let res = 0;
      if (picked < n) {
        res = (res + (n - picked) * dfs(picked + 1, delivered)) % MOD;
      }
      if (delivered < picked) {
        res = (res + (picked - delivered) * dfs(picked, delivered + 1)) % MOD;
      }

      dp[picked][delivered] = res;
      return res;
    };

    return dfs(0, 0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n ^ 2)$

## 3. Dynamic Programming (Bottom-Up)

### Intuition

Instead of recursing from `(0, 0)` and memoizing, we can build the solution iteratively. We start from the base case where no orders are processed and accumulate the number of ways to reach each state by considering all valid transitions.

### Algorithm

1. Create a 2D DP table where `dp[picked][delivered]` represents the number of ways to reach that state.
2. Initialize `dp[0][0] = 1` as the starting point.
3. Iterate through all states in order of increasing `picked` and `delivered` counts.
4. For each state, add its contribution to the next states: picking a new order or delivering a picked order.
5. Return `dp[n][n]` as the final answer.

::tabs-start

```python
class Solution:
    def countOrders(self, n: int) -> int:
        MOD = 1000000007
        dp = [[0] * (n + 1) for _ in range(n + 1)]
        dp[0][0] = 1

        for picked in range(n + 1):
            for delivered in range(n + 1):
                if picked < n:
                    dp[picked + 1][delivered] = (
                        (dp[picked + 1][delivered] +
                        (n - picked) * dp[picked][delivered]) % MOD
                    )

                if delivered < picked:
                    dp[picked][delivered + 1] = (
                        (dp[picked][delivered + 1] +
                        (picked - delivered) * dp[picked][delivered]) % MOD
                    )

        return dp[n][n]
```

```java
public class Solution {
    public int countOrders(int n) {
        final int MOD = 1_000_000_007;
        int[][] dp = new int[n + 1][n + 1];
        dp[0][0] = 1;

        for (int picked = 0; picked <= n; picked++) {
            for (int delivered = 0; delivered <= n; delivered++) {
                if (picked < n) {
                    dp[picked + 1][delivered] = (int) ((dp[picked + 1][delivered] +
                                                (n - picked) * 1L * dp[picked][delivered]) % MOD);
                }
                if (delivered < picked) {
                    dp[picked][delivered + 1] = (int) ((dp[picked][delivered + 1] +
                                                (picked - delivered) * 1L * dp[picked][delivered]) % MOD);
                }
            }
        }

        return dp[n][n];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {number}
   */
  countOrders(n: number): number {
    const MOD = 1_000_000_007;
    const dp: number[][] = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0));
    dp[0][0] = 1;

    for (let picked = 0; picked <= n; picked++) {
      for (let delivered = 0; delivered <= n; delivered++) {
        if (picked < n) {
          dp[picked + 1][delivered] =
            (dp[picked + 1][delivered] + (n - picked) * dp[picked][delivered]) % MOD;
        }

        if (delivered < picked) {
          dp[picked][delivered + 1] =
            (dp[picked][delivered + 1] + (picked - delivered) * dp[picked][delivered]) % MOD;
        }
      }
    }

    return dp[n][n];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n ^ 2)$

## 4. Dynamic Programming (Space Optimized)

### Intuition

In the bottom-up approach, when processing states for a given number of picked orders, we only need the current row of delivered counts. After processing all deliveries for the current picked count, we can transition to the next picked count and discard the old row.

### Algorithm

1. Use a 1D array `dp` to track the number of ways for each delivered count.
2. For each picked count, first process all possible deliveries within that row.
3. Before moving to the next picked count, create a new array and populate it based on the pickup transition.
4. Continue until all `n` orders are processed.
5. Return `dp[n]` which represents the state where all `n` orders are picked and delivered.

::tabs-start

```python
class Solution:
    def countOrders(self, n: int) -> int:
        MOD = 1000000007
        dp = [0] * (n + 1)
        dp[0] = 1

        for picked in range(n + 1):
            for delivered in range(picked):
                dp[delivered + 1] = (
                    (dp[delivered + 1] +
                    (picked - delivered) * dp[delivered]) % MOD
                )

            if picked < n:
                next_dp = [0] * (n + 1)
                for delivered in range(picked + 1):
                    next_dp[delivered] = (
                        (next_dp[delivered] +
                        (n - picked) * dp[delivered]) % MOD
                    )
                dp = next_dp

        return dp[n]
```

```java
public class Solution {
    public int countOrders(int n) {
        int MOD = 1000000007;
        int[] dp = new int[n + 1];
        dp[0] = 1;

        for (int picked = 0; picked <= n; picked++) {
            for (int delivered = 0; delivered < picked; delivered++) {
                dp[delivered + 1] = (int)((dp[delivered + 1] +
                                    (picked - delivered) * 1L * dp[delivered]) % MOD);
            }

            if (picked < n) {
                int[] next_dp = new int[n + 1];
                for (int delivered = 0; delivered <= picked; delivered++) {
                    next_dp[delivered] = (int)((next_dp[delivered] +
                                         (n - picked) *  1L *dp[delivered]) % MOD);
                }
                dp = next_dp;
            }
        }

        return dp[n];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {number}
   */
  countOrders(n: number): number {
    const MOD = 1000000007;
    let dp: number[] = new Array(n + 1).fill(0);
    dp[0] = 1;

    for (let picked = 0; picked <= n; picked++) {
      for (let delivered = 0; delivered < picked; delivered++) {
        dp[delivered + 1] = (dp[delivered + 1] + (picked - delivered) * dp[delivered]) % MOD;
      }

      if (picked < n) {
        let next_dp: number[] = new Array(n + 1).fill(0);
        for (let delivered = 0; delivered <= picked; delivered++) {
          next_dp[delivered] = (next_dp[delivered] + (n - picked) * dp[delivered]) % MOD;
        }
        dp = next_dp;
      }
    }

    return dp[n];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 5. Combinatorics

### Intuition

Think of placing pickup and delivery events into `2n` slots. For each order, we place its pickup first and then choose where to put the delivery among the remaining slots. When placing order `i`, there are `(2i - 1)` slots left, and we can place the delivery in any of the `(2i - 1) * 2i / 2` ways (choosing 2 slots for the pair where pickup comes first).

### Algorithm

1. Initialize the result to `1` and start with `2n` available slots.
2. For each order, compute the number of valid ways to place its pickup-delivery pair: `slots * (slots - 1) / 2`.
3. Multiply this into the result and reduce the slot count by 2.
4. Repeat until all orders are placed.
5. Return the result modulo `10^9 + 7`.

::tabs-start

```python
class Solution:
    def countOrders(self, n: int) -> int:
        MOD = 1000000007
        slots, res = 2 * n, 1
        while slots > 0:
            valid_choices = slots * (slots - 1) // 2
            res = (res * valid_choices) % MOD
            slots -= 2
        return res
```

```java
public class Solution {
    public int countOrders(int n) {
        int MOD = 1000000007;
        long slots = 2 * n, res = 1;

        while (slots > 0) {
            long validChoices = slots * (slots - 1) / 2;
            res = (res * validChoices) % MOD;
            slots -= 2;
        }
        return (int) res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {number}
   */
  countOrders(n: number): number {
    const MOD = 1000000007;
    let slots = 2 * n,
      res = 1;

    while (slots > 0) {
      let validChoices = (slots * (slots - 1)) / 2;
      res = (res * validChoices) % MOD;
      slots -= 2;
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## 6. Probability

### Intuition

The total number of arrangements of `2n` events is `(2n)!`. However, for each order, the delivery must come after the pickup, which has a `1/2` probability in a random arrangement. Since we have `n` independent orders, the valid arrangements are `(2n)! / 2^n`.

### Algorithm

1. Initialize the result to `1`.
2. Iterate through slots from `1` to `2n`.
3. Multiply the result by the current slot number.
4. Whenever the slot is even (meaning we just placed a delivery), divide by `2` to account for the ordering constraint.
5. Take modulo at each step and return the final result.

::tabs-start

```python
class Solution:
    def countOrders(self, n: int) -> int:
        MOD = 1000000007
        res = 1

        for slot in range(1, 2 * n + 1):
            res  *= slot
            if slot % 2 == 0:
                res >>= 1
            res %= MOD

        return res
```

```java
public class Solution {
    public int countOrders(int n) {
        int MOD = 1000000007;
        long res = 1;

        for (int slot = 1; slot <= 2 * n; slot++) {
            res *= slot;
            if (slot % 2 == 0) {
                res >>= 1;
            }
            res %= MOD;
        }
        return (int) res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {number}
   */
  countOrders(n: number): number {
    const MOD = BigInt(1000000007);
    let res = BigInt(1);

    for (let slot = 1; slot <= 2 * n; slot++) {
      res *= BigInt(slot);
      if (slot % 2 === 0) {
        res /= BigInt(2);
      }
      res %= MOD;
    }
    return Number(res);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## Common Pitfalls

### Forgetting Modular Arithmetic

The result grows extremely fast (factorial-like), causing integer overflow. You must take modulo at each multiplication step, not just at the end.

```python
# Wrong: overflow before final mod
res = res * validChoices
return res % MOD

# Correct: mod at each step
res = (res * validChoices) % MOD
```

### Allowing Delivery Before Pickup

Some solutions incorrectly count all permutations of 2n events. The constraint that each delivery must come after its pickup is essential and reduces valid arrangements by a factor of 2^n.

### Integer Overflow in Intermediate Calculations

When multiplying two integers before taking modulo, the intermediate result can overflow. Use explicit casting to `long` or 64-bit integers.

```java
// Wrong: overflow before mod
res = (res + (n - picked) * dfs(...)) % MOD;

// Correct: cast to long first
res = (res + (n - picked) * 1L * dfs(...)) % MOD;
```

### Miscounting Slot Choices

In the combinatorics approach, the valid choices for placing a pickup-delivery pair is `slots * (slots - 1) / 2`, not `slots * (slots - 1)`. The division by 2 accounts for the fact that pickup must come before delivery.

### Wrong Base Case in Recursion

The base case should return 1 when all orders are picked AND delivered, not just when all are picked. Returning early causes undercounting.
