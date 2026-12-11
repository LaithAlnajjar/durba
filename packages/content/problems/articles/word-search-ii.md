## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Backtracking** - Exploring all possible paths by making choices, recursing, and undoing choices to try alternatives
- **Depth-First Search (DFS)** - Traversing a graph or grid by exploring as far as possible along each branch before backtracking
- **Trie (Prefix Tree)** - A tree data structure used for efficient prefix matching and word storage
- **2D Grid Traversal** - Moving through a matrix in four directions (up, down, left, right) while handling boundaries

## 1. Backtracking

### Intuition

For each word, we try to **trace it on the board** by walking through adjacent cells (up/down/left/right).
To avoid using the same cell twice in one word path, we **temporarily mark the cell as visited**, and then restore it after exploring (classic backtracking).

If we can match all characters of a word in order, that word is found and added to the result.

### Algorithm

1. Let `ROWS`, `COLS` be board dimensions.
2. For each `word` in `words`:
   1. Try every cell `(r, c)` as a possible starting point (only if it matches `word[0]`).
   2. Run a `DFS`/backtracking function `backtrack(r, c, i)` where:
      - `i` = current index in `word` we need to match.
      - Base case: if `i == len(word)`, return `true` (whole word matched).
      - If out of bounds or board cell doesn't match `word[i]`, return `false`.
      - Mark the cell as visited (e.g., replace with `*`).
      - Recurse to 4 neighbors with `i + 1`.
      - Restore the original character (undo the choice).
      - Return whether any neighbor path succeeded.
   3. If any start cell succeeds, add `word` to the answer list and stop searching this word.

::tabs-start

```python
class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        ROWS, COLS = len(board), len(board[0])
        res = []

        def backtrack(r, c, i):
            if i == len(word):
                return True
            if (r < 0 or c < 0 or r >= ROWS or
                c >= COLS or board[r][c] != word[i]
            ):
                return False

            board[r][c] = '*'
            ret = (backtrack(r + 1, c, i + 1) or
                   backtrack(r - 1, c, i + 1) or
                   backtrack(r, c + 1, i + 1) or
                   backtrack(r, c - 1, i + 1))
            board[r][c] = word[i]
            return ret

        for word in words:
            flag = False
            for r in range(ROWS):
                if flag:
                    break
                for c in range(COLS):
                    if board[r][c] != word[0]:
                        continue
                    if backtrack(r, c, 0):
                        res.append(word)
                        flag = True
                        break
        return res
```

