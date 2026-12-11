---
number: 1568
title: Minimum Number of Days to Disconnect Island
difficulty: Hard
pattern: Advanced Graphs
summary: 'A grid holds land (1) and water (0). The land counts as connected if there is exactly one island. Each day, you can turn one piece of land into water. How many days until it is no longer connected?'
example: { input: 'grid = [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]', output: '2' }
complexity: 'The grid is at most 30 by 30. `O((m · n)²)` is fast enough.'
hints:
  - 'Look at a corner of the island. How many neighbours can it have?'
  - 'So how large can the answer get, at most?'
  - 'When is it 0, and when is it 1?'
---
## 1. Never More Than Two

### Intuition

It sounds like a search through many combinations. But look at the piece of land that's furthest up, and among those the furthest to the left. There's nothing above it and nothing on its left. So it has at most **two** neighbours. Take those away, and it's cut off.

So the answer is 0, 1 or 2. That makes it easy:

- **0**, if there isn't exactly one island to begin with.
- **1**, if there's a single piece whose removal is enough. Try each one.
- **2**, otherwise.

What about islands of one or two pieces, where nothing can be cut off? With one piece, remove it: no island is left, and that isn't "exactly one" either. So 1. With two pieces, removing one leaves a single island, so it takes 2.

### Algorithm

1. Write a function that counts the islands with a search.
2. If it isn't 1, return 0.
3. Turn each piece of land into water, count again, and turn it back. If the count isn't 1, return 1.
4. Return 2.

::tabs-start

```python
class Solution:
    def minDays(self, grid: List[List[int]]) -> int:
        land = {(r, c) for r, row in enumerate(grid) for c, cell in enumerate(row) if cell}

        def one_island(cells: set) -> bool:
            if not cells:
                return False
            start = next(iter(cells))
            seen, stack = {start}, [start]
            while stack:
                r, c = stack.pop()
                for other in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if other in cells and other not in seen:
                        seen.add(other)
                        stack.append(other)
            return len(seen) == len(cells)

        if not one_island(land):
            return 0
        if any(not one_island(land - {cell}) for cell in land):
            return 1
        return 2
```

```python check
s = Solution()
assert s.minDays([[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]) == 2
assert s.minDays([[1, 1]]) == 2 and s.minDays([[1]]) == 1
assert s.minDays([[1, 0, 1]]) == 0 and s.minDays([[0]]) == 0
assert s.minDays([[1, 1, 1]]) == 1
```

```typescript
function minDays(grid: number[][]): number {
    const columns = grid[0].length;
    const land = new Set<number>();
    grid.forEach((row, r) => row.forEach((cell, c) => cell && land.add(r * columns + c)));

    function oneIsland(without: number): boolean {
        const start = [...land].find((cell) => cell !== without);
        if (start === undefined) return false;
        const seen = new Set([start]);
        for (const cell of seen) {
            const c = cell % columns;
            const around = [cell - columns, cell + columns];
            if (c > 0) around.push(cell - 1);
            if (c < columns - 1) around.push(cell + 1);
            for (const other of around) if (land.has(other) && other !== without) seen.add(other);
        }
        return seen.size === land.size - (land.has(without) ? 1 : 0);
    }

    if (!oneIsland(-1)) return 0;
    return [...land].some((cell) => !oneIsland(cell)) ? 1 : 2;
}
```

