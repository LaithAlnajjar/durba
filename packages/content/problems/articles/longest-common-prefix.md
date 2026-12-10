## Prerequisites

Before attempting this problem, you should be comfortable with:

- **String Manipulation** - Comparing characters, extracting substrings, and iterating through strings
- **Sorting** - Understanding lexicographic string ordering for the sorting approach
- **Trie Data Structure** - Building and traversing a prefix tree for the optimal solution

## 1. Horizontal Scanning

### Intuition

Start with the first string as the initial prefix candidate. Then compare it with each subsequent string, shrinking the prefix to match only the common portion. After processing all strings, what remains is the longest common prefix. The prefix can only shrink or stay the same as we go through more strings.

### Algorithm

1. Initialize `prefix` as the first string in the array.
2. For each subsequent string, compare characters one by one with the current prefix.
3. Find the index `j` where characters stop matching (or we run out of characters in either string).
4. Truncate `prefix` to include only characters from index `0` to `j-1`.
5. After processing all strings, return the remaining prefix.

::tabs-start

```python
class Solution:
    def longestCommonPrefix(self, strs: List[str]) -> str:
        prefix = strs[0]
        for i in range(1, len(strs)):
            j = 0
            while j < min(len(prefix), len(strs[i])):
                if prefix[j] != strs[i][j]:
                    break
                j += 1
            prefix = prefix[:j]
        return prefix
```

```java
public class Solution {
    public String longestCommonPrefix(String[] strs) {
        String prefix = strs[0];
        for (int i = 1; i < strs.length; i++) {
            int j = 0;
            while (j < Math.min(prefix.length(), strs[i].length())) {
                if (prefix.charAt(j) != strs[i].charAt(j)) {
                    break;
                }
                j++;
            }
            prefix = prefix.substring(0, j);
        }
        return prefix;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} strs
   * @return {string}
   */
  longestCommonPrefix(strs: string[]): string {
    let prefix = strs[0];
    for (let i = 1; i < strs.length; i++) {
      let j = 0;
      while (j < Math.min(prefix.length, strs[i].length)) {
        if (prefix[j] !== strs[i][j]) {
          break;
        }
        j++;
      }
      prefix = prefix.slice(0, j);
    }
    return prefix;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m)$
- Space complexity: $O(1)$

> Where $n$ is the length of the shortest string and $m$ is the number of strings.

## 2. Vertical Scanning

### Intuition

Instead of comparing entire strings horizontally, we can compare characters column by column across all strings. Check if all strings have the same character at position `0`, then position `1`, and so on. The moment we find a mismatch or reach the end of any string, we've found where the common prefix ends.

### Algorithm

1. Iterate through character positions starting from index `0`.
2. At each position `i`, check the character in the first string.
3. Compare this character against position `i` in every other string.
4. If any string is too short or has a different character, return the prefix up to index `i-1`.
5. If we complete the loop without returning, the entire first string is the common prefix.

::tabs-start

```python
class Solution:
    def longestCommonPrefix(self, strs: List[str]) -> str:
        for i in range(len(strs[0])):
            for s in strs:
                if i == len(s) or s[i] != strs[0][i]:
                    return s[:i]
        return strs[0]
