## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Two Pointers** - Traversing two sequences simultaneously with independent pointers
- **Recursion** - Breaking down the problem into smaller subproblems with base cases
- **Dynamic Programming** - Using memoization or tabulation to avoid redundant computations

## 1. Recursion

### Intuition

To check if `s` is a subsequence of `t`, we need to find all characters of `s` in `t` in the same order, though not necessarily contiguous. Recursively, we compare the current characters of both strings: if they match, we advance both pointers; if they do not match, we only advance the pointer in `t` to continue searching. The base cases are reaching the end of `s` (success) or the end of `t` before finishing `s` (failure).

### Algorithm

1. Define a recursive function `rec(i, j)` where `i` is the index in `s` and `j` is the index in `t`.
2. Base cases:
   - If `i == len(s)`, all characters matched, return `true`.
   - If `j == len(t)`, ran out of characters in `t`, return `false`.
3. If `s[i] == t[j]`, both characters match, so recurse with `rec(i + 1, j + 1)`.
4. Otherwise, skip the current character in `t` and recurse with `rec(i, j + 1)`.
5. Start with `rec(0, 0)`.

::tabs-start

```python
class Solution:
    def isSubsequence(self, s: str, t: str) -> bool:
        def rec(i, j):
            if i == len(s):
                return True
            if j == len(t):
                return False

            if s[i] == t[j]:
                return rec(i + 1, j + 1)
            return rec(i, j + 1)
        return rec(0, 0)
```

```java
public class Solution {
    public boolean isSubsequence(String s, String t) {
        return rec(s, t, 0, 0);
    }

    private boolean rec(String s, String t, int i, int j) {
        if (i == s.length()) return true;
        if (j == t.length()) return false;
        if (s.charAt(i) == t.charAt(j)) {
            return rec(s, t, i + 1, j + 1);
        }
        return rec(s, t, i, j + 1);
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string} t
   * @return {boolean}
   */
  isSubsequence(s: string, t: string): boolean {
    const rec = (i: number, j: number): boolean => {
      if (i === s.length) return true;
      if (j === t.length) return false;
      if (s[i] === t[j]) return rec(i + 1, j + 1);
      return rec(i, j + 1);
    };
    return rec(0, 0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m)$
- Space complexity: $O(n)$

> Where $n$ is the length of the string $s$ and $m$ is the length of the string $t$.

## 2. Dynamic Programming (Top-Down)

### Intuition

The recursive solution may recompute the same subproblems multiple times. By adding memoization, we cache the result for each `(i, j)` state so that each pair is computed at most once. This transforms the exponential worst case into a polynomial time solution while keeping the recursive structure intact.

### Algorithm

1. Create a 2D memo table initialized to `-1`.
2. Define a recursive function `rec(i, j)`:
   - Base cases same as before.
   - If `memo[i][j]` is already computed, return the cached result.
   - Compute the result based on whether characters match or not.
   - Store the result in `memo[i][j]` and return it.
3. Call `rec(0, 0)`.

::tabs-start

```python
class Solution:
    def isSubsequence(self, s: str, t: str) -> bool:
        n, m = len(s), len(t)
        memo = [[-1] * m for _ in range(n)]

        def rec(i, j):
            if i == n:
                return True
            if j == m:
                return False
            if memo[i][j] != -1:
                return memo[i][j] == 1
            if s[i] == t[j]:
                memo[i][j] = 1 if rec(i + 1, j + 1) else 0
            else:
                memo[i][j] = 1 if rec(i, j + 1) else 0
            return memo[i][j] == 1

        return rec(0, 0)
```

```java
public class Solution {
    public boolean isSubsequence(String s, String t) {
        int n = s.length(), m = t.length();
        int[][] memo = new int[n][m];
        for (int[] row : memo) {
            Arrays.fill(row, -1);
        }
        return rec(s, t, 0, 0, memo);
    }

