## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Sets** - Used to track seen digits in rows, columns, and boxes for duplicate detection
- **2D Array Traversal** - Understanding how to iterate through a 9x9 grid and compute box indices
- **Bit Manipulation** - The optimized solution uses bitmasks to represent seen digits compactly

## 1. Brute Force

### Intuition

A valid Sudoku board must follow three rules:

1. Each **row** can contain digits `1–9` at most once.
2. Each **column** can contain digits `1–9` at most once.
3. Each **3×3 box** can contain digits `1–9` at most once.

We can directly check all these conditions one by one.  
For every row, every column, and every 3×3 box, we keep a set of seen digits and make sure no number appears twice.  
If we ever find a duplicate in any of these three checks, the board is invalid.

### Algorithm

1. **Check all rows**:
   - For each row index `row` from `0` to `8`:
     - Create an empty set `seen`.
     - For each column index `i` from `0` to `8`:
       - Skip if the cell is `"."`.
       - If the value is already in `seen`, return `false`.
       - Otherwise, add it to `seen`.

2. **Check all columns**:
   - For each column index `col` from `0` to `8`:
     - Create an empty set `seen`.
     - For each row index `i` from `0` to `8`:
       - Skip if the cell is `"."`.
       - If the value is already in `seen`, return `false`.
       - Otherwise, add it to `seen`.

3. **Check all 3×3 boxes**:
   - Number the 3×3 boxes from `0` to `8`.
   - For each `square`:
     - Create an empty set `seen`.
     - For `i` in `0..2` and `j` in `0..2`:
       - Compute:
         - `row = (square // 3) * 3 + i`
         - `col = (square % 3) * 3 + j`
       - Skip if the cell is `"."`.
       - If the value is already in `seen`, return `false`.
       - Otherwise, add it to `seen`.

4. If all rows, columns, and 3×3 boxes pass these checks without duplicates, return `true`.

::tabs-start

```python
class Solution:
    def isValidSudoku(self, board: List[List[str]]) -> bool:
        for row in range(9):
            seen = set()
            for i in range(9):
                if board[row][i] == ".":
                    continue
                if board[row][i] in seen:
                    return False
                seen.add(board[row][i])

        for col in range(9):
            seen = set()
            for i in range(9):
                if board[i][col] == ".":
                    continue
                if board[i][col] in seen:
                    return False
                seen.add(board[i][col])

        for square in range(9):
            seen = set()
            for i in range(3):
                for j in range(3):
                    row = (square//3) * 3 + i
                    col = (square % 3) * 3 + j
                    if board[row][col] == ".":
                        continue
                    if board[row][col] in seen:
                        return False
                    seen.add(board[row][col])
        return True
```

