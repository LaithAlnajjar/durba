## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sliding Window Technique** - Required for efficiently processing substrings of fixed length without recomputing from scratch
- **Hash Maps / Frequency Arrays** - Used to count and compare character frequencies between strings
- **String Manipulation** - Understanding how to extract substrings and compare character patterns

## 1. Brute Force

### Intuition

An anagram is simply a rearrangement of characters. Two strings are anagrams if they contain the same characters with the same frequencies. The most direct way to check this is to sort both strings and compare them. We can slide through every substring of `s` that has the same length as `p`, sort it, and check if it matches the sorted version of `p`.

### Algorithm

1. Sort the pattern string `p`.
2. For each starting index `i` from `0` to `len(s) - len(p)`:
   - Extract the substring of length `len(p)` starting at `i`.
   - Sort this substring.
   - If it equals the sorted pattern, add `i` to the result list.
3. Return the result list.

::tabs-start

```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> List[int]:
        n, m = len(s), len(p)
        p = sorted(p)
        res = []
        for i in range(n - m + 1):
            sub = sorted(s[i : i + m])
            if sub == p:
                res.append(i)
        return res
```

```java
public class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        int n = s.length(), m = p.length();
        List<Integer> res = new ArrayList<>();
        char[] pArr = p.toCharArray();
        Arrays.sort(pArr);
        String sortedP = new String(pArr);

        for (int i = 0; i <= n - m; i++) {
            char[] subArr = s.substring(i, i + m).toCharArray();
            Arrays.sort(subArr);
            if (new String(subArr).equals(sortedP)) {
                res.add(i);
            }
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string} p
   * @return {number[]}
   */
  findAnagrams(s: string, p: string): number[] {
    const n = s.length,
      m = p.length;
    const res: number[] = [];
    const sortedP = p.split('').sort().join('');

    for (let i = 0; i <= n - m; i++) {
      const sub = s
        .substring(i, i + m)
        .split('')
        .sort()
        .join('');
      if (sub === sortedP) {
        res.push(i);
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m \log m)$
- Space complexity: $O(m)$

> Where $n$ is the length of the string $s$ and $m$ is the length of the string $p$.

## 2. Prefix Count + Sliding Window

### Intuition

Instead of sorting substrings repeatedly, we can precompute character frequencies using prefix sums. For each position in `s`, we maintain a cumulative count of each character seen so far. To get the character frequencies for any window, we subtract the prefix count at the start from the prefix count at the end. If the window's character counts match `p`'s counts, we found an anagram.

### Algorithm

1. Build a frequency array `pCount` for the pattern `p`.
2. Build a 2D prefix array where `prefix[i]` stores the cumulative character counts for `s[0..i-1]`.
3. Slide a window of size `len(p)` across `s`:
   - For each window position, compute character frequencies using `prefix[j+1] - prefix[i]`.
   - If all `26` character counts match `pCount`, add the starting index to the result.
4. Return the result list.

::tabs-start

```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> List[int]:
        n, m = len(s), len(p)
        if m > n:
            return []
        pCount = [0] * 26
        for c in p:
            pCount[ord(c) - ord('a')] += 1

        prefix = [[0] * 26 for _ in range(n + 1)]
        for i in range(1, n + 1):
            for j in range(26):
                prefix[i][j] = prefix[i - 1][j]
            prefix[i][ord(s[i - 1]) - ord('a')] += 1

        i, j = 0, m - 1
        res = []
        while j < n:
            isValid = True
            for c in range(26):
                if prefix[j + 1][c] - prefix[i][c] != pCount[c]:
                    isValid = False
                    break
            if isValid:
                res.append(i)
            i += 1
            j += 1

        return res