```typescript check
assert.equal(minDays([[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]), 2);
assert.deepEqual([minDays([[1, 1]]), minDays([[1]]), minDays([[1, 0, 1]]), minDays([[1, 1, 1]])], [2, 1, 0, 1]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((m \cdot n)^2)$. One search for each piece of land
- Space complexity: $O(m \cdot n)$

## 2. One Search for the Weak Point

### Intuition

"Is there a single piece whose removal tears the island apart?" That's the question about **articulation points**. One depth-first search with `time` and `low` answers it, instead of one search per piece.

For a piece that isn't the start: if something below can't get past it, so `low[other] >= time[cell]`, it's a weak point. The start is one if the search went down from it more than once.

### Algorithm

1. Search from the first piece of land, with `time` and `low`.
2. If the search didn't reach all the land, or there's none, return 0.
3. If there's only one piece, or a weak point was found, return 1. Otherwise 2.

::tabs-start

```python
class Solution:
    def minDays(self, grid: List[List[int]]) -> int:
        land = {(r, c) for r, row in enumerate(grid) for c, cell in enumerate(row) if cell}
        if not land:
            return 0
        time, low = {}, {}
        weak = False

        def visit(cell, parent) -> None:
            nonlocal weak
            time[cell] = low[cell] = len(time)
            below = 0
            r, c = cell
            for other in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if other not in land or other == parent:
                    continue
                if other in time:
                    low[cell] = min(low[cell], time[other])
                else:
                    below += 1
                    visit(other, cell)
                    low[cell] = min(low[cell], low[other])
                    if parent and low[other] >= time[cell]:
                        weak = True
            if not parent and below > 1:
                weak = True

        visit(next(iter(land)), None)
        if len(time) < len(land):
            return 0
        return 1 if weak or len(land) == 1 else 2
```

```python check
import random
s = Solution()
assert s.minDays([[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]) == 2
assert s.minDays([[1, 1]]) == 2 and s.minDays([[1]]) == 1
assert s.minDays([[1, 0, 1]]) == 0 and s.minDays([[0]]) == 0
def one(cells):
    if not cells: return False
    a = next(iter(cells)); seen = {a}; st = [a]
    while st:
        r, c = st.pop()
        for o in ((r+1,c),(r-1,c),(r,c+1),(r,c-1)):
            if o in cells and o not in seen: seen.add(o); st.append(o)
    return len(seen) == len(cells)
for _ in range(300):
    g = [[int(random.random() < .7) for _ in range(4)] for _ in range(4)]
    land = {(r, c) for r in range(4) for c in range(4) if g[r][c]}
    want = 0 if not one(land) else 1 if any(not one(land - {x}) for x in land) else 2
    assert s.minDays(g) == want
```

```typescript
function minDays(grid: number[][]): number {
    const columns = grid[0].length;
    const land = new Set<number>();
    grid.forEach((row, r) => row.forEach((cell, c) => cell && land.add(r * columns + c)));
    if (land.size === 0) return 0;

    const time = new Map<number, number>(), low = new Map<number, number>();
    let weak = false;

    function visit(cell: number, parent: number): void {
        const now = time.size;
        time.set(cell, now);
        low.set(cell, now);
        let below = 0;
        const c = cell % columns;
        const around = [cell - columns, cell + columns];
        if (c > 0) around.push(cell - 1);
        if (c < columns - 1) around.push(cell + 1);
        for (const other of around) {
            if (!land.has(other) || other === parent) continue;
            if (time.has(other)) {
                low.set(cell, Math.min(low.get(cell)!, time.get(other)!));
                continue;
            }
            below++;
            visit(other, cell);
            low.set(cell, Math.min(low.get(cell)!, low.get(other)!));
            if (parent >= 0 && low.get(other)! >= now) weak = true;
        }
        if (parent < 0 && below > 1) weak = true;
    }

    visit([...land][0], -1);
    if (time.size < land.size) return 0;
    return weak || land.size === 1 ? 1 : 2;
}
```

```typescript check
assert.equal(minDays([[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0]]), 2);
assert.deepEqual([minDays([[1, 1]]), minDays([[1]]), minDays([[1, 0, 1]]), minDays([[1, 1, 1]])], [2, 1, 0, 1]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m \cdot n)$
- Space complexity: $O(m \cdot n)$

## Common Pitfalls

### Trying pairs of pieces

If you don't notice that 2 is always enough, you start looking for the best pair. Before you write a search, ask how large the answer can get at all.

### No land counts as disconnected

"Connected" means exactly one island. With none, the answer is 0. And after removing a single last piece, it isn't connected any more.
