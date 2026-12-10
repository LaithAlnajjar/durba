## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Trie (Prefix Tree)** - A tree-like data structure used for efficient storage and retrieval of strings
- **Depth-First Search (DFS)** - Used to traverse the Trie when encountering wildcard characters
- **Recursion** - The DFS approach uses recursive calls to explore all possible character matches for wildcards

## 1. Brute Force

### Intuition

The simplest way to solve this problem is to **store all words as-is** and check every stored word during search.

When searching:

- If the lengths don't match → it can't be a match.
- Compare characters one by one:
  - Exact match is required **unless** the search character is `.`
  - `.` acts as a **wildcard** and can match **any character**.

This approach works because the constraints are small enough, but it is **not efficient** for large datasets.

### Algorithm

**Data Structure**

- Maintain a list to store all added words.

**addWord(word)**

1. Append the word to the list.

**search(word)**

1. Loop through every stored word:
   - Skip if lengths differ.
2. Compare characters index by index:
   - If characters match → continue.
   - If search character is `.` → treat as match.
   - Otherwise → stop checking this word.
3. If all characters match → return `true`.
4. If no word matches → return `false`.

::tabs-start

```python
class WordDictionary:

    def __init__(self):
        self.store = []

    def addWord(self, word: str) -> None:
        self.store.append(word)

    def search(self, word: str) -> bool:
        for w in self.store:
            if len(w) != len(word):
                continue
            i = 0
            while i < len(w):
                if w[i] == word[i] or word[i] == '.':
                    i += 1
                else:
                    break
            if i == len(w):
                return True
        return False
```

```java
public class WordDictionary {

    private List<String> store;

    public WordDictionary() {
        store = new ArrayList<>();
    }

    public void addWord(String word) {
        store.add(word);
    }

    public boolean search(String word) {
        for (String w : store) {
            if (w.length() != word.length()) continue;
            int i = 0;
            while (i < w.length()) {
                if (w.charAt(i) == word.charAt(i) ||
                    word.charAt(i) == '.') {
                    i++;
                } else {
                    break;
                }
            }
            if (i == w.length()) {
                return true;
            }
        }
        return false;
    }
}
```

```typescript
class WordDictionary {
  private store: string[];

  constructor() {
    this.store = [];
  }

  /**
   * @param {string} word
   * @return {void}
   */
  addWord(word: string): void {
    this.store.push(word);
  }

  /**
   * @param {string} word
   * @return {boolean}
   */
  search(word: string): boolean {
    for (let w of this.store) {
      if (w.length !== word.length) continue;
      let i = 0;
      while (i < w.length) {
        if (w[i] === word[i] || word[i] === '.') {
          i++;
        } else {
          break;
        }
      }
      if (i === w.length) {
        return true;
      }
    }
    return false;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - C++: $O(n)$ amortized for $addWord()$, since `store.push_back(word)` copies the string.
  - Python, Java, JavaScript, C#, Go, Kotlin, Swift, Rust: $O(1)$ amortized for $addWord()$, since adding a word does not copy its characters.
  - All languages: $O(m * n)$ for $search()$.
- Space complexity: $O(m * n)$

> Where $m$ is the number of words added and $n$ is the length of the string.

## 2. Depth First Search (Trie)

::tabs-start

```python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.word = False

class WordDictionary:
    def __init__(self):
        self.root = TrieNode()

    def addWord(self, word: str) -> None:
        cur = self.root
        for c in word:
            if c not in cur.children:
                cur.children[c] = TrieNode()
            cur = cur.children[c]
        cur.word = True

    def search(self, word: str) -> bool:
        def dfs(j, root):
            cur = root

            for i in range(j, len(word)):
                c = word[i]
                if c == ".":
                    for child in cur.children.values():
                        if dfs(i + 1, child):
                            return True
                    return False
                else:
                    if c not in cur.children:
                        return False
                    cur = cur.children[c]
            return cur.word

        return dfs(0, self.root)
```

```java
public class TrieNode {

    TrieNode[] children;
    boolean word;

    public TrieNode() {
        children = new TrieNode[26];
        word = false;
    }
}

public class WordDictionary {

    private TrieNode root;