```java
public class Solution {
    public List<String> findWords(char[][] board, String[] words) {
        int ROWS = board.length, COLS = board[0].length;
        List<String> res = new ArrayList<>();

        for (String word : words) {
            boolean flag = false;
            for (int r = 0; r < ROWS && !flag; r++) {
                for (int c = 0; c < COLS; c++) {
                    if (board[r][c] != word.charAt(0)) continue;
                    if (backtrack(board, r, c, word, 0)) {
                        res.add(word);
                        flag = true;
                        break;
                    }
                }
            }
        }
        return res;
    }

    private boolean backtrack(char[][] board, int r, int c, String word, int i) {
        if (i == word.length()) return true;
        if (r < 0 || c < 0 || r >= board.length ||
            c >= board[0].length || board[r][c] != word.charAt(i))
            return false;

        board[r][c] = '*';
        boolean ret = backtrack(board, r + 1, c, word, i + 1) ||
                      backtrack(board, r - 1, c, word, i + 1) ||
                      backtrack(board, r, c + 1, word, i + 1) ||
                      backtrack(board, r, c - 1, word, i + 1);
        board[r][c] = word.charAt(i);
        return ret;
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[][]} board
   * @param {string[]} words
   * @return {string[]}
   */
  findWords(board: string[][], words: string[]): string[] {
    const ROWS = board.length,
      COLS = board[0].length;
    const res: string[] = [];

    const backtrack = (r: number, c: number, word: string, i: number): boolean => {
      if (i === word.length) return true;
      if (r < 0 || c < 0 || r >= ROWS || c >= COLS || board[r][c] !== word[i]) return false;

      const temp = board[r][c];
      board[r][c] = '*';
      const ret =
        backtrack(r + 1, c, word, i + 1) ||
        backtrack(r - 1, c, word, i + 1) ||
        backtrack(r, c + 1, word, i + 1) ||
        backtrack(r, c - 1, word, i + 1);
      board[r][c] = temp;
      return ret;
    };

    for (const word of words) {
      let flag = false;
      for (let r = 0; r < ROWS; r++) {
        if (flag) break;
        for (let c = 0; c < COLS; c++) {
          if (board[r][c] !== word[0]) continue;
          if (backtrack(r, c, word, 0)) {
            res.push(word);
            flag = true;
            break;
          }
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(w * m * n * 4 * 3 ^ t - 1)$
- Space complexity: $O(t)$

> Where $w$ is the number of words, $m$ is the number of rows, $n$ is the number of columns and $t$ is the maximum length of any word in the array $words$.

## 2. Backtracking (Trie + Hash Set)

### Intuition

Searching each word separately repeats the same work many times.
A **Trie (prefix tree)** lets us share work: while walking on the board, we only continue paths that match **some prefix** of the given words.
So the board `DFS` explores "possible prefixes", and whenever the Trie node says **this prefix is a complete word**, we record it.

We also need to avoid reusing the same cell in a single path, so we keep a **visited set** during the current `DFS` path (and backtrack/remove when returning).

### Algorithm

1. **Build a Trie** from all `words`.
   - Each Trie node stores `children` (next letters) and `isWord` (`true` if a word ends here).
2. Initialize:
   - `res` as a set (to avoid duplicates).
   - `visit` as a set for the current `DFS` path.
3. Define `DFS` `dfs(r, c, node, wordSoFar)`:
   1. If `(r,c)` is out of bounds, already visited, or `board[r][c]` is not in `node.children`, stop.
   2. Mark `(r,c)` visited.
   3. Move Trie pointer: `node = node.children[board[r][c]]`
   4. Append current char to `wordSoFar`.
   5. If `node.isWord == true`, add `wordSoFar` to `res`.
   6. Recurse to 4 neighbors (up/down/left/right) using the updated `node` and `wordSoFar`.
   7. Backtrack: remove `(r,c)` from `visit`.
4. Run `DFS` starting from **every cell** `(r, c)` with the Trie root.
5. Return all collected words from `res`.

::tabs-start

```python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.isWord = False

    def addWord(self, word):
        cur = self
        for c in word:
            if c not in cur.children:
                cur.children[c] = TrieNode()
            cur = cur.children[c]
        cur.isWord = True

class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        root = TrieNode()
        for w in words:
            root.addWord(w)

        ROWS, COLS = len(board), len(board[0])
        res, visit = set(), set()

        def dfs(r, c, node, word):
            if (r < 0 or c < 0 or r >= ROWS or
                c >= COLS or (r, c) in visit or
                board[r][c] not in node.children
            ):
                return

            visit.add((r, c))
            node = node.children[board[r][c]]
            word += board[r][c]
            if node.isWord:
                res.add(word)

            dfs(r + 1, c, node, word)
            dfs(r - 1, c, node, word)
            dfs(r, c + 1, node, word)
            dfs(r, c - 1, node, word)
            visit.remove((r, c))

        for r in range(ROWS):
            for c in range(COLS):
                dfs(r, c, root, "")

        return list(res)
```

```java
class TrieNode {
    Map<Character, TrieNode> children;
    boolean isWord;

    public TrieNode() {
        children = new HashMap<>();
        isWord = false;
    }

    public void addWord(String word) {
        TrieNode cur = this;
        for (char c : word.toCharArray()) {
            cur.children.putIfAbsent(c, new TrieNode());
            cur = cur.children.get(c);
        }
        cur.isWord = true;
    }
}

public class Solution {
    private Set<String> res;
    private boolean[][] visit;

