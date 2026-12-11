## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Backtracking** - Understanding how to explore all possibilities by making choices and undoing them when they lead to invalid states
- **Recursion** - The solution builds the board row by row using recursive calls
- **2D Arrays/Matrices** - Working with board representations and understanding coordinate systems
- **Diagonal Patterns** - Recognizing that cells on the same diagonal share the property (row + col) or (row - col)

## 1. Backtracking

### Intuition

The goal is to place **one queen in each row** such that no two queens attack each other.

Key observations:

- A queen can attack **vertically**, **diagonally left**, and **diagonally right**
- Since we place queens **row by row from top to bottom**, we only need to check rows **above** the current row
- If a position is safe, we place a queen and move to the next row
- If we reach a dead end, we **backtrack** by removing the last queen and trying another column

This is a classic **backtracking + constraint checking** problem.

### Algorithm

1. Create an empty `n x n` board filled with `"."`.
2. Start backtracking from row `0`.
3. For the current `r` (row):
   - Try placing a queen in every `c` (column).
   - Before placing, check if the position is `isSafe`:
     - No queen in the same column above
     - No queen in the upper-left diagonal
     - No queen in the upper-right diagonal
4. If safe:
   - Place the queen (`"Q"`)
   - Recurse to the next row
   - Remove the queen after returning (backtrack)
5. If all `n` rows are filled:
   - Convert the board into a list of strings and store it as one valid solution
6. Continue until all possibilities are explored.

::tabs-start

```python
class Solution:
    def solveNQueens(self, n: int) -> List[List[str]]:
        res = []
        board = [["."] * n for i in range(n)]

        def backtrack(r):
            if r == n:
                copy = ["".join(row) for row in board]
                res.append(copy)
                return
            for c in range(n):
                if self.isSafe(r, c, board):
                    board[r][c] = "Q"
                    backtrack(r + 1)
                    board[r][c] = "."

        backtrack(0)
        return res

    def isSafe(self, r: int, c: int, board):
        row = r - 1
        while row >= 0:
            if board[row][c] == "Q":
                return False
            row -= 1

        row, col = r - 1, c - 1
        while row >= 0 and col >= 0:
            if board[row][col] == "Q":
                return False
            row -= 1
            col -= 1

        row, col = r - 1, c + 1
        while row >= 0 and col < len(board):
            if board[row][col] == "Q":
                return False
            row -= 1
            col += 1
        return True
```