    public WordDictionary() {
        root = new TrieNode();
    }

    public void addWord(String word) {
        TrieNode cur = root;
        for (char c : word.toCharArray()) {
            if (cur.children[c - 'a'] == null) {
                cur.children[c - 'a'] = new TrieNode();
            }
            cur = cur.children[c - 'a'];
        }
        cur.word = true;
    }

    public boolean search(String word) {
        return dfs(word, 0, root);
    }

    private boolean dfs(String word, int j, TrieNode root) {
        TrieNode cur = root;

        for (int i = j; i < word.length(); i++) {
            char c = word.charAt(i);
            if (c == '.') {
                for (TrieNode child : cur.children) {
                    if (child != null && dfs(word, i + 1, child)) {
                        return true;
                    }
                }
                return false;
            } else {
                if (cur.children[c - 'a'] == null) {
                    return false;
                }
                cur = cur.children[c - 'a'];
            }
        }
        return cur.word;
    }
}
```

```typescript
class TrieNode {
  children: (TrieNode | null)[];
  word: boolean;

  constructor() {
    this.children = Array(26).fill(null);
    this.word = false;
  }
}

class WordDictionary {
  private root: TrieNode;

  constructor() {
    this.root = new TrieNode();
  }

  /**
   * @param {string} c
   * @return {number}
   */
  getIndex(c: string): number {
    return c.charCodeAt(0) - 'a'.charCodeAt(0);
  }

  /**
   * @param {string} word
   * @return {void}
   */
  addWord(word: string): void {
    let cur = this.root;
    for (const c of word) {
      const idx = this.getIndex(c);
      if (cur.children[idx] === null) {
        cur.children[idx] = new TrieNode();
      }
      cur = cur.children[idx]!;
    }
    cur.word = true;
  }

  /**
   * @param {string} word
   * @return {boolean}
   */
  search(word: string): boolean {
    return this.dfs(word, 0, this.root);
  }

  /**
   * @param {string} word
   * @param {number} j
   * @param {TrieNode} root
   * @return {boolean}
   */
  dfs(word: string, j: number, root: TrieNode): boolean {
    let cur = root;

    for (let i = j; i < word.length; i++) {
      const c = word[i];
      if (c === '.') {
        for (const child of cur.children) {
          if (child !== null && this.dfs(word, i + 1, child)) {
            return true;
          }
        }
        return false;
      } else {
        const idx = this.getIndex(c);
        if (cur.children[idx] === null) {
          return false;
        }
        cur = cur.children[idx]!;
      }
    }
    return cur.word;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ for $addWord()$, $O(n)$ for $search()$.
- Space complexity: $O(t + n)$

> Where $n$ is the length of the string and $t$ is the total number of TrieNodes created in the Trie.

## Common Pitfalls

### Returning True at Any Node Instead of Word-End Nodes

When the search reaches the end of the pattern, you must check if the current node marks the end of a valid word, not just that the node exists. A prefix match is not the same as a word match.

```python
# Wrong - returns True for any prefix match
def dfs(j, root):
    # ... traversal logic ...
    return True  # Incorrect: "app" would match if "apple" was added

# Correct - check if current node is end of word
def dfs(j, root):
    # ... traversal logic ...
    return cur.word  # Only True if a complete word ends here
```

### Not Exploring All Children for Wildcard

When encountering a `.` wildcard, you must try all possible children nodes. A common mistake is returning after the first child or not iterating through all 26 possible characters.

```python
# Wrong - only checks first child
if c == ".":
    if cur.children and dfs(i + 1, list(cur.children.values())[0]):
        return True

# Correct - must try ALL children
if c == ".":
    for child in cur.children.values():
        if dfs(i + 1, child):
            return True
    return False
```

### Confusing Node Existence with Word Existence

When a character is not found in the Trie, return False immediately. However, when using wildcards, absence of any children should also return False, but only after checking all possibilities.

```python
# Pattern: handle missing paths correctly
if c == ".":
    for child in cur.children.values():
        if child is not None and dfs(i + 1, child):
            return True
    return False  # No valid path found
else:
    if c not in cur.children:
        return False  # Character path doesn't exist
    cur = cur.children[c]
```
