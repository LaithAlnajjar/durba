## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Dynamic Programming** - Both top-down (memoization) and bottom-up approaches for optimization problems
- **Hash Sets** - Efficient O(1) lookup for dictionary word matching
- **String Manipulation** - Substring extraction and comparison
- **Trie Data Structure** - Prefix tree for efficient word matching (used in optimized solutions)
- **Recursion with Memoization** - Avoiding redundant computation in recursive solutions

## 1. Recursion (May Exceed Time Limit)

### Intuition

At each position in the string, we have two choices: either skip the current character (counting it as extra), or try to match a dictionary word starting at this position. If a word matches, we can jump past it without counting those characters as extra.

This recursive approach explores all possibilities. For each index, we take the minimum of skipping one character versus matching any dictionary word that starts at that index.

### Algorithm

1. Convert the dictionary to a set for O(1) lookups.
2. Define a recursive function `dfs(i)` that returns the minimum extra characters from index `i` to the end:
   - If `i == len(s)`, return `0` (no characters left).
   - Start with `res = 1 + dfs(i + 1)` (skip current character).
   - For each ending index `j` from `i` to `len(s) - 1`:
     - If `s[i:j+1]` is in the dictionary, update `res = min(res, dfs(j + 1))`.
   - Return `res`.
3. Return `dfs(0)`.

::tabs-start

```python
class Solution:
    def minExtraChar(self, s: str, dictionary: List[str]) -> int:
        words = set(dictionary)

        def dfs(i):
            if i == len(s):
                return 0

            res = 1 + dfs(i + 1)
            for j in range(i, len(s)):
                if s[i:j + 1] in words:
                    res = min(res, dfs(j + 1))

            return res

        return dfs(0)
```

```java
public class Solution {
    public int minExtraChar(String s, String[] dictionary) {
        Set<String> words = new HashSet<>();
        for (String word : dictionary) {
            words.add(word);
        }
        return dfs(0, s, words);
    }

    private int dfs(int i, String s, Set<String> words) {
        if (i == s.length()) {
            return 0;
        }

        int res = 1 + dfs(i + 1, s, words);
        for (int j = i; j < s.length(); j++) {
            if (words.contains(s.substring(i, j + 1))) {
                res = Math.min(res, dfs(j + 1, s, words));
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
   * @param {string[]} dictionary
   * @return {number}
   */
  minExtraChar(s: string, dictionary: string[]): number {
    const words = new Set<string>(dictionary);

    const dfs = (i: number): number => {
      if (i === s.length) {
        return 0;
      }

      let res = 1 + dfs(i + 1);
      for (let j = i; j < s.length; j++) {
        if (words.has(s.slice(i, j + 1))) {
          res = Math.min(res, dfs(j + 1));
        }
      }

      return res;
    };

    return dfs(0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * 2 ^ n + m * k)$
- Space complexity: $O(n + m * k)$

> Where $n$ is the length of the string $s$, $m$ is the number of words in the dictionary, and $k$ is the average length of a word in the dictionary.

## 2. Dynamic Programming (Top-Down) Using Hash Set

### Intuition

The recursive solution has overlapping subproblems since we may compute the answer for the same index multiple times. Memoization stores results so each subproblem is solved only once.

Using a hash set for the dictionary allows efficient substring lookups. The memoization table `dp[i]` stores the minimum extra characters from index `i` onward.

### Algorithm

1. Convert the dictionary to a set for O(1) lookups.
2. Initialize `dp` with `dp[len(s)] = 0` as the base case.
3. Define `dfs(i)`:
   - If `i` is already in `dp`, return `dp[i]`.
   - Start with `res = 1 + dfs(i + 1)`.
   - For each `j` from `i` to `len(s) - 1`, if `s[i:j+1]` is in the set, update `res = min(res, dfs(j + 1))`.
   - Store and return `dp[i] = res`.
4. Return `dfs(0)`.

::tabs-start

```python
class Solution:
    def minExtraChar(self, s: str, dictionary: List[str]) -> int:
        words = set(dictionary)
        dp = {len(s): 0}

        def dfs(i):
            if i in dp:
                return dp[i]
            res = 1 + dfs(i + 1)
            for j in range(i, len(s)):
                if s[i:j + 1] in words:
                    res = min(res, dfs(j + 1))
            dp[i] = res
            return res

        return dfs(0)