    private boolean rec(String s, String t, int i, int j, int[][] memo) {
        if (i == s.length()) return true;
        if (j == t.length()) return false;
        if (memo[i][j] != -1) return memo[i][j] == 1;
        if (s.charAt(i) == t.charAt(j)) {
            memo[i][j] = rec(s, t, i + 1, j + 1, memo) ? 1 : 0;
        } else {
            memo[i][j] = rec(s, t, i, j + 1, memo) ? 1 : 0;
        }
        return memo[i][j] == 1;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string} t
   * @return {boolean}
   */
  isSubsequence(s: string, t: string): boolean {
    const n = s.length,
      m = t.length;
    const memo: number[][] = Array.from({ length: n }, () => Array(m).fill(-1));

    const rec = (i: number, j: number): boolean => {
      if (i === n) return true;
      if (j === m) return false;
      if (memo[i][j] !== -1) return memo[i][j] === 1;
      if (s[i] === t[j]) {
        memo[i][j] = rec(i + 1, j + 1) ? 1 : 0;
      } else {
        memo[i][j] = rec(i, j + 1) ? 1 : 0;
      }
      return memo[i][j] === 1;
    };

    return rec(0, 0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m)$
- Space complexity: $O(n * m)$

> Where $n$ is the length of the string $s$ and $m$ is the length of the string $t$.

## 3. Dynamic Programming (Bottom-Up)

### Intuition

Instead of recursion with memoization, we can fill a DP table iteratively from the end of both strings toward the beginning. The value `dp[i][j]` represents whether `s[i:]` is a subsequence of `t[j:]`. If the characters match, we look at `dp[i+1][j+1]`. Otherwise, we look at `dp[i][j+1]` (skip the character in `t`). The base case is that any suffix of `s` starting at `len(s)` is trivially a subsequence of anything (empty string).

### Algorithm

1. Create a 2D DP table of size `(n+1) x (m+1)` initialized to `false`.
2. Set `dp[n][j] = true` for all `j` (empty remainder of `s` is always a subsequence).
3. Iterate `i` from `n-1` down to `0`, and `j` from `m-1` down to `0`:
   - If `s[i] == t[j]`, set `dp[i][j] = dp[i+1][j+1]`.
   - Otherwise, set `dp[i][j] = dp[i][j+1]`.
4. Return `dp[0][0]`.

::tabs-start

```python
class Solution:
    def isSubsequence(self, s: str, t: str) -> bool:
        n, m = len(s), len(t)
        dp = [[False] * (m + 1) for _ in range(n + 1)]

        for j in range(m + 1):
            dp[n][j] = True

        for i in range(n - 1, -1, -1):
            for j in range(m - 1, -1, -1):
                if s[i] == t[j]:
                    dp[i][j] = dp[i + 1][j + 1]
                else:
                    dp[i][j] = dp[i][j + 1]

        return dp[0][0]
```

```java
public class Solution {
    public boolean isSubsequence(String s, String t) {
        int n = s.length(), m = t.length();
        boolean[][] dp = new boolean[n + 1][m + 1];

        for (int j = 0; j <= m; j++) {
            dp[n][j] = true;
        }

        for (int i = n - 1; i >= 0; i--) {
            for (int j = m - 1; j >= 0; j--) {
                if (s.charAt(i) == t.charAt(j)) {
                    dp[i][j] = dp[i + 1][j + 1];
                } else {
                    dp[i][j] = dp[i][j + 1];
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
   * @param {string} s
   * @param {string} t
   * @return {boolean}
   */
  isSubsequence(s: string, t: string): boolean {
    const n = s.length,
      m = t.length;
    const dp: boolean[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(false));

    for (let j = 0; j <= m; j++) {
      dp[n][j] = true;
    }

    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        if (s[i] === t[j]) {
          dp[i][j] = dp[i + 1][j + 1];
        } else {
          dp[i][j] = dp[i][j + 1];
        }
      }
    }

    return dp[0][0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m)$
- Space complexity: $O(n * m)$

> Where $n$ is the length of the string $s$ and $m$ is the length of the string $t$.

## 4. Two Pointers

### Intuition

The most efficient approach uses two pointers since we only need to make a single pass through both strings. Pointer `i` tracks our position in `s`, and pointer `j` tracks our position in `t`. We always advance `j`, but only advance `i` when we find a matching character. If we reach the end of `s`, all characters were found in order. This is optimal because each character in `t` is examined exactly once.

### Algorithm

1. Initialize pointers `i = 0` and `j = 0`.
2. While `i < len(s)` and `j < len(t)`:
   - If `s[i] == t[j]`, increment `i`.
   - Always increment `j`.
3. Return `i == len(s)`.

::tabs-start

```python
class Solution:
    def isSubsequence(self, s: str, t: str) -> bool:
        i = j = 0
        while i < len(s) and j < len(t):
            if s[i] == t[j]:
                i += 1
            j += 1
        return i == len(s)
```

```java
public class Solution {
    public boolean isSubsequence(String s, String t) {
        int i = 0, j = 0;
        while (i < s.length() && j < t.length()) {
            if (s.charAt(i) == t.charAt(j)) {
                i++;
            }
            j++;
        }
        return i == s.length();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string} t
   * @return {boolean}
   */
  isSubsequence(s: string, t: string): boolean {
    let i = 0,
      j = 0;
    while (i < s.length && j < t.length) {
      if (s.charAt(i) == t.charAt(j)) {
        i++;
      }
      j++;
    }
    return i == s.length;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(1)$

> Where $n$ is the length of the string $s$ and $m$ is the length of the string $t$.

## 5. Follow-Up Solution (Index Jumping)

### Intuition

When checking many strings against the same `t`, the two-pointer approach becomes inefficient because we scan `t` repeatedly. Instead, we precompute for each position in `t` the next occurrence of each character. This lets us jump directly to the next matching character rather than scanning. The preprocessing takes O(26 \* m) time and space, but each subsequence query then takes only O(n) time regardless of the length of `t`.

### Algorithm

1. Build a 2D array `store` of size `m x 26`. Entry `store[j][c]` holds the smallest index `>= j` where character `c` appears in `t`.
2. Fill `store` from right to left:
   - Initialize `store[m-1]` with `m + 1` for all characters except `t[m-1]`.
   - For each position `j` from `m-2` to `0`, copy `store[j+1]` and update the entry for `t[j]`.
3. To check if `s` is a subsequence:
   - Start at `j = 0`.
   - For each character in `s`, look up its next position from `store[j]` and jump to it.
   - If the jump goes beyond `m`, return `false`.
4. Return `true` if all characters are matched.

::tabs-start

```python
class Solution:
    def isSubsequence(self, s: str, t: str) -> bool:
        n, m = len(s), len(t)
        if m == 0:
            return n == 0

        store = [[m + 1] * 26 for _ in range(m)]
        store[m - 1][ord(t[m - 1]) - ord('a')] = m - 1

        for i in range(m - 2, -1, -1):
            store[i] = store[i + 1][:]
            store[i][ord(t[i]) - ord('a')] = i

        i, j = 0, 0
        while i < n and j < m:
            j = store[j][ord(s[i]) - ord('a')] + 1
            if j > m:
                return False
            i += 1

        return i == n
```

```java
public class Solution {
    public boolean isSubsequence(String s, String t) {
        int n = s.length(), m = t.length();
        if (m == 0) return n == 0;

        int[][] store = new int[m][26];
        for (int i = 0; i < m; i++) {
            Arrays.fill(store[i], m + 1);
        }

        store[m - 1][t.charAt(m - 1) - 'a'] = m - 1;

        for (int i = m - 2; i >= 0; i--) {
            store[i] = store[i + 1].clone();
            store[i][t.charAt(i) - 'a'] = i;
        }

        int i = 0, j = 0;
        while (i < n && j < m) {
            j = store[j][s.charAt(i) - 'a'] + 1;
            if (j > m) return false;
            i++;
        }

        return i == n;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string} t
   * @return {boolean}
   */
  isSubsequence(s: string, t: string): boolean {
    const n = s.length,
      m = t.length;
    if (m === 0) return n === 0;

    const store: number[][] = Array.from({ length: m }, () => Array(26).fill(m + 1));
    store[m - 1][t.charCodeAt(m - 1) - 'a'.charCodeAt(0)] = m - 1;

    for (let i = m - 2; i >= 0; i--) {
      store[i] = [...store[i + 1]];
      store[i][t.charCodeAt(i) - 'a'.charCodeAt(0)] = i;
    }

    let i = 0,
      j = 0;
    while (i < n && j < m) {
      j = store[j][s.charCodeAt(i) - 'a'.charCodeAt(0)] + 1;
      if (j > m) return false;
      i++;
    }

    return i === n;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(m)$

> Where $n$ is the length of the string $s$ and $m$ is the length of the string $t$.

## Common Pitfalls

### Confusing Subsequence with Substring

A subsequence does not require consecutive characters, only that the order is preserved. For example, `"ace"` is a subsequence of `"abcde"`, but `"aec"` is not because the order is violated. Make sure to only advance the pointer in `s` when characters match, not when looking for contiguous matches.

### Forgetting to Handle Empty String Cases

When `s` is empty, it is always a subsequence of any string `t` (including an empty `t`). When `t` is empty but `s` is not, the answer is always `false`. Failing to handle these edge cases can lead to index-out-of-bounds errors or incorrect results.
