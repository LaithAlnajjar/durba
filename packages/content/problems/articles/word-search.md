## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Backtracking** - Exploring all possible paths by making choices, recursing, and undoing choices to try alternatives
- **Depth-First Search (DFS)** - Traversing a graph or grid by exploring as far as possible along each branch before backtracking
- **2D Grid Traversal** - Moving through a matrix in four directions while tracking visited cells to avoid revisiting
- **Recursion** - Understanding recursive function calls and base cases for termination

## 1. Backtracking (Hash Set)

### Intuition

We need to check if the word can be formed by walking **up/down/left/right** on the grid, using **each cell at most once** in the same path.

So for every cell, we try to start the word there:

- If the current cell matches the current character, we move to its 4 neighbors for the next character.
- While exploring, we mark the cell as **visited** (in a hash set) so we don't reuse it in the same path.
- If a path fails, we **undo (backtrack)** the visit and try other directions.

If we ever match all characters, we return `true` (found the word).

### Algorithm

1. For each cell in the grid, attempt to start matching `word` from that cell.
2. Use `DFS` with `(row, col, i)` where `i` is the index in `word` we need to match.
3. In `DFS`:
   - If `i == len(word)`, all characters matched → return `true`.
   - If out of bounds, mismatch, or already visited → return `false`.
   - Mark `(row, col)` as visited.
   - Recurse to 4 neighbors with `i + 1`.
   - Unmark `(row, col)` (backtrack).
4. If any start cell returns `true`, answer is `true`; otherwise `false`.

::tabs-start

```python
class Solution:
    def exist(self, board: List[List[str]], word: str) -> bool:
        ROWS, COLS = len(board), len(board[0])
        path = set()

        def dfs(r, c, i):
            if i == len(word):
                return True

            if (min(r, c) < 0 or
                r >= ROWS or c >= COLS or
                word[i] != board[r][c] or
                (r, c) in path):
                return False

            path.add((r, c))
            res = (dfs(r + 1, c, i + 1) or
                   dfs(r - 1, c, i + 1) or
                   dfs(r, c + 1, i + 1) or
                   dfs(r, c - 1, i + 1))
            path.remove((r, c))
            return res

        for r in range(ROWS):
            for c in range(COLS):
                if dfs(r, c, 0):
                    return True
        return False
```

```java
public class Solution {
    private int ROWS, COLS;
    private Set<Pair<Integer, Integer>> path = new HashSet<>();

    public boolean exist(char[][] board, String word) {
        ROWS = board.length;
        COLS = board[0].length;

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (dfs(board, word, r, c, 0)) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean dfs(char[][] board, String word, int r, int c, int i) {
        if (i == word.length()) {
            return true;
        }

        if (r < 0 || c < 0 || r >= ROWS || c >= COLS ||
            board[r][c] != word.charAt(i) ||
            path.contains(new Pair<>(r, c))) {
            return false;
        }

        path.add(new Pair<>(r, c));
        boolean res = dfs(board, word, r + 1, c, i + 1) ||
                      dfs(board, word, r - 1, c, i + 1) ||
                      dfs(board, word, r, c + 1, i + 1) ||
                      dfs(board, word, r, c - 1, i + 1);
        path.remove(new Pair<>(r, c));

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[][]} board
   * @param {string} word
   * @return {boolean}
   */
  exist(board: string[][], word: string): boolean {
    const ROWS = board.length;
    const COLS = board[0].length;
    const path = new Set<string>();

    const dfs = (r: number, c: number, i: number): boolean => {
      if (i === word.length) return true;
      if (
        r < 0 ||
        c < 0 ||
        r >= ROWS ||
        c >= COLS ||
        board[r][c] !== word[i] ||
        path.has(`${r},${c}`)
      ) {
        return false;
      }

      path.add(`${r},${c}`);
      const res =
        dfs(r + 1, c, i + 1) ||
        dfs(r - 1, c, i + 1) ||
        dfs(r, c + 1, i + 1) ||
        dfs(r, c - 1, i + 1);
      path.delete(`${r},${c}`);
      return res;
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (dfs(r, c, 0)) return true;
      }
    }
    return false;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * 4 ^ n)$
- Space complexity: $O(n)$

> Where $m$ is the number of cells in the $board$ and $n$ is the length of the $word$.

## 2. Backtracking (Visited Array)

### Intuition

We try to form the word by **walking through adjacent cells** (up, down, left, right) in the grid.
Each cell can be used **only once in the current path**, so we keep a `visited` matrix to mark cells that are already part of the path.

From every cell, we attempt to match the word starting at index `0`.
If at any point the character doesn't match, goes out of bounds, or the cell is already visited, we stop that path.
If all characters are matched successfully, the word exists in the grid and we return `true`.

### Algorithm

1. Create a `visited` matrix of the same size as the board.
2. For every cell `(r, c)` in the grid, start a `DFS` to match the word from index `0`.
3. In `DFS` `(r, c, i)`:
   - If `i == len(word)`, all characters are matched → return `true`.
   - If out of bounds, character mismatch, or already visited → return `false`.
   - Mark the current cell as visited.
   - Recurse to the 4 neighboring cells with `i + 1`.
   - Unmark the cell (backtrack).
4. If any `DFS` call returns `true`, return `true`.
5. If all starts fail, return `false`.

::tabs-start

```python
class Solution:
    def exist(self, board: List[List[str]], word: str) -> bool:
        ROWS, COLS = len(board), len(board[0])
        visited = [[False for _ in range(COLS)] for _ in range(ROWS)]

        def dfs(r, c, i):
            if i == len(word):
                return True
            if (r < 0 or c < 0 or r >= ROWS or c >= COLS or
                word[i] != board[r][c] or visited[r][c]):
                return False

            visited[r][c] = True
            res = (dfs(r + 1, c, i + 1) or
                   dfs(r - 1, c, i + 1) or
                   dfs(r, c + 1, i + 1) or
                   dfs(r, c - 1, i + 1))
            visited[r][c] = False
            return res

        for r in range(ROWS):
            for c in range(COLS):
                if dfs(r, c, 0):
                    return True
        return False
