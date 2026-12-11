## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Recursion** - Breaking problems into subproblems and understanding recursive call stacks
- **Dynamic Programming (Memoization)** - Caching results to avoid redundant computation in overlapping subproblems
- **Dynamic Programming (Tabulation)** - Building solutions bottom-up using 2D arrays
- **Space Optimization** - Reducing 2D DP to 1D by recognizing which previous states are needed

## 1. Recursion

### Intuition

A subsequence is a sequence derived by deleting some or no characters without changing the order of the remaining elements. To find the longest common subsequence (LCS) of two strings, we compare characters one by one. If the current characters match, they contribute to the LCS, and we move both pointers forward. If they don't match, we try skipping a character from either string and take the best result. This naturally leads to a recursive approach that explores all possibilities.

### Algorithm

1. Define a recursive function `dfs(i, j)` where `i` and `j` are the current indices in `text1` and `text2`.
2. Base case: If either index reaches the end of its string, return `0`.
3. If `text1[i] == text2[j]`, include this character in the LCS and recurse with `i + 1` and `j + 1`.
4. Otherwise, try both options: skip `text1[i]` or skip `text2[j]`, and return the maximum.
5. Start the recursion from `dfs(0, 0)`.

::tabs-start

```python
class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:

        def dfs(i, j):
            if i == len(text1) or j == len(text2):
                return 0
            if text1[i] == text2[j]:
                return 1 + dfs(i + 1, j + 1)
            return max(dfs(i + 1, j), dfs(i, j + 1))

        return dfs(0, 0)
```

```java
public class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        return dfs(text1, text2, 0, 0);
    }

    private int dfs(String text1, String text2, int i, int j) {
        if (i == text1.length() || j == text2.length()) {
            return 0;
        }
        if (text1.charAt(i) == text2.charAt(j)) {
            return 1 + dfs(text1, text2, i + 1, j + 1);
        }
        return Math.max(dfs(text1, text2, i + 1, j),
                        dfs(text1, text2, i, j + 1));
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} text1
   * @param {string} text2
   * @return {number}
   */
  longestCommonSubsequence(text1: string, text2: string): number {
    const dfs = (i: number, j: number): number => {
      if (i === text1.length || j === text2.length) {
        return 0;
      }
      if (text1[i] === text2[j]) {
        return 1 + dfs(i + 1, j + 1);
      }
      return Math.max(dfs(i + 1, j), dfs(i, j + 1));
    };

    return dfs(0, 0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2 ^ {m + n})$
- Space complexity: $O(m + n)$

> Where $m$ is the length of the string $text1$ and $n$ is the length of the string $text2$.

## 2. Dynamic Programming (Top-Down)

### Intuition

The recursive solution recalculates the same subproblems many times. For example, `dfs(2, 3)` might be called from multiple branches. By storing results in a memo table, we avoid redundant work. This transforms the exponential solution into a polynomial one.

### Algorithm

1. Create a memoization table indexed by `(i, j)`.
2. Before computing `dfs(i, j)`, check if the result is already cached.
3. If cached, return it immediately.
4. Otherwise, compute the result using the same logic as the recursive approach, store it in the memo, and return.
5. The rest of the logic remains identical to the plain recursion.

::tabs-start

```python
class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        memo = {}

        def dfs(i, j):
            if i == len(text1) or j == len(text2):
                return 0
            if (i, j) in memo:
                return memo[(i, j)]

            if text1[i] == text2[j]:
                memo[(i, j)] = 1 + dfs(i + 1, j + 1)
            else:
                memo[(i, j)] = max(dfs(i + 1, j), dfs(i, j + 1))

            return memo[(i, j)]

        return dfs(0, 0)
```

```java
public class Solution {
    private int[][] memo;

    public int longestCommonSubsequence(String text1, String text2) {
        memo = new int[text1.length()][text2.length()];
        for (int i = 0; i < text1.length(); i++) {
            for (int j = 0; j < text2.length(); j++) {
                memo[i][j] = -1;
            }
        }
        return dfs(text1, text2, 0, 0);
    }