```

```java
public class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        int n = s.length(), m = p.length();
        if (m > n) return new ArrayList<>();

        int[] pCount = new int[26];
        for (char c : p.toCharArray()) {
            pCount[c - 'a']++;
        }

        int[][] prefix = new int[n + 1][26];
        for (int i = 1; i <= n; i++) {
            System.arraycopy(prefix[i - 1], 0, prefix[i], 0, 26);
            prefix[i][s.charAt(i - 1) - 'a']++;
        }

        List<Integer> res = new ArrayList<>();
        int i = 0, j = m - 1;
        while (j < n) {
            boolean isValid = true;
            for (int c = 0; c < 26; c++) {
                if (prefix[j + 1][c] - prefix[i][c] != pCount[c]) {
                    isValid = false;
                    break;
                }
            }
            if (isValid) res.add(i);
            i++;
            j++;
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string} p
   * @return {number[]}
   */
  findAnagrams(s: string, p: string): number[] {
    const n = s.length,
      m = p.length;
    if (m > n) return [];

    const pCount: number[] = Array(26).fill(0);
    for (const c of p) {
      pCount[c.charCodeAt(0) - 97]++;
    }

    const prefix: number[][] = Array.from({ length: n + 1 }, () => Array(26).fill(0));
    for (let i = 1; i <= n; i++) {
      for (let j = 0; j < 26; j++) {
        prefix[i][j] = prefix[i - 1][j];
      }
      prefix[i][s.charCodeAt(i - 1) - 97]++;
    }

    const res: number[] = [];
    let i = 0,
      j = m - 1;
    while (j < n) {
      let isValid = true;
      for (let c = 0; c < 26; c++) {
        if (prefix[j + 1][c] - prefix[i][c] !== pCount[c]) {
          isValid = false;
          break;
        }
      }
      if (isValid) res.push(i);
      i++;
      j++;
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(n)$

> Where $n$ is the length of the string $s$ and $m$ is the length of the string $p$.

## 3. Sliding Window

### Intuition

We can avoid rebuilding frequency counts from scratch by using a sliding window. Start by counting characters in the first window of size `len(p)`. As we slide the window one position to the right, we add the new character entering the window and remove the character leaving it. After each slide, we compare the window's character counts with the pattern's counts.

### Algorithm

1. Build frequency arrays `pCount` and `sCount` for `p` and the first `len(p)` characters of `s`.
2. If they match, add index `0` to the result.
3. Slide the window from position `len(p)` to the end of `s`:
   - Add the new character at the right end to `sCount`.
   - Remove the character at the left end from `sCount`.
   - Move the left pointer forward.
   - If `sCount` equals `pCount`, add the new left index to the result.
4. Return the result list.

::tabs-start

```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> List[int]:
        if len(p) > len(s): return []
        pCount, sCount = {}, {}
        for i in range(len(p)):
            pCount[p[i]] = 1 + pCount.get(p[i], 0)
            sCount[s[i]] = 1+ sCount.get(s[i], 0)

        res = [0] if sCount == pCount else []
        l = 0
        for r in range(len(p), len(s)):
            sCount[s[r]] = 1+ sCount.get(s[r], 0)
            sCount[s[l]] -= 1

            if sCount[s[l]] == 0:
                sCount.pop(s[l])
            l += 1
            if sCount == pCount:
                res.append(l)
        return res
```

```java
public class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        if (p.length() > s.length()) return new ArrayList<>();

        int[] pCount = new int[26];
        int[] sCount = new int[26];

        for (char c : p.toCharArray()) {
            pCount[c - 'a']++;
        }
        for (int i = 0; i < p.length(); i++) {
            sCount[s.charAt(i) - 'a']++;
        }

        List<Integer> res = new ArrayList<>();
        if (Arrays.equals(pCount, sCount)) res.add(0);

        int l = 0;
        for (int r = p.length(); r < s.length(); r++) {
            sCount[s.charAt(r) - 'a']++;
            sCount[s.charAt(l) - 'a']--;
            l++;
            if (Arrays.equals(pCount, sCount)) {
                res.add(l);
            }
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string} p
   * @return {number[]}
   */
  findAnagrams(s: string, p: string): number[] {
    if (p.length > s.length) return [];

    const pCount: number[] = new Array(26).fill(0);
    const sCount: number[] = new Array(26).fill(0);

    for (const char of p) {
      pCount[char.charCodeAt(0) - 97]++;
    }
    for (let i = 0; i < p.length; i++) {
      sCount[s.charCodeAt(i) - 97]++;
    }

    const res: number[] = [];
    if (pCount.toString() === sCount.toString()) res.push(0);

    let l = 0;
    for (let r = p.length; r < s.length; r++) {
      sCount[s.charCodeAt(r) - 97]++;
      sCount[s.charCodeAt(l) - 97]--;
      l++;
      if (pCount.toString() === sCount.toString()) {
        res.push(l);
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(1)$ since we have at most $26$ different characters.

> Where $n$ is the length of the string $s$ and $m$ is the length of the string $p$.

## 4. Sliding Window (Optimal)

### Intuition

Comparing two arrays of `26` elements after every slide takes extra time. We can optimize by tracking how many of the `26` character counts currently match between the window and the pattern. When we add or remove a character, we only update the match count for that specific character. If all `26` counts match, we found an anagram.

### Algorithm

1. Build frequency arrays `pCount` and `sCount` for the initial window.
2. Count how many of the `26` characters have matching frequencies (initialize `match`).
3. If `match == 26`, add index `0` to the result.
4. Slide the window across `s`:
   - For the character leaving the window: update its count and adjust `match` accordingly.
   - For the character entering the window: update its count and adjust `match` accordingly.
   - If `match == 26`, add the current left index to the result.
5. Return the result list.

::tabs-start

```python
class Solution:
    def findAnagrams(self, s: str, p: str) -> List[int]:
        n, m = len(s), len(p)
        if m > n:
            return []

        pCount = [0] * 26
        sCount = [0] * 26
        for i in range(m):
            pCount[ord(p[i]) - ord('a')] += 1
            sCount[ord(s[i]) - ord('a')] += 1

        match = sum(1 for i in range(26) if pCount[i] == sCount[i])
        res = []
        if match == 26:
            res.append(0)

        l = 0
        for r in range(m, n):
            c = ord(s[l]) - ord('a')
            if sCount[c] == pCount[c]:
                match -= 1
            sCount[c] -= 1
            l += 1
            if sCount[c] == pCount[c]:
                match += 1

            c = ord(s[r]) - ord('a')
            if sCount[c] == pCount[c]:
                match -= 1
            sCount[c] += 1
            if sCount[c] == pCount[c]:
                match += 1

            if match == 26:
                res.append(l)

        return res
```

```java
public class Solution {
    public List<Integer> findAnagrams(String s, String p) {
        int n = s.length(), m = p.length();
        if (m > n) return new ArrayList<>();

        int[] pCount = new int[26], sCount = new int[26];
        for (int i = 0; i < m; i++) {
            pCount[p.charAt(i) - 'a']++;
            sCount[s.charAt(i) - 'a']++;
        }

        int match = 0;
        for (int i = 0; i < 26; i++) {
            if (pCount[i] == sCount[i]) match++;
        }

        List<Integer> res = new ArrayList<>();
        if (match == 26) res.add(0);

        int l = 0;
        for (int r = m; r < n; r++) {
            int c = s.charAt(l) - 'a';
            if (sCount[c] == pCount[c]) match--;
            sCount[c]--;
            l++;
            if (sCount[c] == pCount[c]) match++;

            c = s.charAt(r) - 'a';
            if (sCount[c] == pCount[c]) match--;
            sCount[c]++;
            if (sCount[c] == pCount[c]) match++;

            if (match == 26) res.add(l);
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string} p
   * @return {number[]}
   */
  findAnagrams(s: string, p: string): number[] {
    const n = s.length,
      m = p.length;
    if (m > n) return [];

    const pCount: number[] = new Array(26).fill(0);
    const sCount: number[] = new Array(26).fill(0);

    for (let i = 0; i < m; i++) {
      pCount[p.charCodeAt(i) - 97]++;
      sCount[s.charCodeAt(i) - 97]++;
    }

    let match = 0;
    for (let i = 0; i < 26; i++) {
      if (pCount[i] === sCount[i]) match++;
    }

    const res: number[] = [];
    if (match === 26) res.push(0);

    let l = 0;
    for (let r = m; r < n; r++) {
      let c = s.charCodeAt(l) - 97;
      if (sCount[c] === pCount[c]) match--;
      sCount[c]--;
      l++;
      if (sCount[c] === pCount[c]) match++;

      c = s.charCodeAt(r) - 97;
      if (sCount[c] === pCount[c]) match--;
      sCount[c]++;
      if (sCount[c] === pCount[c]) match++;

      if (match === 26) res.push(l);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(1)$ since we have at most $26$ different characters.

> Where $n$ is the length of the string $s$ and $m$ is the length of the string $p$.

## Common Pitfalls

### Forgetting Edge Case When Pattern is Longer Than String

If the pattern `p` is longer than the string `s`, there cannot be any anagrams. Failing to handle this edge case at the start can lead to index out of bounds errors or incorrect empty results being returned for the wrong reason.

### Incorrect Window Size Management

When sliding the window, it is easy to make off-by-one errors with the window boundaries. The window must always be exactly `len(p)` characters wide. Adding a character before removing one, or vice versa, can temporarily create windows of incorrect size and lead to false matches.

### Inefficient Frequency Comparison

Comparing two frequency arrays or maps after every window slide takes O(26) or O(k) time where k is the alphabet size. While this is technically constant, it adds overhead. The optimal approach tracks how many character counts currently match between the window and pattern, updating this count incrementally as characters enter and leave the window.