    public List<String> findWords(char[][] board, String[] words) {
        TrieNode root = new TrieNode();
        for (String word : words) {
            root.addWord(word);
        }

        int ROWS = board.length, COLS = board[0].length;
        res = new HashSet<>();
        visit = new boolean[ROWS][COLS];

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                dfs(board, r, c, root, "");
            }
        }
        return new ArrayList<>(res);
    }

    private void dfs(char[][] board, int r, int c, TrieNode node, String word) {
        int ROWS = board.length, COLS = board[0].length;
        if (r < 0 || c < 0 || r >= ROWS ||
            c >= COLS || visit[r][c] ||
            !node.children.containsKey(board[r][c])) {
            return;
        }

        visit[r][c] = true;
        node = node.children.get(board[r][c]);
        word += board[r][c];
        if (node.isWord) {
            res.add(word);
        }

        dfs(board, r + 1, c, node, word);
        dfs(board, r - 1, c, node, word);
        dfs(board, r, c + 1, node, word);
        dfs(board, r, c - 1, node, word);

        visit[r][c] = false;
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

  /**
   * @param {string} word
   * @return {void}
   */
  addWord(word: string): void {
    let cur: TrieNode = this;
    for (const c of word) {
      if (!(c in cur.children)) {
        cur.children[c] = new TrieNode();
      }
      cur = cur.children[c];
    }
    cur.isWord = true;
  }
}

class Solution {
  /**
   * @param {character[][]} board
   * @param {string[]} words
   * @return {string[]}
   */
  findWords(board: string[][], words: string[]): string[] {
    const root = new TrieNode();
    for (const word of words) {
      root.addWord(word);
    }

    const ROWS = board.length,
      COLS = board[0].length;
    const res = new Set<string>(),
      visit = new Set<string>();

    const dfs = (r: number, c: number, node: TrieNode, word: string): void => {
      if (
        r < 0 ||
        c < 0 ||
        r >= ROWS ||
        c >= COLS ||
        visit.has(`${r},${c}`) ||
        !(board[r][c] in node.children)
      ) {
        return;
      }

      visit.add(`${r},${c}`);
      node = node.children[board[r][c]];
      word += board[r][c];
      if (node.isWord) {
        res.add(word);
      }

      dfs(r + 1, c, node, word);
      dfs(r - 1, c, node, word);
      dfs(r, c + 1, node, word);
      dfs(r, c - 1, node, word);

      visit.delete(`${r},${c}`);
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        dfs(r, c, root, '');
      }
    }

    return Array.from(res);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n * 4 * 3 ^ {t - 1} + s)$
- Space complexity: $O(s)$

> Where $m$ is the number of rows, $n$ is the number of columns, $t$ is the maximum length of any word in the array $words$ and $s$ is the sum of the lengths of all the words.

## 3. Backtracking (Trie)

### Intuition

We still do `DFS` on the board, but we guide the `DFS` using a **Trie** so we only walk paths that match prefixes of the given words.

This version is faster because it adds **aggressive pruning**:

- Each Trie node keeps `refs` = "how many words in the dictionary still pass through this node".
- When we successfully find one or more words, each `DFS` call returns how many new words it found below its current prefix.
- We subtract that count from `refs` as `DFS` unwinds, removing the found words from every Trie node on their paths.
- If after removal a node's `refs` becomes `0`, that branch is **dead** (no remaining words use it), so we physically cut the pointer from its parent (`prev.children[...] = null`).
  That prevents future `DFS` calls from exploring useless prefixes.

Also, instead of using a visited set, we mark the board in-place:

- Temporarily set `board[r][c] = '*'` while exploring that path.
- Restore it when backtracking.

#### What the Trie stores

Each node has:

- `children[26]`: next letters (array, faster than hashmap)
- `idx`: index of a word in `words` if a word ends here, else `-1`
- `refs`: number of “still-alive” words that go through this node (including end words)

### Algorithm

1. **Build the Trie**:
   - Insert every word `words[i]`.
   - While inserting, increment `refs` on every node along the path.
   - At the end node, store `idx = i`.

2. **`DFS` from every board cell**:
   - `dfs(r, c, node)` tries to extend the current Trie path using `board[r][c]`.