```java
public class Solution {
    public boolean isValidSudoku(char[][] board) {
        for (int row = 0; row < 9; row++) {
            Set<Character> seen = new HashSet<>();
            for (int i = 0; i < 9; i++) {
                if (board[row][i] == '.') continue;
                if (seen.contains(board[row][i])) return false;
                seen.add(board[row][i]);
            }
        }

        for (int col = 0; col < 9; col++) {
            Set<Character> seen = new HashSet<>();
            for (int i = 0; i < 9; i++) {
                if (board[i][col] == '.') continue;
                if (seen.contains(board[i][col])) return false;
                seen.add(board[i][col]);
            }
        }

        for (int square = 0; square < 9; square++) {
            Set<Character> seen = new HashSet<>();
            for (int i = 0; i < 3; i++) {
                for (int j = 0; j < 3; j++) {
                    int row = (square / 3) * 3 + i;
                    int col = (square % 3) * 3 + j;
                    if (board[row][col] == '.') continue;
                    if (seen.contains(board[row][col])) return false;
                    seen.add(board[row][col]);
                }
            }
        }

        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[][]} board
   * @return {boolean}
   */
  isValidSudoku(board: string[][]): boolean {
    for (let row = 0; row < 9; row++) {
      let seen = new Set<string>();
      for (let i = 0; i < 9; i++) {
        if (board[row][i] === '.') continue;
        if (seen.has(board[row][i])) return false;
        seen.add(board[row][i]);
      }
    }

    for (let col = 0; col < 9; col++) {
      let seen = new Set<string>();
      for (let i = 0; i < 9; i++) {
        if (board[i][col] === '.') continue;
        if (seen.has(board[i][col])) return false;
        seen.add(board[i][col]);
      }
    }

    for (let square = 0; square < 9; square++) {
      let seen = new Set<string>();
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          let row = Math.floor(square / 3) * 3 + i;
          let col = (square % 3) * 3 + j;
          if (board[row][col] === '.') continue;
          if (seen.has(board[row][col])) return false;
          seen.add(board[row][col]);
        }
      }
    }

    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 2. Hash Set (One Pass)

### Intuition

Instead of checking rows, columns, and 3×3 boxes separately, we can validate the entire Sudoku board in **one single pass**.  
For each cell, we check whether the digit has already appeared in:

1. the same **row**
2. the same **column**
3. the same **3×3 box**

We track these using three hash sets:

- `rows[r]` keeps digits seen in row `r`
- `cols[c]` keeps digits seen in column `c`
- `squares[(r // 3, c // 3)]` keeps digits in the 3×3 box

If a digit appears again in any of these places, the board is invalid.

### Algorithm

1. Create three hash maps of sets:
   - `rows` to track digits in each row
   - `cols` to track digits in each column
   - `squares` to track digits in each 3×3 sub-box, keyed by `(r // 3, c // 3)`

2. Loop through every cell in the board:
   - Skip the cell if it contains `"."`.
   - Let `val` be the digit in the cell.
   - If `val` is already in:
     - `rows[r]` → duplicate in the row
     - `cols[c]` → duplicate in the column
     - `squares[(r // 3, c // 3)]` → duplicate in the 3×3 box
       Then return `false`.

3. Otherwise, add the digit to all three sets:
   - `rows[r]`
   - `cols[c]`
   - `squares[(r // 3, c // 3)]`

4. If the whole board is scanned without detecting duplicates, return `true`.

::tabs-start

```python
class Solution:
    def isValidSudoku(self, board: List[List[str]]) -> bool:
        cols = defaultdict(set)
        rows = defaultdict(set)
        squares = defaultdict(set)

        for r in range(9):
            for c in range(9):
                if board[r][c] == ".":
                    continue
                if ( board[r][c] in rows[r]
                    or board[r][c] in cols[c]
                    or board[r][c] in squares[(r // 3, c // 3)]):
                    return False

                cols[c].add(board[r][c])
                rows[r].add(board[r][c])
                squares[(r // 3, c // 3)].add(board[r][c])

        return True
```

```java
public class Solution {
    public boolean isValidSudoku(char[][] board) {
        Map<Integer, Set<Character>> cols = new HashMap<>();
        Map<Integer, Set<Character>> rows = new HashMap<>();
        Map<String, Set<Character>> squares = new HashMap<>();

        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') continue;

                String squareKey = (r / 3) + "," + (c / 3);

                if (rows.computeIfAbsent(r, k -> new HashSet<>()).contains(board[r][c]) ||
                    cols.computeIfAbsent(c, k -> new HashSet<>()).contains(board[r][c]) ||
                    squares.computeIfAbsent(squareKey, k -> new HashSet<>()).contains(board[r][c])) {
                    return false;
                }

                rows.get(r).add(board[r][c]);
                cols.get(c).add(board[r][c]);
                squares.get(squareKey).add(board[r][c]);
            }
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[][]} board
   * @return {boolean}
   */
  isValidSudoku(board: string[][]): boolean {
    const cols = new Map<number, Set<string>>();
    const rows = new Map<number, Set<string>>();
    const squares = new Map<string, Set<string>>();

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === '.') continue;

        const squareKey = `${Math.floor(r / 3)},${Math.floor(c / 3)}`;

        if (
          (rows.get(r) && rows.get(r)!.has(board[r][c])) ||
          (cols.get(c) && cols.get(c)!.has(board[r][c])) ||
          (squares.get(squareKey) && squares.get(squareKey)!.has(board[r][c]))
        ) {
          return false;
        }

        if (!rows.has(r)) rows.set(r, new Set());
        if (!cols.has(c)) cols.set(c, new Set());
        if (!squares.has(squareKey)) squares.set(squareKey, new Set());

        rows.get(r)!.add(board[r][c]);
        cols.get(c)!.add(board[r][c]);
        squares.get(squareKey)!.add(board[r][c]);
      }
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n ^ 2)$

## 3. Bitmask

### Intuition

Every digit from `1` to `9` can be represented using a single bit in an integer.  
For example, digit `1` uses bit `0`, digit `2` uses bit `1`, …, digit `9` uses bit `8`.  
This means we can track which digits have appeared in a row, column, or 3×3 box using just **one integer per row/column/box** instead of a hash set.

When we encounter a digit, we compute its bit position and check:

- if that bit is already set in the row → duplicate in row
- if that bit is already set in the column → duplicate in column
- if that bit is already set in the box → duplicate in box

If none of these checks fail, we “turn on” that bit to mark the digit as seen.  
This approach is both memory efficient and fast.

### Algorithm

1. Create three arrays of size 9:
   - `rows[i]` stores bits for digits seen in row `i`
   - `cols[i]` stores bits for digits seen in column `i`
   - `squares[i]` stores bits for digits seen in 3×3 box `i`

2. Loop through each cell `(r, c)` of the board:
   - Skip if the cell contains `"."`.
   - Convert the digit to a bit index: `val = int(board[r][c]) - 1`.
   - Compute the mask: `mask = 1 << val`.

3. Check for duplicates:
   - If `mask` is already set in `rows[r]`, return `false`.
   - If `mask` is already set in `cols[c]`, return `false`.
   - If `mask` is already set in `squares[(r // 3) * 3 + (c // 3)]`, return `false`.

4. Mark the digit as seen:
   - `rows[r] |= mask`
   - `cols[c] |= mask`
   - `squares[(r // 3) * 3 + (c // 3)] |= mask`

5. If all cells are processed without conflicts, return `true`.

::tabs-start

```python
class Solution:
    def isValidSudoku(self, board: List[List[str]]) -> bool:
        rows = [0] * 9
        cols = [0] * 9
        squares = [0] * 9

        for r in range(9):
            for c in range(9):
                if board[r][c] == ".":
                    continue

                val = int(board[r][c]) - 1
                if (1 << val) & rows[r]:
                    return False
                if (1 << val) & cols[c]:
                    return False
                if (1 << val) & squares[(r // 3) * 3 + (c // 3)]:
                    return False

                rows[r] |= (1 << val)
                cols[c] |= (1 << val)
                squares[(r // 3) * 3 + (c // 3)] |= (1 << val)

        return True
```

```java
public class Solution {
    public boolean isValidSudoku(char[][] board) {
        int[] rows = new int[9];
        int[] cols = new int[9];
        int[] squares = new int[9];

        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                if (board[r][c] == '.') continue;

                int val = board[r][c] - '1';

                if ((rows[r] & (1 << val)) > 0 || (cols[c] & (1 << val)) > 0 ||
                    (squares[(r / 3) * 3 + (c / 3)] & (1 << val)) > 0) {
                    return false;
                }

                rows[r] |= (1 << val);
                cols[c] |= (1 << val);
                squares[(r / 3) * 3 + (c / 3)] |= (1 << val);
            }
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[][]} board
   * @return {boolean}
   */
  isValidSudoku(board: string[][]): boolean {
    let rows: number[] = new Array(9).fill(0);
    let cols: number[] = new Array(9).fill(0);
    let squares: number[] = new Array(9).fill(0);

    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === '.') continue;

        let val = Number(board[r][c]) - 1;

        if (
          rows[r] & (1 << val) ||
          cols[c] & (1 << val) ||
          squares[Math.floor(r / 3) * 3 + Math.floor(c / 3)] & (1 << val)
        ) {
          return false;
        }

        rows[r] |= 1 << val;
        cols[c] |= 1 << val;
        squares[Math.floor(r / 3) * 3 + Math.floor(c / 3)] |= 1 << val;
      }
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## Common Pitfalls

### Wrong Box Index Calculation

The 3x3 box index formula `(r // 3) * 3 + (c // 3)` is easy to get wrong. A common mistake is using `(r // 3, c // 3)` as a tuple key but forgetting integer division, or computing `r // 3 + c // 3` which doesn't uniquely identify boxes.

```python
# Wrong: doesn't uniquely identify boxes
box_idx = r // 3 + c // 3  # Box (0,1) and (1,0) both give 1
# Correct: unique box index 0-8
box_idx = (r // 3) * 3 + c // 3
```

### Not Skipping Empty Cells

Empty cells are represented by `"."` and should be skipped entirely. Forgetting to check for empty cells before processing will cause errors or incorrect duplicate detection.

### Checking Validity vs Solvability

This problem only checks if the current board state is valid, not whether the puzzle is solvable. A board with no duplicates is valid even if it's impossible to complete.

### Processing the Same Cell Multiple Times

When iterating through the board, make sure each cell is only processed once. Some implementations accidentally check the same digit multiple times when validating rows, columns, and boxes separately.