```java
public class Solution {
    public List<List<String>> solveNQueens(int n) {
        List<List<String>> res = new ArrayList<>();
        char[][] board = new char[n][n];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                board[i][j] = '.';
            }
        }
        backtrack(0, board, res);
        return res;
    }

    private void backtrack(int r, char[][] board, List<List<String>> res) {
        if (r == board.length) {
            List<String> copy = new ArrayList<>();
            for (char[] row : board) {
                copy.add(new String(row));
            }
            res.add(copy);
            return;
        }
        for (int c = 0; c < board.length; c++) {
            if (isSafe(r, c, board)) {
                board[r][c] = 'Q';
                backtrack(r + 1, board, res);
                board[r][c] = '.';
            }
        }
    }

    private boolean isSafe(int r, int c, char[][] board) {
        for (int i = r - 1; i >= 0; i--) {
            if (board[i][c] == 'Q') return false;
        }
        for (int i = r - 1, j = c - 1; i >= 0 && j >= 0; i--, j--) {
            if (board[i][j] == 'Q') return false;
        }
        for (int i = r - 1, j = c + 1; i >= 0 && j < board.length; i--, j++) {
            if (board[i][j] == 'Q') return false;
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {string[][]}
   */
  solveNQueens(n: number): string[][] {
    let res: string[][] = [];
    let board: string[][] = Array.from({ length: n }, () => Array(n).fill('.'));

    const backtrack = (r: number): void => {
      if (r === n) {
        res.push(board.map((row) => row.join('')));
        return;
      }
      for (let c = 0; c < n; c++) {
        if (this.isSafe(r, c, board)) {
          board[r][c] = 'Q';
          backtrack(r + 1);
          board[r][c] = '.';
        }
      }
    };

    backtrack(0);
    return res;
  }

  /**
   * @param {number} r
   * @param {number} c
   * @param {string[][]} board
   * @return {boolean}
   */
  isSafe(r: number, c: number, board: string[][]): boolean {
    for (let i = r - 1; i >= 0; i--) {
      if (board[i][c] === 'Q') return false;
    }
    for (let i = r - 1, j = c - 1; i >= 0 && j >= 0; i--, j--) {
      if (board[i][j] === 'Q') return false;
    }
    for (let i = r - 1, j = c + 1; i >= 0 && j < board.length; i--, j++) {
      if (board[i][j] === 'Q') return false;
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n!)$
- Space complexity: $O(n ^ 2)$

## 2. Backtracking (Hash Set)

### Intuition

Instead of checking the board every time to see if a queen is safe, we **remember the attacked positions** using hash sets.

For any queen at position `(row, col)`:

- **Column conflict** → same `col`
- **Positive diagonal conflict** → same `(row + col)`
- **Negative diagonal conflict** → same `(row - col)`

By storing these in sets, we can check whether a position is safe in **O(1)** time.

We still place **one queen per row**, move row by row, and backtrack when a placement leads to a conflict.

### Algorithm

1. Use three hash sets:
   - `col` → tracks used `c` (columns)
   - `posDiag` → tracks `(row + col)`
   - `negDiag` → tracks `(row - col)`
2. Initialize an empty `n x n` board with `"."`.
3. Start backtracking from row `0`.
4. For the current `r` (row):
   - Try every `c` (column)
   - If `c`, `(r + c)`, or `(r - c)` is already in the sets → skip
5. If safe:
   - Add `c`, `(r + c)`, `(r - c)` to the sets
   - Place `"Q"` on the board
   - Recurse to the next row
6. If all rows are filled:
   - Convert the board into a list of strings and save it
7. Backtrack:
   - Remove the queen from the board
   - Remove entries from all sets
8. Continue until all valid configurations are found.

::tabs-start

```python
class Solution:
    def solveNQueens(self, n: int) -> List[List[str]]:
        col = set()
        posDiag = set()
        negDiag = set()

        res = []
        board = [["."] * n for i in range(n)]

        def backtrack(r):
            if r == n:
                copy = ["".join(row) for row in board]
                res.append(copy)
                return

            for c in range(n):
                if c in col or (r + c) in posDiag or (r - c) in negDiag:
                    continue

                col.add(c)
                posDiag.add(r + c)
                negDiag.add(r - c)
                board[r][c] = "Q"

                backtrack(r + 1)

                col.remove(c)
                posDiag.remove(r + c)
                negDiag.remove(r - c)
                board[r][c] = "."

        backtrack(0)
        return res
```

```java
public class Solution {
    Set<Integer> col = new HashSet<>();
    Set<Integer> posDiag = new HashSet<>();
    Set<Integer> negDiag = new HashSet<>();
    List<List<String>> res = new ArrayList<>();

    public List<List<String>> solveNQueens(int n) {
        char[][] board = new char[n][n];
        for (char[] row : board) {
            Arrays.fill(row, '.');
        }

        backtrack(0, n, board);
        return res;
    }

