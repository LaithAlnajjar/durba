## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Tree Data Structures** - Understanding parent-child relationships and tree traversal
- **Hash Maps / Arrays for Children** - Storing and accessing child nodes efficiently
- **String Processing** - Character-by-character iteration and ASCII manipulation
- **Object-Oriented Design** - Creating classes with methods that maintain internal state

## 1. Prefix Tree (Array)

### Intuition

A **Prefix Tree (Trie)** is a tree-like data structure designed for **fast string operations**.

Each node represents a character, and paths from the root represent words.

- Common prefixes are **shared**, which saves space.
- Each node has **26 children** (for letters `a`-`z`), indexed directly using character positions.
- A boolean flag `endOfWord` tells us whether a complete word ends at that node.

Why Trie is useful:

- Searching words and prefixes is **O(length of word)**, not dependent on how many words exist.
- Ideal for problems involving **dictionary lookups**, **autocomplete**, and **prefix checks**.

### Algorithm

**Data Structure**

- Each node contains:
  - `children[26]`: array of child pointers (one for each letter)
  - `endOfWord`: marks completion of a word

**Insert(word)**

1. Start from the root.
2. For each character in the word:
   - Convert character to index (`c - 'a'`)
   - If the child node doesn’t exist, create it.
   - Move to the child.
3. After processing all characters, mark `endOfWord = true`.

**Search(word)**

1. Start from the root.
2. For each character:
   - Move to the corresponding child.
   - If missing, return `false`.
3. After traversal:
   - Return `true` only if `endOfWord` is `true`.

**StartsWith(prefix)**

1. Start from the root.
2. Traverse characters of the prefix.
3. If all characters exist in sequence, return `true`.
4. No need to check `endOfWord`.

::tabs-start

```python
class TrieNode:
    def __init__(self):
        self.children = [None] * 26
        self.endOfWord = False

class PrefixTree:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        cur = self.root
        for c in word:
            i = ord(c) - ord("a")
            if cur.children[i] == None:
                cur.children[i] = TrieNode()
            cur = cur.children[i]
        cur.endOfWord = True

    def search(self, word: str) -> bool:
        cur = self.root
        for c in word:
            i = ord(c) - ord("a")
            if cur.children[i] == None:
                return False
            cur = cur.children[i]
        return cur.endOfWord

    def startsWith(self, prefix: str) -> bool:
        cur = self.root
        for c in prefix:
            i = ord(c) - ord("a")
            if cur.children[i] == None:
                return False
            cur = cur.children[i]
        return True
```

```java
public class TrieNode {
    TrieNode[] children = new TrieNode[26];
    boolean endOfWord = false;
}

public class PrefixTree {
    private TrieNode root;

    public PrefixTree() {
        root = new TrieNode();
    }

    public void insert(String word) {
        TrieNode cur = root;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (cur.children[i] == null) {
                cur.children[i] = new TrieNode();
            }
            cur = cur.children[i];
        }
        cur.endOfWord = true;
    }

    public boolean search(String word) {
        TrieNode cur = root;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (cur.children[i] == null) {
                return false;
            }
            cur = cur.children[i];
        }
        return cur.endOfWord;
    }

    public boolean startsWith(String prefix) {
        TrieNode cur = root;
        for (char c : prefix.toCharArray()) {
            int i = c - 'a';
            if (cur.children[i] == null) {
                return false;
            }
            cur = cur.children[i];
        }
        return true;
    }
}
```

```typescript
class TrieNode {
  children: (TrieNode | null)[];
  endOfWord: boolean;

  constructor() {
    this.children = new Array(26).fill(null);
    this.endOfWord = false;
  }
}

class PrefixTree {
  private root: TrieNode;

  constructor() {
    this.root = new TrieNode();
  }

  /**
   * @param {string} word
   * @return {void}
   */
  insert(word: string): void {
    let cur = this.root;
    for (let c of word) {
      let i = c.charCodeAt(0) - 97;
      if (cur.children[i] === null) {
        cur.children[i] = new TrieNode();
      }
      cur = cur.children[i]!;
    }
    cur.endOfWord = true;
  }

  /**
   * @param {string} word
   * @return {boolean}
   */
  search(word: string): boolean {
    let cur = this.root;
    for (let c of word) {
      let i = c.charCodeAt(0) - 97;
      if (cur.children[i] === null) {
        return false;
      }
      cur = cur.children[i]!;
    }
    return cur.endOfWord;
  }

  /**
   * @param {string} prefix
   * @return {boolean}
   */
  startsWith(prefix: string): boolean {
    let cur = this.root;
    for (let c of prefix) {
      let i = c.charCodeAt(0) - 97;
      if (cur.children[i] === null) {
        return false;
      }
      cur = cur.children[i]!;
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ for each function call.
- Space complexity: $O(t)$

> Where $n$ is the length of the string and $t$ is the total number of TrieNodes created in the Trie.

## 2. Prefix Tree (Hash Map)

::tabs-start

```python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.endOfWord = False

