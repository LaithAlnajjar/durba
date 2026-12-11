## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Strings** - Understanding string indexing and character access
- **Two Pointers** - Using multiple indices to traverse data structures simultaneously
- **StringBuilder / String Concatenation** - Efficiently building strings in loops to avoid O(n^2) complexity

## 1. Two Pointers - I

### Intuition

We want to interleave characters from both strings, taking one from each in turn. Using two pointers, we can walk through both strings simultaneously. While both strings have characters remaining, we append one from each. Once one string is exhausted, we append whatever remains from the other string.

### Algorithm

1. Initialize two pointers `i` and `j` at `0`, and an empty result list.
2. While both `i < len(word1)` and `j < len(word2)`:
   - Append `word1[i]` to the result, then increment `i`.
   - Append `word2[j]` to the result, then increment `j`.
3. Append any remaining characters from `word1` (from index `i` to end).
4. Append any remaining characters from `word2` (from index `j` to end).
5. Return the joined result string.

::tabs-start

```python
class Solution:
    def mergeAlternately(self, word1: str, word2: str) -> str:
        i, j = 0, 0
        res = []
        while i < len(word1) and j < len(word2):
            res.append(word1[i])
            res.append(word2[j])
            i += 1
            j += 1
        res.append(word1[i:])
        res.append(word2[j:])
        return "".join(res)
```

```java
public class Solution {
    public String mergeAlternately(String word1, String word2) {
        StringBuilder res = new StringBuilder();
        int i = 0, j = 0;
        while (i < word1.length() && j < word2.length()) {
            res.append(word1.charAt(i++));
            res.append(word2.charAt(j++));
        }
        res.append(word1.substring(i));
        res.append(word2.substring(j));
        return res.toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} word1
   * @param {string} word2
   * @return {string}
   */
  mergeAlternately(word1: string, word2: string): string {
    let res: string[] = [];
    let i = 0,
      j = 0;
    while (i < word1.length && j < word2.length) {
      res.push(word1[i++], word2[j++]);
    }
    res.push(word1.slice(i));
    res.push(word2.slice(j));
    return res.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(n + m)$ for the output string.

> Where $n$ and $m$ are the lengths of the strings $word1$ and $word2$ respectively.

## 2. Two Pointers - II

### Intuition

Instead of handling the remaining characters separately after the main loop, we can continue the loop as long as either string has characters left. In each iteration, we check if each pointer is still valid before appending. This approach handles unequal length strings naturally within a single loop.

### Algorithm

1. Initialize two pointers `i` and `j` at `0`, and an empty result list.
2. While `i < n` or `j < m` (where `n` and `m` are the lengths of the strings):
   - If `i < n`, append `word1[i]` and increment `i`.
   - If `j < m`, append `word2[j]` and increment `j`.
3. Return the joined result string.

::tabs-start

```python
class Solution:
    def mergeAlternately(self, word1: str, word2: str) -> str:
        n, m = len(word1), len(word2)
        res = []
        i = j = 0
        while i < n or j < m:
            if i < n:
                res.append(word1[i])
            if j < m:
                res.append(word2[j])
            i += 1
            j += 1
        return "".join(res)
```

```java
public class Solution {
    public String mergeAlternately(String word1, String word2) {
        int n = word1.length(), m = word2.length();
        StringBuilder res = new StringBuilder();
        int i = 0, j = 0;
        while (i < n || j < m) {
            if (i < n) res.append(word1.charAt(i++));
            if (j < m) res.append(word2.charAt(j++));
        }
        return res.toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} word1
   * @param {string} word2
   * @return {string}
   */
  mergeAlternately(word1: string, word2: string): string {
    const n = word1.length,
      m = word2.length;
    const res: string[] = [];
    let i = 0,
      j = 0;
    while (i < n || j < m) {
      if (i < n) res.push(word1[i++]);
      if (j < m) res.push(word2[j++]);
    }
    return res.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(n + m)$ for the output string.

> Where $n$ and $m$ are the lengths of the strings $word1$ and $word2$ respectively.

## 3. One Pointer

### Intuition

Since we always process characters at the same index from both strings in each iteration, we can simplify to a single index variable. We iterate up to the length of the longer string, and for each index, we add the character from each string if that index is valid.

### Algorithm

1. Let `n` and `m` be the lengths of `word1` and `word2`.
2. Initialize an empty result list.
3. For each index `i` from `0` to `max(n, m) - 1`:
   - If `i < n`, append `word1[i]` to the result.
   - If `i < m`, append `word2[i]` to the result.
4. Return the joined result string.

::tabs-start

```python
class Solution:
    def mergeAlternately(self, word1: str, word2: str) -> str:
        n, m = len(word1), len(word2)
        res = []
        for i in range(max(m, n)):
            if i < n:
                res.append(word1[i])
            if i < m:
                res.append(word2[i])
        return "".join(res)
```

```java
public class Solution {
    public String mergeAlternately(String word1, String word2) {
        int n = word1.length(), m = word2.length();
        StringBuilder res = new StringBuilder();
        for (int i = 0; i < n || i < m; i++) {
            if (i < n) {
                res.append(word1.charAt(i));
            }
            if (i < m) {
                res.append(word2.charAt(i));
            }
        }
        return res.toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} word1
   * @param {string} word2
   * @return {string}
   */
  mergeAlternately(word1: string, word2: string): string {
    const n = word1.length,
      m = word2.length;
    const res: string[] = [];
    for (let i = 0; i < m || i < n; i++) {
      if (i < n) {
        res.push(word1.charAt(i));
      }
      if (i < m) {
        res.push(word2.charAt(i));
      }
    }
    return res.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(n + m)$ for the output string.

> Where $n$ and $m$ are the lengths of the strings $word1$ and $word2$ respectively.

## Common Pitfalls

### Forgetting to Append the Remaining Characters

When one string is longer than the other, the remaining characters must be appended after the alternating portion is complete. Stopping the loop when the shorter string ends without handling the leftover characters produces an incomplete result.

### Using String Concatenation in a Loop

In many languages, repeatedly concatenating strings with `+` inside a loop creates a new string object each time, leading to O(n^2) time complexity. Use a `StringBuilder`, list of characters, or similar efficient structure to build the result, then join at the end.