    private void backtrack(int r, int n, char[][] board) {
        if (r == n) {
            List<String> copy = new ArrayList<>();
            for (char[] row : board) {
                copy.add(new String(row));
            }
            res.add(copy);
            return;
        }

        for (int c = 0; c < n; c++) {
            if (col.contains(c) || posDiag.contains(r + c)
                || negDiag.contains(r - c)) {
                continue;
            }

            col.add(c);
            posDiag.add(r + c);
            negDiag.add(r - c);
            board[r][c] = 'Q';

            backtrack(r + 1, n, board);

            col.remove(c);
            posDiag.remove(r + c);
            negDiag.remove(r - c);
            board[r][c] = '.';
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {string[][]}
   */
  solveNQueens(n: number): string[][] {
    const col = new Set<number>();
    const posDiag = new Set<number>();
    const negDiag = new Set<number>();

    const res: string[][] = [];
    const board: string[][] = Array.from({ length: n }, () => Array(n).fill('.'));

    /**
     * @param {number} r
     * @return {void}
     */
    function backtrack(r: number): void {
      if (r === n) {
        res.push(board.map((row) => row.join('')));
        return;
      }

      for (let c = 0; c < n; c++) {
        if (col.has(c) || posDiag.has(r + c) || negDiag.has(r - c)) {
          continue;
        }

        col.add(c);
        posDiag.add(r + c);
        negDiag.add(r - c);
        board[r][c] = 'Q';

        backtrack(r + 1);

        col.delete(c);
        posDiag.delete(r + c);
        negDiag.delete(r - c);
        board[r][c] = '.';
      }
    }

    backtrack(0);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n!)$
- Space complexity: $O(n ^ 2)$

## 3. Backtracking (Visited Array)

### Intuition

This approach is the **array-based version** of the hash-set solution.

Instead of using sets, we use **boolean arrays** to mark whether a column or diagonal is already occupied by a queen.  
This works because:

- Columns are limited to `n`
- Diagonals can be mapped to indices using math

For a queen at position `(row, col)`:

- **Column index** → `col`
- **Positive diagonal ( / )** → `row + col`
- **Negative diagonal ( \ )** → `row - col + n` (shifted to avoid negative index)

If any of these positions are already marked `True`, placing a queen there would cause a conflict.

We place queens **row by row**, and backtrack when no safe column is available.

### Algorithm

1. Create three boolean arrays:
   - `col[n]` → tracks occupied columns
   - `posDiag[2n]` → tracks `row + col`
   - `negDiag[2n]` → tracks `row - col + n`
2. Initialize an empty `n x n` board filled with `"."`.
3. Start backtracking from row `0`.
4. For the current `r` (row):
   - Try every `c` (column)
   - If `col[c]`, `posDiag[r+c]`, or `negDiag[r-c+n]` is `true`, skip
5. If safe:
   - Mark `col[c]`, `posDiag[r+c]`, `negDiag[r-c+n]` as `true`
   - Place `"Q"` on the board at `(r, c)`
   - Recurse to row `r + 1`
6. If `r == n`:
   - Convert the board to strings and store the solution
7. Backtrack:
   - Remove the queen
   - Reset the corresponding boolean entries
8. Continue until all valid boards are generated.

::tabs-start

```python
class Solution:
    def solveNQueens(self, n: int) -> List[List[str]]:
        col = [False] * n
        posDiag = [False] * (n * 2)
        negDiag = [False] * (n * 2)
        res = []
        board = [["."] * n for i in range(n)]

        def backtrack(r):
            if r == n:
                copy = ["".join(row) for row in board]
                res.append(copy)
                return
            for c in range(n):
                if col[c] or posDiag[r + c] or negDiag[r - c + n]:
                    continue
                col[c] = True
                posDiag[r + c] = True
                negDiag[r - c + n] = True
                board[r][c] = "Q"

                backtrack(r + 1)

                col[c] = False
                posDiag[r + c] = False
                negDiag[r - c + n] = False
                board[r][c] = "."

        backtrack(0)
        return res
```

```java
public class Solution {
    boolean[] col, posDiag, negDiag;
    List<List<String>> res;
    char[][] board;

    public List<List<String>> solveNQueens(int n) {
        col = new boolean[n];
        posDiag = new boolean[2 * n];
        negDiag = new boolean[2 * n];
        res = new ArrayList<>();
        board = new char[n][n];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                board[i][j] = '.';
            }
        }
        backtrack(0, n);
        return res;
    }

    private void backtrack(int r, int n) {
        if (r == n) {
            List<String> copy = new ArrayList<>();
            for (char[] row : board) {
                copy.add(new String(row));
            }
            res.add(copy);
            return;
        }
        for (int c = 0; c < n; c++) {
            if (col[c] || posDiag[r + c] || negDiag[r - c + n]) {
                continue;
            }
            col[c] = true;
            posDiag[r + c] = true;
            negDiag[r - c + n] = true;
            board[r][c] = 'Q';

            backtrack(r + 1, n);

            col[c] = false;
            posDiag[r + c] = false;
            negDiag[r - c + n] = false;
            board[r][c] = '.';
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {string[][]}
   */
  solveNQueens(n: number): string[][] {
    const col: boolean[] = Array(n).fill(false);
    const posDiag: boolean[] = Array(2 * n).fill(false);
    const negDiag: boolean[] = Array(2 * n).fill(false);
    const res: string[][] = [];
    const board: string[][] = Array.from({ length: n }, () => Array(n).fill('.'));

    /**
     * @param {number} r
     * @return {void}
     */
    function backtrack(r: number): void {
      if (r === n) {
        res.push(board.map((row) => row.join('')));
        return;
      }
      for (let c = 0; c < n; c++) {
        if (col[c] || posDiag[r + c] || negDiag[r - c + n]) {
          continue;
        }
        col[c] = true;
        posDiag[r + c] = true;
        negDiag[r - c + n] = true;
        board[r][c] = 'Q';

        backtrack(r + 1);

        col[c] = false;
        posDiag[r + c] = false;
        negDiag[r - c + n] = false;
        board[r][c] = '.';
      }
    }

    backtrack(0);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n!)$
- Space complexity: $O(n ^ 2)$

## 4. Backtracking (Bit Mask)

### Intuition

This is the **most optimized backtracking approach** for the N-Queens problem.

Instead of using arrays or hash sets to track occupied columns and diagonals, we use **bit masks (integers)**.  
Each bit represents whether a column or diagonal is already occupied.

Why this works well:

- Integers allow **O(1)** checks using bitwise operations
- Uses **very little memory**
- Faster than arrays/sets in practice

For a queen placed at position `(row, col)`:

- **Column mask** → bit `col`
- **Positive diagonal (`/`)** → bit `(row + col)`
- **Negative diagonal (`\`)** → bit `(row - col + n)`

If any of these bits are already set, placing a queen there causes a conflict.

We still place queens **row by row**, but conflict checks are done using bitwise AND.

### Algorithm

1. Initialize three integers (bit masks):
   - `col` → tracks used columns
   - `posDiag` → tracks `row + col`
   - `negDiag` → tracks `row - col + n`
2. Initialize an empty `n x n` board filled with `"."`.
3. Start backtracking from row `0`.
4. For each `c` (column) in the current `r` (row):
   - Check conflicts using bitwise AND:
     - `col & (1 << c)`
     - `posDiag & (1 << (r + c))`
     - `negDiag & (1 << (r - c + n))`
   - If any is set → skip
5. If safe:
   - Set bits using XOR (`^=`) to mark column and diagonals
   - Place `"Q"` at `(r, c)`
   - Recurse to row `r + 1`
6. If `r == n`:
   - Convert the board to string format and save it
7. Backtrack:
   - Remove the queen
   - Toggle the same bits back using XOR
8. Continue until all valid boards are generated.

::tabs-start

```python
class Solution:
    def solveNQueens(self, n: int) -> List[List[str]]:
        col = 0
        posDiag = 0
        negDiag = 0
        res = []
        board = [["."] * n for i in range(n)]

        def backtrack(r):
            nonlocal col, posDiag, negDiag
            if r == n:
                copy = ["".join(row) for row in board]
                res.append(copy)
                return
            for c in range(n):
                if ((col & (1 << c)) or (posDiag & (1 << (r + c)))
                    or (negDiag & (1 << (r - c + n)))):
                    continue
                col ^= (1 << c)
                posDiag ^= (1 << (r + c))
                negDiag ^= (1 << (r - c + n))
                board[r][c] = "Q"

                backtrack(r + 1)

                col ^= (1 << c)
                posDiag ^= (1 << (r + c))
                negDiag ^= (1 << (r - c + n))
                board[r][c] = "."

        backtrack(0)
        return res
```

```java
public class Solution {
    int col = 0, posDiag = 0, negDiag = 0;
    List<List<String>> res;
    char[][] board;

    public List<List<String>> solveNQueens(int n) {
        res = new ArrayList<>();
        board = new char[n][n];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                board[i][j] = '.';
            }
        }
        backtrack(0, n);
        return res;
    }

    private void backtrack(int r, int n) {
        if (r == n) {
            List<String> copy = new ArrayList<>();
            for (char[] row : board) {
                copy.add(new String(row));
            }
            res.add(copy);
            return;
        }
        for (int c = 0; c < n; c++) {
            if ((col & (1 << c)) > 0 || (posDiag & (1 << (r + c))) > 0
                 || (negDiag & (1 << (r - c + n))) > 0) {
                continue;
            }
            col ^= (1 << c);
            posDiag ^= (1 << (r + c));
            negDiag ^= (1 << (r - c + n));
            board[r][c] = 'Q';

            backtrack(r + 1, n);

            col ^= (1 << c);
            posDiag ^= (1 << (r + c));
            negDiag ^= (1 << (r - c + n));
            board[r][c] = '.';
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {string[][]}
   */
  solveNQueens(n: number): string[][] {
    let col = 0,
      posDiag = 0,
      negDiag = 0;
    const res: string[][] = [];
    const board: string[][] = Array.from({ length: n }, () => Array(n).fill('.'));

    /**
     * @param {number} r
     * @return {void}
     */
    function backtrack(r: number): void {
      if (r === n) {
        res.push(board.map((row) => row.join('')));
        return;
      }
      for (let c = 0; c < n; c++) {
        if (
          (col & (1 << c)) > 0 ||
          (posDiag & (1 << (r + c))) > 0 ||
          (negDiag & (1 << (r - c + n))) > 0
        ) {
          continue;
        }
        col ^= 1 << c;
        posDiag ^= 1 << (r + c);
        negDiag ^= 1 << (r - c + n);
        board[r][c] = 'Q';

        backtrack(r + 1);

        col ^= 1 << c;
        posDiag ^= 1 << (r + c);
        negDiag ^= 1 << (r - c + n);
        board[r][c] = '.';
      }
    }

    backtrack(0);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n!)$
- Space complexity: $O(n ^ 2)$

## Common Pitfalls

### Checking Only Columns and Forgetting Diagonals

A frequent mistake is checking only whether a column is occupied while neglecting diagonal conflicts. Queens attack along both diagonals, so you must verify the upper-left diagonal (where `row - col` is constant) and the upper-right diagonal (where `row + col` is constant). Missing either diagonal check will produce invalid board configurations.

### Incorrect Diagonal Index Calculation

When using arrays to track diagonal occupancy, the negative diagonal `row - col` can produce negative indices. You must offset this value by adding `n` (i.e., use `row - col + n`) to ensure valid array indices. Forgetting this offset causes array index out of bounds errors or incorrect diagonal tracking.

### Forgetting to Backtrack State

After recursively exploring a placement and returning, you must undo the state changes (remove the queen from sets/arrays and reset the board position to `"."`). Failing to properly backtrack leaves stale state that incorrectly blocks future valid placements, causing the algorithm to miss valid solutions.

### Scanning Below Current Row in Safety Check

Since queens are placed row by row from top to bottom, only rows above the current row can contain previously placed queens. A common error is scanning the entire column or both diagonal directions (up and down). This is wasteful at best and can cause incorrect behavior if the board is not properly initialized. Only check upward directions: the column above, upper-left diagonal, and upper-right diagonal.

### Not Creating a Deep Copy of the Board When Saving Solutions

When a valid configuration is found, you must create a copy of the board before adding it to the results. Simply appending a reference to the same board object means all stored solutions will reflect subsequent modifications during backtracking. Always convert each row to a new string and create a fresh list for each solution.