```

```java
public class Solution {
    private int ROWS, COLS;
    private boolean[][] visited;

    public boolean exist(char[][] board, String word) {
        ROWS = board.length;
        COLS = board[0].length;
        visited = new boolean[ROWS][COLS];

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (dfs(board, word, r, c, 0)) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean dfs(char[][] board, String word, int r, int c, int i) {
        if (i == word.length()) {
            return true;
        }

        if (r < 0 || c < 0 || r >= ROWS || c >= COLS ||
            board[r][c] != word.charAt(i) || visited[r][c]) {
            return false;
        }

        visited[r][c] = true;
        boolean res = dfs(board, word, r + 1, c, i + 1) ||
                      dfs(board, word, r - 1, c, i + 1) ||
                      dfs(board, word, r, c + 1, i + 1) ||
                      dfs(board, word, r, c - 1, i + 1);
        visited[r][c] = false;

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[][]} board
   * @param {string} word
   * @return {boolean}
   */
  exist(board: string[][], word: string): boolean {
    const ROWS = board.length;
    const COLS = board[0].length;
    const visited: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(false));

    const dfs = (r: number, c: number, i: number): boolean => {
      if (i === word.length) return true;
      if (r < 0 || c < 0 || r >= ROWS || c >= COLS || board[r][c] !== word[i] || visited[r][c]) {
        return false;
      }

      visited[r][c] = true;
      const res =
        dfs(r + 1, c, i + 1) ||
        dfs(r - 1, c, i + 1) ||
        dfs(r, c + 1, i + 1) ||
        dfs(r, c - 1, i + 1);
      visited[r][c] = false;
      return res;
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (dfs(r, c, 0)) return true;
      }
    }
    return false;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * 4 ^ n)$
- Space complexity: $O(n)$

> Where $m$ is the number of cells in the $board$ and $n$ is the length of the $word$.

## 3. Backtracking (Optimal)

### Intuition

We want to check if the word can be formed by moving **up/down/left/right** in the grid, using each cell **at most once** in a single path.

Instead of keeping a separate `visited` matrix (extra space), we temporarily **mark the current cell as used** by replacing its character with a special value (like `'#'`).
This means:

- If we ever see `'#'`, we know this cell is already in our current path → we can't reuse it.
- After exploring from that cell, we **restore** the original character (this is the "backtrack" step), so other paths can use it.