```

```java
public class Solution {
    public int minExtraChar(String s, String[] dictionary) {
        Set<String> words = new HashSet<>(Arrays.asList(dictionary));
        int n = s.length();
        int[] dp = new int[n + 1];
        Arrays.fill(dp, -1);
        dp[n] = 0;

        return dfs(0, s, words, dp);
    }

    private int dfs(int i, String s, Set<String> words, int[] dp) {
        if (dp[i] != -1) return dp[i];
        int res = 1 + dfs(i + 1, s, words, dp);
        for (int j = i; j < s.length(); j++) {
            if (words.contains(s.substring(i, j + 1))) {
                res = Math.min(res, dfs(j + 1, s, words, dp));
            }
        }
        dp[i] = res;
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string[]} dictionary
   * @return {number}
   */
  minExtraChar(s: string, dictionary: string[]): number {
    const words = new Set<string>(dictionary);
    const n = s.length;
    const dp: number[] = new Array(n + 1).fill(-1);
    dp[n] = 0;

    const dfs = (i: number): number => {
      if (dp[i] !== -1) return dp[i];
      let res = 1 + dfs(i + 1);
      for (let j = i; j < n; j++) {
        if (words.has(s.slice(i, j + 1))) {
          res = Math.min(res, dfs(j + 1));
        }
      }
      dp[i] = res;
      return res;
    };

    return dfs(0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 3 + m * k)$
- Space complexity: $O(n + m * k)$

> Where $n$ is the length of the string $s$, $m$ is the number of words in the dictionary, and $k$ is the average length of a word in the dictionary.

## 3. Dynamic Programming (Bottom-Up) Using Hash Set

### Intuition

Instead of recursion with memoization, we can fill the DP table iteratively from right to left. `dp[i]` represents the minimum extra characters when starting from index `i`. Since `dp[i]` depends on `dp[j+1]` for `j >= i`, processing from right to left ensures all dependencies are resolved.

### Algorithm

1. Convert the dictionary to a set.
2. Create an array `dp` of size `n + 1`, initialized to `0`.
3. For `i` from `n - 1` down to `0`:
   - Set `dp[i] = 1 + dp[i + 1]` (skip current character).
   - For each `j` from `i` to `n - 1`, if `s[i:j+1]` is in the set, update `dp[i] = min(dp[i], dp[j + 1])`.
4. Return `dp[0]`.

::tabs-start

```python
class Solution:
    def minExtraChar(self, s: str, dictionary: List[str]) -> int:
        words = set(dictionary)
        n = len(s)
        dp = [0] * (n + 1)

        for i in range(n - 1, -1, -1):
            dp[i] = 1 + dp[i + 1]
            for j in range(i, n):
                if s[i:j + 1] in words:
                    dp[i] = min(dp[i], dp[j + 1])
        return dp[0]
```

```java
public class Solution {
    public int minExtraChar(String s, String[] dictionary) {
        Set<String> words = new HashSet<>(Arrays.asList(dictionary));
        int n = s.length();
        int[] dp = new int[n + 1];

        for (int i = n - 1; i >= 0; i--) {
            dp[i] = 1 + dp[i + 1];
            for (int j = i; j < n; j++) {
                if (words.contains(s.substring(i, j + 1))) {
                    dp[i] = Math.min(dp[i], dp[j + 1]);
                }
            }
        }
        return dp[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string[]} dictionary
   * @return {number}
   */
  minExtraChar(s: string, dictionary: string[]): number {
    const words = new Set<string>(dictionary);
    const n = s.length;
    const dp: number[] = new Array(n + 1).fill(0);

    for (let i = n - 1; i >= 0; i--) {
      dp[i] = 1 + dp[i + 1];
      for (let j = i; j < n; j++) {
        if (words.has(s.slice(i, j + 1))) {
          dp[i] = Math.min(dp[i], dp[j + 1]);
        }
      }
    }
    return dp[0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 3 + m * k)$
- Space complexity: $O(n + m * k)$

> Where $n$ is the length of the string $s$, $m$ is the number of words in the dictionary, and $k$ is the average length of a word in the dictionary.

## 4. Dynamic Programming (Top-Down)

### Intuition

Instead of checking all substrings against a hash set, we can iterate through dictionary words directly. For each position, we check if any dictionary word matches starting at that position. This can be faster when the dictionary is small relative to the string length.

### Algorithm

1. Initialize `dp` with `dp[len(s)] = 0`.
2. Define `dfs(i)`:
   - If `i` is in `dp`, return `dp[i]`.
   - Start with `res = 1 + dfs(i + 1)`.
   - For each `word` in the dictionary:
     - If `i + len(word) <= len(s)` and `s[i:i+len(word)] == word`, update `res = min(res, dfs(i + len(word)))`.
   - Store and return `dp[i] = res`.
3. Return `dfs(0)`.

::tabs-start

```python
class Solution:
    def minExtraChar(self, s: str, dictionary: List[str]) -> int:
        dp = {len(s) : 0}

        def dfs(i):
            if i in dp:
                return dp[i]

            res = 1 + dfs(i + 1)
            for word in dictionary:
                if i + len(word) > len(s):
                    continue

                flag = True
                for j in range(len(word)):
                    if s[i + j] != word[j]:
                        flag = False
                        break
                if flag:
                    res = min(res, dfs(i + len(word)))

            dp[i] = res
            return res

        return dfs(0)
```

```java
public class Solution {
    public int minExtraChar(String s, String[] dictionary) {
        Map<Integer, Integer> dp = new HashMap<>();
        dp.put(s.length(), 0);
        return dfs(0, s, dictionary, dp);
    }

    private int dfs(int i, String s, String[] dictionary, Map<Integer, Integer> dp) {
        if (dp.containsKey(i)) {
            return dp.get(i);
        }

        int res = 1 + dfs(i + 1, s, dictionary, dp);
        for (String word : dictionary) {
            if (i + word.length() > s.length()) continue;

            boolean flag = true;
            for (int j = 0; j < word.length(); j++) {
                if (s.charAt(i + j) != word.charAt(j)) {
                    flag = false;
                    break;
                }
            }
            if (flag) {
                res = Math.min(res, dfs(i + word.length(), s, dictionary, dp));
            }
        }
        dp.put(i, res);
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string[]} dictionary
   * @return {number}
   */
  minExtraChar(s: string, dictionary: string[]): number {
    const dp = new Map<number, number>();
    dp.set(s.length, 0);

    const dfs = (i: number): number => {
      if (dp.has(i)) return dp.get(i)!;

      let res = 1 + dfs(i + 1);
      for (const word of dictionary) {
        if (i + word.length > s.length) continue;

        let flag = true;
        for (let j = 0; j < word.length; j++) {
          if (s[i + j] !== word[j]) {
            flag = false;
            break;
          }
        }
        if (flag) {
          res = Math.min(res, dfs(i + word.length));
        }
      }
      dp.set(i, res);
      return res;
    };

    return dfs(0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m * k)$
- Space complexity: $O(n)$

> Where $n$ is the length of the string $s$, $m$ is the number of words in the dictionary, and $k$ is the average length of a word in the dictionary.

## 5. Dynamic Programming (Bottom-Up)

### Intuition

This is the iterative version of the previous approach, iterating through dictionary words at each position rather than checking all possible substrings. It avoids recursion overhead while maintaining the same logic.

### Algorithm

1. Create an array `dp` of size `n + 1`, initialized to `0`.
2. For `i` from `n - 1` down to `0`:
   - Set `dp[i] = 1 + dp[i + 1]`.
   - For each `word` in the dictionary:
     - If `i + len(word) <= n` and `s[i:i+len(word)] == word`, update `dp[i] = min(dp[i], dp[i + len(word)])`.
3. Return `dp[0]`.

::tabs-start

```python
class Solution:
    def minExtraChar(self, s: str, dictionary: List[str]) -> int:
        n = len(s)
        dp = [0] * (n + 1)

        for i in range(n - 1, -1, -1):
            dp[i] = 1 + dp[i + 1]
            for word in dictionary:
                if i + len(word) <= n and s[i:i + len(word)] == word:
                    dp[i] = min(dp[i], dp[i + len(word)])

        return dp[0]
```

```java
public class Solution {
    public int minExtraChar(String s, String[] dictionary) {
        int n = s.length();
        int[] dp = new int[n + 1];

        for (int i = n - 1; i >= 0; i--) {
            dp[i] = 1 + dp[i + 1];
            for (String word : dictionary) {
                if (i + word.length() <= n && s.startsWith(word, i)) {
                    dp[i] = Math.min(dp[i], dp[i + word.length()]);
                }
            }
        }

        return dp[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {string[]} dictionary
   * @return {number}
   */
  minExtraChar(s: string, dictionary: string[]): number {
    const n = s.length;
    const dp: number[] = new Array(n + 1).fill(0);

    for (let i = n - 1; i >= 0; i--) {
      dp[i] = 1 + dp[i + 1];
      for (const word of dictionary) {
        if (i + word.length <= n && s.slice(i, i + word.length) === word) {
          dp[i] = Math.min(dp[i], dp[i + word.length]);
        }
      }
    }

    return dp[0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m * k)$
- Space complexity: $O(n)$

> Where $n$ is the length of the string $s$, $m$ is the number of words in the dictionary, and $k$ is the average length of a word in the dictionary.

## 6. Dynamic Programming (Top-Down) Using Trie

### Intuition

A Trie (prefix tree) allows efficient prefix matching. Instead of checking each dictionary word independently, we traverse the Trie character by character. If we hit a dead end (no child for the current character), we stop early. This is faster than checking each word when there are many dictionary words sharing common prefixes.

### Algorithm

1. Build a Trie from all dictionary words.
2. Initialize `dp` with `dp[len(s)] = 0`.
3. Define `dfs(i)`:
   - If `i` is in `dp`, return `dp[i]`.
   - Start with `res = 1 + dfs(i + 1)`.
   - Traverse the Trie starting from the `root`:
     - For `j` from `i` to `len(s) - 1`:
       - If `s[j]` is not a child of the current node, break.
       - Move to the child node.
       - If this node marks the end of a word, update `res = min(res, dfs(j + 1))`.
   - Store and return `dp[i] = res`.
4. Return `dfs(0)`.

::tabs-start

```python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.isWord = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def addWord(self, word):
        curr = self.root
        for c in word:
            if c not in curr.children:
                curr.children[c] = TrieNode()
            curr = curr.children[c]
        curr.isWord = True

class Solution:
    def minExtraChar(self, s: str, dictionary: List[str]) -> int:
        trie = Trie()
        for w in dictionary:
            trie.addWord(w)

        dp = {len(s): 0}

        def dfs(i):
            if i in dp:
                return dp[i]
            res = 1 + dfs(i + 1)
            curr = trie.root
            for j in range(i, len(s)):
                if s[j] not in curr.children:
                    break
                curr = curr.children[s[j]]
                if curr.isWord:
                    res = min(res, dfs(j + 1))

            dp[i] = res
            return res

        return dfs(0)
```

```java
class TrieNode {
    TrieNode[] children;
    boolean isWord;

    TrieNode() {
        children = new TrieNode[26];
        isWord = false;
    }
}

class Trie {
    TrieNode root;

    Trie() {
        root = new TrieNode();
    }

    void addWord(String word) {
        TrieNode curr = root;
        for (char c : word.toCharArray()) {
            if (curr.children[c - 'a'] == null) {
                curr.children[c - 'a'] = new TrieNode();
            }
            curr = curr.children[c - 'a'];
        }
        curr.isWord = true;
    }
}

public class Solution {
    public int minExtraChar(String s, String[] dictionary) {
        Trie trie = new Trie();
        for (String word : dictionary) {
            trie.addWord(word);
        }

        int[] dp = new int[s.length() + 1];
        Arrays.fill(dp, -1);

        return dfs(0, s, trie, dp);
    }

    private int dfs(int i, String s, Trie trie, int[] dp) {
        if (i == s.length()) return 0;
        if (dp[i] != -1) return dp[i];

        int res = 1 + dfs(i + 1, s, trie, dp);
        TrieNode curr = trie.root;

        for (int j = i; j < s.length(); j++) {
            if (curr.children[s.charAt(j) - 'a'] == null) break;
            curr = curr.children[s.charAt(j) - 'a'];
            if (curr.isWord) {
                res = Math.min(res, dfs(j + 1, s, trie, dp));
            }
        }

        dp[i] = res;
        return res;
    }
}
```

```typescript
class TrieNode {
  children: { [key: string]: TrieNode };
  isWord: boolean;

  constructor() {
    this.children = {};
    this.isWord = false;
  }
}

class Trie {
  root: TrieNode;

  constructor() {
    this.root = new TrieNode();
  }

  /**
   * @param {string} word
   * @return {void}
   */
  addWord(word: string): void {
    let curr = this.root;
    for (const c of word) {
      if (!curr.children[c]) {
        curr.children[c] = new TrieNode();
      }
      curr = curr.children[c];
    }
    curr.isWord = true;
  }
}

class Solution {
  /**
   * @param {string} s
   * @param {string[]} dictionary
   * @return {number}
   */
  minExtraChar(s: string, dictionary: string[]): number {
    const trie = new Trie();
    for (const word of dictionary) {
      trie.addWord(word);
    }

    const dp: number[] = Array(s.length + 1).fill(-1);

    const dfs = (i: number): number => {
      if (i === s.length) return 0;
      if (dp[i] !== -1) return dp[i];

      let res = 1 + dfs(i + 1);
      let curr = trie.root;

      for (let j = i; j < s.length; j++) {
        if (!curr.children[s[j]]) break;
        curr = curr.children[s[j]];
        if (curr.isWord) {
          res = Math.min(res, dfs(j + 1));
        }
      }

      dp[i] = res;
      return res;
    };

    return dfs(0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2 + m * k)$
- Space complexity: $O(n + m * k)$

> Where $n$ is the length of the string $s$, $m$ is the number of words in the dictionary, and $k$ is the average length of a word in the dictionary.

## 7. Dynamic Programming (Bottom-Up) Using Trie

### Intuition

This combines the bottom-up DP approach with Trie-based matching. We iterate from right to left, and at each position, we traverse the Trie to find all dictionary words that start at that position. The Trie allows early termination when no dictionary word can match the current prefix.

### Algorithm

1. Build a Trie from all dictionary words.
2. Create an array `dp` of size `n + 1`, initialized to `0`.
3. For `i` from `n - 1` down to `0`:
   - Set `dp[i] = 1 + dp[i + 1]`.
   - Start at the Trie `root` and traverse:
     - For `j` from `i` to `n - 1`:
       - If `s[j]` is not a child, break.
       - Move to the child node.
       - If this node marks a word end, update `dp[i] = min(dp[i], dp[j + 1])`.
4. Return `dp[0]`.

::tabs-start

```python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.isWord = False

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def addWord(self, word):
        curr = self.root
        for c in word:
            if c not in curr.children:
                curr.children[c] = TrieNode()
            curr = curr.children[c]
        curr.isWord = True

class Solution:
    def minExtraChar(self, s: str, dictionary: List[str]) -> int:
        trie = Trie()
        for w in dictionary:
            trie.addWord(w)

        n = len(s)
        dp = [0] * (n + 1)

        for i in range(n - 1, -1, -1):
            dp[i] = 1 + dp[i + 1]
            curr = trie.root
            for j in range(i, n):
                if s[j] not in curr.children:
                    break
                curr = curr.children[s[j]]
                if curr.isWord:
                    dp[i] = min(dp[i], dp[j + 1])

        return dp[0]
```

```java
class TrieNode {
    TrieNode[] children;
    boolean isWord;

    TrieNode() {
        children = new TrieNode[26];
        isWord = false;
    }
}

class Trie {
    TrieNode root;

    Trie() {
        root = new TrieNode();
    }

    void addWord(String word) {
        TrieNode curr = root;
        for (char c : word.toCharArray()) {
            if (curr.children[c - 'a'] == null) {
                curr.children[c - 'a'] = new TrieNode();
            }
            curr = curr.children[c - 'a'];
        }
        curr.isWord = true;
    }
}

public class Solution {
    public int minExtraChar(String s, String[] dictionary) {
        Trie trie = new Trie();
        for (String word : dictionary) {
            trie.addWord(word);
        }

        int n = s.length();
        int[] dp = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            dp[i] = 1 + dp[i + 1];
            TrieNode curr = trie.root;

            for (int j = i; j < n; j++) {
                if (curr.children[s.charAt(j) - 'a'] == null) break;
                curr = curr.children[s.charAt(j) - 'a'];
                if (curr.isWord) {
                    dp[i] = Math.min(dp[i], dp[j + 1]);
                }
            }
        }

        return dp[0];
    }
}
```

```typescript
class TrieNode {
  children: { [key: string]: TrieNode };
  isWord: boolean;

  constructor() {
    this.children = {};
    this.isWord = false;
  }
}

class Trie {
  root: TrieNode;

  constructor() {
    this.root = new TrieNode();
  }

  /**
   * @param {string} word
   * @return {void}
   */
  addWord(word: string): void {
    let curr = this.root;
    for (const c of word) {
      if (!curr.children[c]) {
        curr.children[c] = new TrieNode();
      }
      curr = curr.children[c];
    }
    curr.isWord = true;
  }
}

class Solution {
  /**
   * @param {string} s
   * @param {string[]} dictionary
   * @return {number}
   */
  minExtraChar(s: string, dictionary: string[]): number {
    const trie = new Trie();
    for (const word of dictionary) {
      trie.addWord(word);
    }

    const n = s.length;
    const dp = new Int32Array(n + 1);
    for (let i = n - 1; i >= 0; i--) {
      dp[i] = 1 + dp[i + 1];
      let curr = trie.root;

      for (let j = i; j < n; j++) {
        if (!curr.children[s[j]]) break;
        curr = curr.children[s[j]];
        if (curr.isWord) {
          dp[i] = Math.min(dp[i], dp[j + 1]);
        }
      }
    }

    return dp[0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2 + m * k)$
- Space complexity: $O(n + m * k)$

> Where $n$ is the length of the string $s$, $m$ is the number of words in the dictionary, and $k$ is the average length of a word in the dictionary.

## Common Pitfalls

### Off-By-One Errors in Substring Boundaries

When checking if `s[i:j+1]` matches a dictionary word, getting the indices wrong is a common mistake. In Python, `s[i:j]` excludes index `j`, so you need `s[i:j+1]` to include the character at position `j`. Similarly, when jumping to the next position after a match, you should move to `j+1`, not `j`.

### Not Considering the Skip-Character Option

At each position, you must always consider the option of skipping the current character (counting it as extra) with cost `1 + dp[i+1]`. If you only check dictionary matches without this fallback, positions where no dictionary word starts will cause incorrect results or infinite loops.

### Inefficient Substring Matching Without Memoization or Trie

The naive approach of checking all possible substrings against the dictionary for every position leads to exponential time complexity. Without memoization, the same subproblems are solved repeatedly. For large inputs, either use dynamic programming with memoization or build a Trie to efficiently find all dictionary words starting at each position.