class PrefixTree:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        cur = self.root
        for c in word:
            if c not in cur.children:
                cur.children[c] = TrieNode()
            cur = cur.children[c]
        cur.endOfWord = True

    def search(self, word: str) -> bool:
        cur = self.root
        for c in word:
            if c not in cur.children:
                return False
            cur = cur.children[c]
        return cur.endOfWord

    def startsWith(self, prefix: str) -> bool:
        cur = self.root
        for c in prefix:
            if c not in cur.children:
                return False
            cur = cur.children[c]
        return True
```

```java
public class TrieNode {
    HashMap<Character, TrieNode> children = new HashMap<>();
    boolean endOfWord = false;
}

public class PrefixTree {
    private TrieNode root;

    public PrefixTree() {
        root = new TrieNode();
    }

    public void insert(String word) {
        TrieNode cur = root;
        for (char c : word.toCharArray()) {
            cur.children.putIfAbsent(c, new TrieNode());
            cur = cur.children.get(c);
        }
        cur.endOfWord = true;
    }

    public boolean search(String word) {
        TrieNode cur = root;
        for (char c : word.toCharArray()) {
            if (!cur.children.containsKey(c)) {
                return false;
            }
            cur = cur.children.get(c);
        }
        return cur.endOfWord;
    }

    public boolean startsWith(String prefix) {
        TrieNode cur = root;
        for (char c : prefix.toCharArray()) {
            if (!cur.children.containsKey(c)) {
                return false;
            }
            cur = cur.children.get(c);
        }
        return true;
    }
}
```

```typescript
class TrieNode {
  children: Map<string, TrieNode>;
  endOfWord: boolean;

  constructor() {
    this.children = new Map();
    this.endOfWord = false;
  }
}

class PrefixTree {
  private root: TrieNode;

  constructor() {
    this.root = new TrieNode();
  }

  /**
   * @param {string} word
   * @return {void}
   */
  insert(word: string): void {
    let cur = this.root;
    for (let c of word) {
      if (!cur.children.has(c)) {
        cur.children.set(c, new TrieNode());
      }
      cur = cur.children.get(c)!;
    }
    cur.endOfWord = true;
  }

  /**
   * @param {string} word
   * @return {boolean}
   */
  search(word: string): boolean {
    let cur = this.root;
    for (let c of word) {
      if (!cur.children.has(c)) {
        return false;
      }
      cur = cur.children.get(c)!;
    }
    return cur.endOfWord;
  }

  /**
   * @param {string} prefix
   * @return {boolean}
   */
  startsWith(prefix: string): boolean {
    let cur = this.root;
    for (let c of prefix) {
      if (!cur.children.has(c)) {
        return false;
      }
      cur = cur.children.get(c)!;
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ for each function call.
- Space complexity: $O(t)$

> Where $n$ is the length of the string and $t$ is the total number of TrieNodes created in the Trie.

## Common Pitfalls

### Confusing search and startsWith

A frequent mistake is returning `true` in `search()` whenever the traversal completes successfully, without checking the `endOfWord` flag. The `search()` method must verify that the final node marks the end of a complete word, while `startsWith()` only checks if the prefix path exists. For example, if "apple" is inserted, `search("app")` should return `false` (no word ends there), but `startsWith("app")` should return `true`.

### Incorrect Character Index Calculation

When using an array-based Trie with 26 children, the character must be converted to an index using `c - 'a'`. A common error is using the ASCII value directly without subtraction, which causes index out of bounds errors. Another mistake is assuming uppercase letters, which would require `c - 'A'` instead. Always ensure the input constraints match the indexing scheme.

### Forgetting to Initialize Child Nodes

When traversing during `insert()`, forgetting to create a new `TrieNode` when the child does not exist leads to null pointer exceptions on subsequent character accesses. The check `if cur.children[i] == None: cur.children[i] = TrieNode()` must happen before moving to the next node. Similarly, in the hash map approach, forgetting to add the character key before accessing it causes key errors.