3. **`DFS` rules**:
   - Stop if:
     - out of bounds, or
     - cell is already used in current path (`'*'`), or
     - Trie has no child for `board[r][c]`
   - Otherwise:
     1. Take letter `ch = board[r][c]`, move to `child = node.children[ch]`
     2. Mark cell as visited: `board[r][c] = '*'`
     3. If `child.idx != -1`, we found a word:
        - add `words[child.idx]` to result
        - set `child.idx = -1` (avoid duplicates)
        - initialize `found = 1`
     4. Recurse into 4 neighbors with `child`, adding their returned counts to `found`
     5. Decrease `child.refs` by `found`
     6. If `child.refs == 0`, cut this branch from its parent:
        - `node.children[ch] = null`
     7. Restore the board cell and return `found` so every ancestor can update its own `refs`

4. After each top-level `DFS`, decrease `root.refs` by the returned count.
5. Return collected results.

::tabs-start

```python
class TrieNode:
    def __init__(self):
        self.children = [None] * 26
        self.idx = -1
        self.refs = 0

    def addWord(self, word, i):
        cur = self
        cur.refs += 1
        for c in word:
            index = ord(c) - ord('a')
            if not cur.children[index]:
                cur.children[index] = TrieNode()
            cur = cur.children[index]
            cur.refs += 1
        cur.idx = i

class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        root = TrieNode()
        for i in range(len(words)):
            root.addWord(words[i], i)

        ROWS, COLS = len(board), len(board[0])
        res = []

        def getIndex(c):
            index = ord(c) - ord('a')
            return index

        def dfs(r, c, node):
            if (r < 0 or c < 0 or r >= ROWS or
                c >= COLS or board[r][c] == '*' or
                not node.children[getIndex(board[r][c])]):
                return 0

            tmp = board[r][c]
            board[r][c] = '*'
            prev = node
            node = node.children[getIndex(tmp)]
            found = 0
            if node.idx != -1:
                res.append(words[node.idx])
                node.idx = -1
                found += 1

            found += dfs(r + 1, c, node)
            found += dfs(r - 1, c, node)
            found += dfs(r, c + 1, node)
            found += dfs(r, c - 1, node)

            board[r][c] = tmp
            node.refs -= found
            if not node.refs:
                prev.children[getIndex(tmp)] = None
            return found

        for r in range(ROWS):
            for c in range(COLS):
                root.refs -= dfs(r, c, root)

        return res
```

```java
class TrieNode {
    TrieNode[] children = new TrieNode[26];
    int idx = -1;
    int refs = 0;

    public void addWord(String word, int i) {
        TrieNode cur = this;
        cur.refs++;
        for (char c : word.toCharArray()) {
            int index = c - 'a';
            if (cur.children[index] == null) {
                cur.children[index] = new TrieNode();
            }
            cur = cur.children[index];
            cur.refs++;
        }
        cur.idx = i;
    }
}

public class Solution {
    List<String> res = new ArrayList<>();

    public List<String> findWords(char[][] board, String[] words) {
        TrieNode root = new TrieNode();
        for (int i = 0; i < words.length; i++) {
            root.addWord(words[i], i);
        }

        for (int r = 0; r < board.length; r++) {
            for (int c = 0; c < board[0].length; c++) {
                root.refs -= dfs(board, root, r, c, words);
            }
        }

        return res;
    }

    private int dfs(char[][] board, TrieNode node, int r, int c, String[] words) {
        if (r < 0 || c < 0 || r >= board.length ||
            c >= board[0].length || board[r][c] == '*' ||
            node.children[board[r][c] - 'a'] == null) {
            return 0;
        }

        char temp = board[r][c];
        board[r][c] = '*';
        TrieNode prev = node;
        node = node.children[temp - 'a'];
        int found = 0;
        if (node.idx != -1) {
            res.add(words[node.idx]);
            node.idx = -1;
            found++;
        }

        found += dfs(board, node, r + 1, c, words);
        found += dfs(board, node, r - 1, c, words);
        found += dfs(board, node, r, c + 1, words);
        found += dfs(board, node, r, c - 1, words);

        board[r][c] = temp;
        node.refs -= found;
        if (node.refs == 0) {
            prev.children[temp - 'a'] = null;
        }
        return found;
    }
}
```