So the idea is:

- Try every cell as a starting point.
- Do `DFS` to match the word character by character.
- Mark → explore neighbors → unmark.

### Algorithm

1. Let `ROWS`, `COLS` be grid size.
2. Define `dfs(r, c, i)` meaning: "Can we match `word[i...]` starting from cell `(r, c)`?"
3. Base case: if `i == len(word)`, we matched all characters → return `true`.
4. Fail cases: if out of bounds, current cell doesn't match `word[i]`, or cell is already used (`'#'`) → return `false`.
5. Mark the cell as used (set it to `'#'`).
6. Try `DFS` in 4 directions with `i + 1`.
7. Restore the cell back to its original character (backtrack).
8. Run `dfs(r, c, 0)` from every cell `(r, c)`. If any returns `true`, answer is `true`; otherwise `false`.

::tabs-start

```python
class Solution:
    def exist(self, board: List[List[str]], word: str) -> bool:
        ROWS, COLS = len(board), len(board[0])

        def dfs(r, c, i):
            if i == len(word):
                return True
            if (r < 0 or c < 0 or r >= ROWS or c >= COLS or
                word[i] != board[r][c] or board[r][c] == '#'):
                return False

            board[r][c] = '#'
            res = (dfs(r + 1, c, i + 1) or
                   dfs(r - 1, c, i + 1) or
                   dfs(r, c + 1, i + 1) or
                   dfs(r, c - 1, i + 1))
            board[r][c] = word[i]
            return res

        for r in range(ROWS):
            for c in range(COLS):
                if dfs(r, c, 0):
                    return True
        return False
```

```java
public class Solution {
    private int ROWS, COLS;

    public boolean exist(char[][] board, String word) {
        ROWS = board.length;
        COLS = board[0].length;

        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (dfs(board, word, r, c, 0)) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean dfs(char[][] board, String word, int r, int c, int i) {
        if (i == word.length()) {
            return true;
        }
        if (r < 0 || c < 0 || r >= ROWS || c >= COLS ||
            board[r][c] != word.charAt(i) || board[r][c] == '#') {
            return false;
        }

        board[r][c] = '#';
        boolean res = dfs(board, word, r + 1, c, i + 1) ||
                      dfs(board, word, r - 1, c, i + 1) ||
                      dfs(board, word, r, c + 1, i + 1) ||
                      dfs(board, word, r, c - 1, i + 1);
        board[r][c] = word.charAt(i);
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[][]} board
   * @param {string} word
   * @return {boolean}
   */
  exist(board: string[][], word: string): boolean {
    const ROWS = board.length;
    const COLS = board[0].length;

    const dfs = (r: number, c: number, i: number): boolean => {
      if (i === word.length) return true;
      if (
        r < 0 ||
        c < 0 ||
        r >= ROWS ||
        c >= COLS ||
        board[r][c] !== word[i] ||
        board[r][c] === '#'
      ) {
        return false;
      }

      board[r][c] = '#';
      const res =
        dfs(r + 1, c, i + 1) ||
        dfs(r - 1, c, i + 1) ||
        dfs(r, c + 1, i + 1) ||
        dfs(r, c - 1, i + 1);
      board[r][c] = word[i];
      return res;
    };

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (dfs(r, c, 0)) return true;
      }
    }
    return false;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * 4 ^ n)$
- Space complexity: $O(n)$

> Where $m$ is the number of cells in the $board$ and $n$ is the length of the $word$.

## Common Pitfalls

### Not Restoring the Cell After Backtracking

When marking a cell as visited by changing its value (e.g., to `'#'`), forgetting to restore the original character after exploring all neighbors will permanently modify the board. This causes other paths starting from different cells to incorrectly treat valid cells as already visited.

### Checking Visited Before Matching Character

Placing the visited check before the character match check can cause subtle bugs. If a cell is marked visited with a special character like `'#'`, comparing `board[r][c] != word[i]` will correctly fail. However, if using a separate visited structure, the order of checks matters for correctness and clarity.

### Forgetting to Match the First Character Before DFS

Starting DFS from every cell without first checking if `board[r][c] == word[0]` wastes time exploring paths that cannot possibly match the word. While not incorrect, this optimization significantly improves performance on large boards.
