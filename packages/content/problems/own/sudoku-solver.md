---
number: 37
title: Sudoku Solver
difficulty: Hard
pattern: Backtracking
summary: 'Fill the empty squares of a 9 by 9 sudoku, so that each row, each column and each 3 by 3 box holds every digit from 1 to 9 once. Change the board in place. There is exactly one solution.'
example: { input: 'board = [["5", "3", ".", ".", "7", …], …]', output: 'the same board without dots' }
complexity: 'The search is exponential in the number of empty squares, but the rules cut off nearly all of it.'
hints:
  - 'What would you do on paper, if no square had an obvious answer? Guess, go on, and come back if it fails.'
  - 'Checking a row, a column and a box for each guess is slow. What can you keep in mind, so that the check is a single look?'
  - 'Which empty square should you fill next? One with two possible digits tells you much more than one with seven.'
---
## 1. Fill Square by Square

### Intuition

Take the first empty square and try each digit that its row, column and box still allow. Then solve the rest the same way. If the rest can't be solved, take the digit out and try the next one.

Keep one set of used digits for each row, each column and each box. Then "is 7 allowed here?" is three quick lookups. The box of a square is found by whole division: row `r // 3`, column `c // 3`.

The search returns whether it succeeded. On success, stop at once and leave the board filled. Only a failure is undone.

### Algorithm

1. Note the given digits in their row, column and box, and list the empty squares.
2. Take the next empty square. If there is none, the board is solved.
3. For each digit that isn't in its three sets: place it, add it to the sets, and solve the rest.
4. If the rest succeeded, pass that on. Otherwise take the digit back and try the next.

::tabs-start

```python
class Solution:
    def solveSudoku(self, board: list[list[str]]) -> None:
        rows = [set() for _ in range(9)]
        columns = [set() for _ in range(9)]
        boxes = [set() for _ in range(9)]
        empty = []
        for r in range(9):
            for c in range(9):
                digit = board[r][c]
                if digit == ".":
                    empty.append((r, c))
                else:
                    for group in (rows[r], columns[c], boxes[r // 3 * 3 + c // 3]):
                        group.add(digit)

        def solve(i: int) -> bool:
            if i == len(empty):
                return True
            r, c = empty[i]
            groups = (rows[r], columns[c], boxes[r // 3 * 3 + c // 3])
            for digit in "123456789":
                if any(digit in group for group in groups):
                    continue
                board[r][c] = digit
                for group in groups:
                    group.add(digit)
                if solve(i + 1):
                    return True
                for group in groups:
                    group.remove(digit)
            board[r][c] = "."
            return False

        solve(0)
```

```python check
board = [list(row) for row in (
    "53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1",
    "7...2...6", ".6....28.", "...419..5", "....8..79")]
Solution().solveSudoku(board)
assert "".join(board[0]) == "534678912" and "".join(board[8]) == "345286179"
assert all(len(set(row)) == 9 for row in board) and all(len(set(col)) == 9 for col in zip(*board))
```

```typescript
function solveSudoku(board: string[][]): void {
    const nine = () => Array.from({ length: 9 }, () => new Set<string>());
    const [rows, columns, boxes] = [nine(), nine(), nine()];
    const groupsOf = (r: number, c: number) => [
        rows[r],
        columns[c],
        boxes[Math.floor(r / 3) * 3 + Math.floor(c / 3)],
    ];
    const empty: [number, number][] = [];
    for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
            if (board[r][c] === '.') empty.push([r, c]);
            else for (const group of groupsOf(r, c)) group.add(board[r][c]);
        }
    }

    function solve(i: number): boolean {
        if (i === empty.length) return true;
        const [r, c] = empty[i];
        const groups = groupsOf(r, c);
        for (const digit of '123456789') {
            if (groups.some((group) => group.has(digit))) continue;
            board[r][c] = digit;
            for (const group of groups) group.add(digit);
            if (solve(i + 1)) return true;
            for (const group of groups) group.delete(digit);
        }
        board[r][c] = '.';
        return false;
    }

    solve(0);
}
```

```typescript check
const board = [
    '53..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1',
    '7...2...6', '.6....28.', '...419..5', '....8..79',
].map((row) => [...row]);
solveSudoku(board);
assert.equal(board[0].join(''), '534678912');
assert.equal(board[8].join(''), '345286179');
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(9^m)$ at most, with $m$ empty squares. The sets keep it far below that.
- Space complexity: $O(m)$

## 2. The Hardest Square First

### Intuition

The first solution fills the squares in reading order. If the first row is nearly empty, it makes many free guesses before anything can go wrong.

Choose the square with the **fewest** possible digits. If one has a single option, there's nothing to guess. If one has none, the search turns back at once. Finding that square costs a look at all the empty ones, but the tree becomes so much smaller that it pays off many times over on hard boards.

### Algorithm

1. Collect the empty squares and the three kinds of sets, as before.
2. Find the empty square with the fewest allowed digits, and take it off the list.
3. Try each of its digits, and solve the rest.
4. If none works, clear the square, put it back on the list, and report failure.

::tabs-start

```python
class Solution:
    def solveSudoku(self, board: list[list[str]]) -> None:
        free = {}
        for i in range(9):
            for kind in ("row", "column", "box"):
                free[kind, i] = set("123456789")

        def groups(r: int, c: int) -> list[set[str]]:
            return [free["row", r], free["column", c], free["box", r // 3 * 3 + c // 3]]

        empty = set()
        for r in range(9):
            for c in range(9):
                if board[r][c] == ".":
                    empty.add((r, c))
                else:
                    for group in groups(r, c):
                        group.remove(board[r][c])

        def options(square: tuple[int, int]) -> set[str]:
            return set.intersection(*groups(*square))

        def solve() -> bool:
            if not empty:
                return True
            square = min(empty, key=lambda s: len(options(s)))
            r, c = square
            empty.remove(square)
            for digit in options(square):
                board[r][c] = digit
                for group in groups(r, c):
                    group.remove(digit)
                if solve():
                    return True
                for group in groups(r, c):
                    group.add(digit)
            board[r][c] = "."
            empty.add(square)
            return False

        solve()
```

```python check
board = [list(row) for row in (
    "53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1",
    "7...2...6", ".6....28.", "...419..5", "....8..79")]
Solution().solveSudoku(board)
assert "".join(board[0]) == "534678912" and "".join(board[8]) == "345286179"
hard = [list(row) for row in (
    "8........", "..36.....", ".7..9.2..", ".5...7...", "....457..",
    "...1...3.", "..1....68", "..85...1.", ".9....4..")]
Solution().solveSudoku(hard)
assert all(len(set(row)) == 9 for row in hard) and all(len(set(col)) == 9 for col in zip(*hard))
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(9^m)$ at most, and a small part of that in practice.
- Space complexity: $O(m)$

## Common Pitfalls

### Not stopping after success

The search has to report whether it succeeded. If every call simply continues with the next digit, it clears the finished board again on the way out.

### Getting the box wrong

`r // 3 + c // 3` gives the same number for different boxes. Multiply the row part by 3 first: `r // 3 * 3 + c // 3`. In TypeScript, division doesn't cut off, so use `Math.floor`.

### Forgetting one of the sets when undoing

A digit that stays in one of the three sets blocks that row, column or box for the rest of the search.