```

```java
public class Solution {
    public String longestCommonPrefix(String[] strs) {
        for (int i = 0; i < strs[0].length(); i++) {
            for (String s : strs) {
                if (i == s.length() || s.charAt(i) != strs[0].charAt(i)) {
                    return s.substring(0, i);
                }
            }
        }
        return strs[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} strs
   * @return {string}
   */
  longestCommonPrefix(strs: string[]): string {
    for (let i = 0; i < strs[0].length; i++) {
      for (let s of strs) {
        if (i === s.length || s[i] !== strs[0][i]) {
          return s.slice(0, i);
        }
      }
    }
    return strs[0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m)$
- Space complexity: $O(1)$ since we did not use extra space.

> Where $n$ is the length of the shortest string and $m$ is the number of strings.

## 3. Sorting

### Intuition

When strings are sorted lexicographically, the first and last strings in the sorted order are the most different from each other. If these two extremes share a common prefix, then all strings in between must also share that same prefix. So we only need to compare the first and last strings after sorting.

### Algorithm

1. If there's only one string, return it directly.
2. Sort the array of strings lexicographically.
3. Compare only the first and last strings in the sorted array.
4. Find the longest prefix they share by comparing characters one by one.
5. Return this prefix, which is guaranteed to be common to all strings.

::tabs-start

```python
class Solution:
    def longestCommonPrefix(self, strs: List[str]) -> str:
        if len(strs) == 1:
            return strs[0]

        strs = sorted(strs)
        for i in range(min(len(strs[0]), len(strs[-1]))):
            if strs[0][i] != strs[-1][i]:
                return strs[0][:i]
        return strs[0]
```

```java
public class Solution {
    public String longestCommonPrefix(String[] strs) {
        if (strs.length == 1) {
            return strs[0];
        }

        Arrays.sort(strs);
        int N = Math.min(strs[0].length(), strs[strs.length - 1].length());
        for (int i = 0; i < N; i++) {
            if (strs[0].charAt(i) != strs[strs.length - 1].charAt(i)) {
                return strs[0].substring(0, i);
            }
        }
        return strs[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} strs
   * @return {string}
   */
  longestCommonPrefix(strs: string[]): string {
    if (strs.length === 1) {
      return strs[0];
    }

    strs.sort();
    let N = Math.min(strs[0].length, strs[strs.length - 1].length);
    for (let i = 0; i < N; i++) {
      if (strs[0][i] !== strs[strs.length - 1][i]) {
        return strs[0].slice(0, i);
      }
    }
    return strs[0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m \log m)$
- Space complexity: $O(1)$ or $O(m)$ depending on the sorting algorithm.

> Where $n$ is the length of the longest string and $m$ is the number of strings.

## 4. Trie

### Intuition

A Trie naturally represents all prefixes. We insert the shortest string into the trie, then query each other string against it. For each string, we walk down the trie as far as characters match, tracking how deep we get. The minimum depth reached across all strings is the length of the longest common prefix.

### Algorithm

1. Find the shortest string and insert it into a Trie (this limits the trie size and ensures we don't go beyond what could be common).
2. Initialize `prefixLen` to the length of the shortest string.
3. For each string, traverse the trie while characters match, updating `prefixLen` to be the minimum of its current value and how far we matched.
4. After checking all strings, extract the first `prefixLen` characters from any string as the result.

::tabs-start

```python
class TrieNode:
    def __init__(self):
        self.children = {}

class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root
        for char in word:
            if char not in node.children:
                node.children[char] = TrieNode()
            node = node.children[char]

    def lcp(self, word: str, prefixLen: int) -> int:
        node = self.root
        for i in range(min(len(word), prefixLen)):
            if word[i] not in node.children:
                return i
            node = node.children[word[i]]
        return min(len(word), prefixLen)

class Solution:
    def longestCommonPrefix(self, strs: list[str]) -> str:
        if len(strs) == 1:
            return strs[0]

        mini = 0
        for i in range(1, len(strs)):
            if len(strs[mini]) > len(strs[i]):
                mini = i

        trie = Trie()
        trie.insert(strs[mini])
        prefixLen = len(strs[mini])
        for i in range(len(strs)):
            prefixLen = trie.lcp(strs[i], prefixLen)
        return strs[0][:prefixLen]
```

```java
class TrieNode {
    Map<Character, TrieNode> children = new HashMap<>();
}

class Trie {
    TrieNode root = new TrieNode();

    void insert(String word) {
        TrieNode node = root;
        for (char c : word.toCharArray()) {
            node.children.putIfAbsent(c, new TrieNode());
            node = node.children.get(c);
        }
    }

    int lcp(String word, int prefixLen) {
        TrieNode node = root;
        int i = 0;
        while (i < Math.min(word.length(), prefixLen)) {
            if (!node.children.containsKey(word.charAt(i))) {
                return i;
            }
            node = node.children.get(word.charAt(i));
            i++;
        }
        return Math.min(word.length(), prefixLen);
    }
}

public class Solution {
    public String longestCommonPrefix(String[] strs) {
        if (strs.length == 1) {
            return strs[0];
        }

        int mini = 0;
        for (int i = 1; i < strs.length; i++) {
            if (strs[mini].length() > strs[i].length()) {
                mini = i;
            }
        }

        Trie trie = new Trie();
        trie.insert(strs[mini]);
        int prefixLen = strs[mini].length();

        for (int i = 0; i < strs.length; i++) {
            prefixLen = trie.lcp(strs[i], prefixLen);
        }

        return strs[0].substring(0, prefixLen);
    }
}
```

```typescript
class TrieNode {
  children: { [key: string]: TrieNode };

  constructor() {
    this.children = {};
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
  insert(word: string): void {
    let node = this.root;
    for (let char of word) {
      if (!node.children[char]) {
        node.children[char] = new TrieNode();
      }
      node = node.children[char];
    }
  }

  /**
   * @param {string} word
   * @param {number} prefixLen
   * @return {number}
   */
  lcp(word: string, prefixLen: number): number {
    let node = this.root;
    let i = 0;
    while (i < Math.min(word.length, prefixLen)) {
      if (!node.children[word[i]]) {
        return i;
      }
      node = node.children[word[i]];
      i++;
    }
    return Math.min(word.length, prefixLen);
  }
}

class Solution {
  /**
   * @param {string[]} strs
   * @return {string}
   */
  longestCommonPrefix(strs: string[]): string {
    if (strs.length === 1) {
      return strs[0];
    }

    let mini = 0;
    for (let i = 1; i < strs.length; i++) {
      if (strs[mini].length > strs[i].length) {
        mini = i;
      }
    }

    const trie = new Trie();
    trie.insert(strs[mini]);
    let prefixLen = strs[mini].length;

    for (let i = 0; i < strs.length; i++) {
      prefixLen = trie.lcp(strs[i], prefixLen);
    }

    return strs[0].substring(0, prefixLen);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m)$
- Space complexity: $O(n)$

> Where $n$ is the length of the shortest string and $m$ is the number of strings.

## Common Pitfalls

### Not Handling Empty Strings in the Array

If any string in the input array is empty, the longest common prefix must be an empty string. Failing to check for this case before accessing characters can lead to index out of bounds errors.

### Accessing Characters Beyond String Length

When comparing characters at a given index, you must ensure the index is valid for all strings being compared. A common mistake is to iterate based on one string's length without checking if shorter strings have characters at that position.