    private int dfs(String text1, String text2, int i, int j) {
        if (i == text1.length() || j == text2.length()) {
            return 0;
        }
        if (memo[i][j] != -1) {
            return memo[i][j];
        }
        if (text1.charAt(i) == text2.charAt(j)) {
            memo[i][j] = 1 + dfs(text1, text2, i + 1, j + 1);
        } else {
            memo[i][j] = Math.max(dfs(text1, text2, i + 1, j),
                                  dfs(text1, text2, i, j + 1));
        }
        return memo[i][j];
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} text1
   * @param {string} text2
   * @return {number}
   */
  longestCommonSubsequence(text1: string, text2: string): number {
    const memo: number[][] = Array(text1.length)
      .fill(0)
      .map(() => Array(text2.length).fill(-1));

    const dfs = (i: number, j: number): number => {
      if (i === text1.length || j === text2.length) {
        return 0;
      }
      if (memo[i][j] !== -1) {
        return memo[i][j];
      }
      if (text1[i] === text2[j]) {
        memo[i][j] = 1 + dfs(i + 1, j + 1);
      } else {
        memo[i][j] = Math.max(dfs(i + 1, j), dfs(i, j + 1));
      }
      return memo[i][j];
    };

    return dfs(0, 0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the length of the string $text1$ and $n$ is the length of the string $text2$.

## 3. Dynamic Programming (Bottom-Up)

### Intuition

Instead of starting from the beginning and recursing forward, we can fill a 2D table iteratively from the end. The value `dp[i][j]` represents the LCS length for substrings `text1[i:]` and `text2[j:]`. By processing indices in reverse order, we ensure that when we compute `dp[i][j]`, the values we depend on (`dp[i+1][j+1]`, `dp[i+1][j]`, `dp[i][j+1]`) are already computed.

### Algorithm

1. Create a 2D array `dp` of size `(m+1) x (n+1)` initialized to `0`.
2. Iterate `i` from `m-1` down to `0`, and `j` from `n-1` down to `0`.
3. If `text1[i] == text2[j]`, set `dp[i][j] = 1 + dp[i+1][j+1]`.
4. Otherwise, set `dp[i][j] = max(dp[i+1][j], dp[i][j+1])`.
5. Return `dp[0][0]`.

::tabs-start

```python
class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        dp = [[0 for j in range(len(text2) + 1)]
                 for i in range(len(text1) + 1)]

        for i in range(len(text1) - 1, -1, -1):
            for j in range(len(text2) - 1, -1, -1):
                if text1[i] == text2[j]:
                    dp[i][j] = 1 + dp[i + 1][j + 1]
                else:
                    dp[i][j] = max(dp[i][j + 1], dp[i + 1][j])

        return dp[0][0]
```

```java
public class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        int[][] dp = new int[text1.length() + 1][text2.length() + 1];

        for (int i = text1.length() - 1; i >= 0; i--) {
            for (int j = text2.length() - 1; j >= 0; j--) {
                if (text1.charAt(i) == text2.charAt(j)) {
                    dp[i][j] = 1 + dp[i + 1][j + 1];
                } else {
                    dp[i][j] = Math.max(dp[i][j + 1], dp[i + 1][j]);
                }
            }
        }

        return dp[0][0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} text1
   * @param {string} text2
   * @return {number}
   */
  longestCommonSubsequence(text1: string, text2: string): number {
    const dp: number[][] = Array(text1.length + 1)
      .fill(0)
      .map(() => Array(text2.length + 1).fill(0));

    for (let i = text1.length - 1; i >= 0; i--) {
      for (let j = text2.length - 1; j >= 0; j--) {
        if (text1[i] === text2[j]) {
          dp[i][j] = 1 + dp[i + 1][j + 1];
        } else {
          dp[i][j] = Math.max(dp[i][j + 1], dp[i + 1][j]);
        }
      }
    }

    return dp[0][0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(m * n)$

> Where $m$ is the length of the string $text1$ and $n$ is the length of the string $text2$.

## 4. Dynamic Programming (Space Optimized)

### Intuition

Looking at the bottom-up recurrence, each cell `dp[i][j]` only depends on the current row and the next row. We don't need the entire 2D table; two 1D arrays suffice. We keep a `prev` array for the next row and a `curr` array for the current row, swapping them after each row is processed.

### Algorithm

1. If `text1` is shorter, swap the strings to minimize space usage.
2. Initialize two arrays `prev` and `curr` of size `n+1`.
3. Iterate `i` from `m-1` down to `0`:
   - For each `j` from `n-1` down to `0`, compute `curr[j]` using `prev[j+1]`, `prev[j]`, and `curr[j+1]`.
   - Swap `prev` and `curr`.
4. Return `prev[0]`.

::tabs-start

```python
class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        if len(text1) < len(text2):
            text1, text2 = text2, text1

        prev = [0] * (len(text2) + 1)
        curr = [0] * (len(text2) + 1)

        for i in range(len(text1) - 1, -1, -1):
            for j in range(len(text2) - 1, -1, -1):
                if text1[i] == text2[j]:
                    curr[j] = 1 + prev[j + 1]
                else:
                    curr[j] = max(curr[j + 1], prev[j])
            prev, curr = curr, prev

        return prev[0]
```

```java
public class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        if (text1.length() < text2.length()) {
            String temp = text1;
            text1 = text2;
            text2 = temp;
        }

        int[] prev = new int[text2.length() + 1];
        int[] curr = new int[text2.length() + 1];

        for (int i = text1.length() - 1; i >= 0; i--) {
            for (int j = text2.length() - 1; j >= 0; j--) {
                if (text1.charAt(i) == text2.charAt(j)) {
                    curr[j] = 1 + prev[j + 1];
                } else {
                    curr[j] = Math.max(curr[j + 1], prev[j]);
                }
            }
            int[] temp = prev;
            prev = curr;
            curr = temp;
        }

        return prev[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} text1
   * @param {string} text2
   * @return {number}
   */
  longestCommonSubsequence(text1: string, text2: string): number {
    if (text1.length < text2.length) {
      [text1, text2] = [text2, text1];
    }

    let prev: number[] = new Array(text2.length + 1).fill(0);
    let curr: number[] = new Array(text2.length + 1).fill(0);

    for (let i = text1.length - 1; i >= 0; i--) {
      for (let j = text2.length - 1; j >= 0; j--) {
        if (text1[i] === text2[j]) {
          curr[j] = 1 + prev[j + 1];
        } else {
          curr[j] = Math.max(curr[j + 1], prev[j]);
        }
      }
      [prev, curr] = [curr, prev];
    }

    return prev[0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(min(m, n))$

> Where $m$ is the length of the string $text1$ and $n$ is the length of the string $text2$.

## 5. Dynamic Programming (Optimal)

### Intuition

We can reduce space further by using a single array and a temporary variable. When iterating right to left within a row, we need the old value at position `j` (which becomes `dp[i+1][j]` in 2D terms) before overwriting it. We store this in a variable `prev` before the update, then use it for the diagonal reference in the next iteration.

### Algorithm

1. If `text1` is shorter, swap strings for minimal space.
2. Initialize a single array `dp` of size `n+1`.
3. Iterate `i` from `m-1` down to `0`:
   - Set `prev = 0` (represents `dp[i+1][n]`).
   - For each `j` from `n-1` down to `0`:
     - Save `temp = dp[j]` (the old value before update).
     - If characters match, set `dp[j] = 1 + prev`.
     - Otherwise, set `dp[j] = max(dp[j], dp[j+1])`.
     - Update `prev = temp`.
4. Return `dp[0]`.

::tabs-start

```python
class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        if len(text1) < len(text2):
            text1, text2 = text2, text1

        dp = [0] * (len(text2) + 1)

        for i in range(len(text1) - 1, -1, -1):
            prev = 0
            for j in range(len(text2) - 1, -1, -1):
                temp = dp[j]
                if text1[i] == text2[j]:
                    dp[j] = 1 + prev
                else:
                    dp[j] = max(dp[j], dp[j + 1])
                prev = temp

        return dp[0]
```

```java
public class Solution {
    public int longestCommonSubsequence(String text1, String text2) {
        if (text1.length() < text2.length()) {
            String temp = text1;
            text1 = text2;
            text2 = temp;
        }

        int[] dp = new int[text2.length() + 1];

        for (int i = text1.length() - 1; i >= 0; i--) {
            int prev = 0;
            for (int j = text2.length() - 1; j >= 0; j--) {
                int temp = dp[j];
                if (text1.charAt(i) == text2.charAt(j)) {
                    dp[j] = 1 + prev;
                } else {
                    dp[j] = Math.max(dp[j], dp[j + 1]);
                }
                prev = temp;
            }
        }

        return dp[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} text1
   * @param {string} text2
   * @return {number}
   */
  longestCommonSubsequence(text1: string, text2: string): number {
    if (text1.length < text2.length) {
      [text1, text2] = [text2, text1];
    }

    const dp: number[] = new Array(text2.length + 1).fill(0);

    for (let i = text1.length - 1; i >= 0; i--) {
      let prev = 0;
      for (let j = text2.length - 1; j >= 0; j--) {
        let temp = dp[j];
        if (text1[i] === text2[j]) {
          dp[j] = 1 + prev;
        } else {
          dp[j] = Math.max(dp[j], dp[j + 1]);
        }
        prev = temp;
      }
    }

    return dp[0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(min(m, n))$

> Where $m$ is the length of the string $text1$ and $n$ is the length of the string $text2$.

## Common Pitfalls

### Confusing Subsequence with Substring

A subsequence does not require consecutive characters, whereas a substring does. A common mistake is to reset the count when characters do not match, which would find the longest common substring instead of subsequence. In LCS, when characters do not match, you take the maximum of skipping either character.

### Off-by-One Errors in DP Table Indexing

When using a 2D DP table, the dimensions should be `(m+1) x (n+1)` to account for the base case of empty strings. Accessing `dp[i+1][j+1]` when characters match requires careful attention to avoid index out of bounds errors.

### Incorrect Iteration Direction in Bottom-Up DP

In the bottom-up approach, iterating in the wrong direction can cause the algorithm to use uncomputed values. When processing from the end of the strings backward, ensure that `dp[i][j]` is computed after `dp[i+1][j+1]`, `dp[i+1][j]`, and `dp[i][j+1]` are already available.