```typescript
class TrieNode {
  children: (TrieNode | null)[];
  idx: number;
  refs: number;

  constructor() {
    this.children = Array(26).fill(null);
    this.idx = -1;
    this.refs = 0;
  }

  /**
   * @param {string} word
   * @param {number} i
   * @return {void}
   */
  addWord(word: string, i: number): void {
    let cur: TrieNode = this;
    cur.refs++;
    for (const c of word) {
      const index = c.charCodeAt(0) - 'a'.charCodeAt(0);
      if (cur.children[index] === null) {
        cur.children[index] = new TrieNode();
      }
      cur = cur.children[index]!;
      cur.refs++;
    }
    cur.idx = i;
  }
}

class Solution {
  /**
   * @param {character[][]} board
   * @param {string[]} words
   * @return {string[]}
   */
  findWords(board: string[][], words: string[]): string[] {
    const root = new TrieNode();
    for (let i = 0; i < words.length; i++) {
      root.addWord(words[i], i);
    }

    const ROWS = board.length,
      COLS = board[0].length;
    const res: string[] = [];

    const dfs = (r: number, c: number, node: TrieNode): number => {
      if (
        r < 0 ||
        c < 0 ||
        r >= ROWS ||
        c >= COLS ||
        board[r][c] === '*' ||
        node.children[this.getId(board[r][c])] === null
      ) {
        return 0;
      }

      let tmp = board[r][c];
      board[r][c] = '*';
      let prev = node;
      node = node.children[this.getId(tmp)]!;
      let found = 0;
      if (node.idx !== -1) {
        res.push(words[node.idx]);
        node.idx = -1;
        found++;
      }

      found += dfs(r + 1, c, node);
      found += dfs(r - 1, c, node);
      found += dfs(r, c + 1, node);
      found += dfs(r, c - 1, node);

      board[r][c] = tmp;
      node.refs -= found;
      if (node.refs === 0) {
        prev.children[this.getId(tmp)] = null;
      }
      return found;
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        root.refs -= dfs(r, c, root);
      }
    }

    return Array.from(res);
  }

  /**
   * @param {string} c
   * @return {number}
   */
  getId(c: string): number {
    return c.charCodeAt(0) - 'a'.charCodeAt(0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n * 4 * 3 ^ {t - 1} + s)$
- Space complexity: $O(s)$

> Where $m$ is the number of rows, $n$ is the number of columns, $t$ is the maximum length of any word in the array $words$ and $s$ is the sum of the lengths of all the words.

## Common Pitfalls

### Forgetting to Remove Duplicate Words from Results

When multiple paths on the board can form the same word, adding the word to the result list without checking for duplicates leads to duplicate entries. Using a set for results or marking words as found in the Trie (by setting `idx = -1` or `isWord = false`) prevents this issue.

### Not Restoring the Board After Backtracking

When marking cells as visited by modifying the board directly (e.g., setting `board[r][c] = '*'`), forgetting to restore the original character after the recursive calls will corrupt the board state. This prevents other starting positions or words from finding valid paths.

### Inefficient Trie Without Pruning

Building a Trie but not pruning it after finding words leads to repeated exploration of dead branches. Without decrementing `refs` counts and removing nodes when `refs` reaches zero, the algorithm continues searching paths that cannot yield any new words, significantly degrading performance.

### Incorrect Trie Traversal During DFS

Advancing the Trie pointer before checking if the child node exists can cause null pointer exceptions. Always verify that `node.children[char]` exists before moving to the next node. Similarly, checking `isWord` before updating the node pointer will miss the current word.

### Not Handling the Visited Set Correctly with Trie

When using a separate visited set alongside the Trie, forgetting to clear or properly backtrack the visited set for each new starting cell can block valid paths. Each DFS starting point should begin with a fresh or properly reset visited state.
