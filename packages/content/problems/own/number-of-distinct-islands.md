---
number: 694
title: Number of Distinct Islands
difficulty: Medium
pattern: Graphs
summary: 'In a grid, 1 is land, and land that touches at a side forms an island. Two islands are the same if one can be moved onto the other, without turning it. Count the different ones.'
example: { input: 'grid = [[1, 1, 0, 1, 1], [1, 0, 0, 1, 0], [0, 0, 1, 0, 0]]', output: '2' }
complexity: 'Aim for `O(m * n)` time.'
hints:
  - 'You can already find islands. How would you describe the shape of one, so that its place on the map doesn’t matter?'
  - 'Describe each square relative to the first one you found.'
  - 'Two equal descriptions are one shape. Which structure counts different things?'
---
## 1. Positions Relative to the First Square

### Intuition

Find the islands with a normal search. While walking over one, write down for each square how far it is from the first square, in rows and columns. Moving an island changes all its positions by the same amount, so these differences stay the same.

The outer loops always meet an island at its topmost row, and there at its leftmost square. So two equal islands also start at the same square of their shape. Put each shape into a set, and count the set.

### Algorithm

1. Go through all squares. When you find land, start a search and remember its first square.
2. For each square of the island, store `(row - first row, column - first column)`, and turn it into water.
3. Put the finished shape into a set. Sort it first, or always search in the same order, so that equal shapes look equal.
4. Return the size of the set.

::tabs-start

```python
class Solution:
    def numDistinctIslands(self, grid: list[list[int]]) -> int:
        rows, columns = len(grid), len(grid[0])

        def shape_from(r0: int, c0: int) -> tuple:
            grid[r0][c0] = 0
            squares = [(r0, c0)]
            for r, c in squares:  # the list grows while we walk along it
                for nr, nc in ((r, c + 1), (r + 1, c), (r, c - 1), (r - 1, c)):
                    if 0 <= nr < rows and 0 <= nc < columns and grid[nr][nc]:
                        grid[nr][nc] = 0
                        squares.append((nr, nc))
            return tuple((r - r0, c - c0) for r, c in squares)

        shapes = set()
        for r in range(rows):
            for c in range(columns):
                if grid[r][c]:
                    shapes.add(shape_from(r, c))
        return len(shapes)
```

```python check
solve = Solution().numDistinctIslands
assert solve([[1, 1, 0, 1, 1], [1, 0, 0, 1, 0], [0, 0, 1, 0, 0]]) == 2
assert solve([[1, 1, 0, 0, 0], [1, 0, 0, 0, 1], [0, 0, 0, 1, 1]]) == 2
assert solve([[0]]) == 0
```

```typescript
function numDistinctIslands(grid: number[][]): number {
    function shapeFrom(r0: number, c0: number): string {
        grid[r0][c0] = 0;
        const squares = [[r0, c0]];
        for (const [r, c] of squares) { // the list grows while we walk along it
            for (const [nr, nc] of [[r, c + 1], [r + 1, c], [r, c - 1], [r - 1, c]]) {
                if (!grid[nr]?.[nc]) continue;
                grid[nr][nc] = 0;
                squares.push([nr, nc]);
            }
        }
        return squares.map(([r, c]) => `${r - r0},${c - c0}`).join(' ');
    }

    const shapes = new Set<string>();
    for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[0].length; c++) {
            if (grid[r][c]) shapes.add(shapeFrom(r, c));
        }
    }
    return shapes.size;
}
```

```typescript check
assert.equal(numDistinctIslands([[1, 1, 0, 1, 1], [1, 0, 0, 1, 0], [0, 0, 1, 0, 0]]), 2);
assert.equal(numDistinctIslands([[1, 1, 0, 0, 0], [1, 0, 0, 0, 1], [0, 0, 0, 1, 1]]), 2);
assert.equal(numDistinctIslands([[0]]), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m \cdot n)$
- Space complexity: $O(m \cdot n)$ for the shapes

## Common Pitfalls

### Comparing sizes only

A straight row of three and a corner of three have the same size and are different shapes.

### Writing down the path without the way back

Another popular way is to write down the directions of a recursive search, such as "right, down". Then you must also note when a call **ends**. Without it, different islands can give the same text.

### Text without a separator

`1` and `12` next to `11` and `2` both give "112". Put something between the numbers.

### Turned islands

Here, a turned island counts as a different one. If turning is allowed, make all eight versions of a shape, sort each, and keep the smallest as its name.
