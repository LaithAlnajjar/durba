---
number: 305
title: Number of Islands II
difficulty: Hard
pattern: Graphs
summary: 'A grid starts as water. One square after another turns into land. After each, say how many islands there are. Squares that touch up, down, left or right belong to the same island.'
example: { input: 'm = 3, n = 3, positions = [[0, 0], [0, 1], [1, 2], [2, 1]]', output: '[1, 1, 2, 3]' }
complexity: 'Aim for nearly constant time for each of the `k` new squares.'
hints:
  - 'Counting all islands after each square works. What is wasted?'
  - 'A new square touches at most four others. What can it change?'
  - 'It starts as an island of its own. Then it may join its neighbours together.'
---
## 1. Count Again Each Time

### Intuition

After each new square, walk through the whole grid and count the islands, as in the first version of this problem. It's right, but nearly all of the work is the same as the time before.

### Algorithm

1. Add the square to the land.
2. Start a walk at each land square that hasn't been seen, and count the walks.

::tabs-start

```python
class Solution:
    def numIslands2(self, m: int, n: int, positions: List[List[int]]) -> List[int]:
        land = set()
        answer = []
        for r, c in positions:
            land.add((r, c))
            seen = set()
            islands = 0
            for start in land:
                if start in seen:
                    continue
                islands += 1
                stack = [start]
                while stack:
                    square = stack.pop()
                    if square in seen or square not in land:
                        continue
                    seen.add(square)
                    y, x = square
                    stack.extend([(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)])
            answer.append(islands)
        return answer
```

```python check
s = Solution()
assert s.numIslands2(3, 3, [[0, 0], [0, 1], [1, 2], [2, 1]]) == [1, 1, 2, 3]
assert s.numIslands2(1, 1, [[0, 0], [0, 0]]) == [1, 1]
assert s.numIslands2(3, 3, [[0, 1], [1, 0], [1, 2], [2, 1], [1, 1]]) == [1, 2, 3, 4, 1]
```

```typescript
function numIslands2(m: number, n: number, positions: number[][]): number[] {
    const land = new Set<string>();
    return positions.map(([r, c]) => {
        land.add(`${r},${c}`);
        const seen = new Set<string>();
        let islands = 0;
        for (const start of land) {
            if (seen.has(start)) continue;
            islands++;
            const stack = [start];
            while (stack.length > 0) {
                const square = stack.pop()!;
                if (seen.has(square) || !land.has(square)) continue;
                seen.add(square);
                const [y, x] = square.split(',').map(Number);
                stack.push(`${y + 1},${x}`, `${y - 1},${x}`, `${y},${x + 1}`, `${y},${x - 1}`);
            }
        }
        return islands;
    });
}
```

```typescript check
assert.deepEqual(numIslands2(3, 3, [[0, 0], [0, 1], [1, 2], [2, 1]]), [1, 1, 2, 3]);
assert.deepEqual(numIslands2(1, 1, [[0, 0], [0, 0]]), [1, 1]);
assert.deepEqual(numIslands2(3, 3, [[0, 1], [1, 0], [1, 2], [2, 1], [1, 1]]), [1, 2, 3, 4, 1]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(k^2)$ for $k$ new squares
- Space complexity: $O(k)$

## 2. Union-Find

### Intuition

What can one new square change? At first it's an island of its own, so there's **one more**. Then look at its four neighbours. Each one that's land gets joined with it. If the two weren't connected yet, two islands become one, so there's **one fewer**.

If the square lies between two parts of the **same** island, only the first of them counts. The second union finds that the roots are already equal. That's just what Union-Find tells you for free.

Land never turns back into water, so groups only grow. That's the condition for this method.

### Algorithm

1. If the square is land already, the number stays as it is.
2. Otherwise make it a group of its own and add 1.
3. For each neighbour that's land: if the roots differ, join them and subtract 1.
4. Write down the number.

::tabs-start

```python
class Solution:
    def numIslands2(self, m: int, n: int, positions: List[List[int]]) -> List[int]:
        parent = {}
        size = {}

        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        islands = 0
        answer = []
        for r, c in positions:
            if (r, c) not in parent:
                parent[r, c] = (r, c)
                size[r, c] = 1
                islands += 1
                for other in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if other not in parent:
                        continue
                    big, small = find((r, c)), find(other)
                    if big == small:
                        continue
                    if size[big] < size[small]:
                        big, small = small, big
                    parent[small] = big
                    size[big] += size[small]
                    islands -= 1
            answer.append(islands)
        return answer
```

```python check
s = Solution()
assert s.numIslands2(3, 3, [[0, 0], [0, 1], [1, 2], [2, 1]]) == [1, 1, 2, 3]
assert s.numIslands2(1, 1, [[0, 0], [0, 0]]) == [1, 1]
assert s.numIslands2(3, 3, [[0, 1], [1, 0], [1, 2], [2, 1], [1, 1]]) == [1, 2, 3, 4, 1]
assert s.numIslands2(2, 2, [[0, 0], [0, 1], [1, 0], [1, 1]]) == [1, 1, 1, 1]
```

```typescript
function numIslands2(m: number, n: number, positions: number[][]): number[] {
    const parent: number[] = new Array(m * n).fill(-1); // -1: water
    const size: number[] = new Array(m * n).fill(1);

    function find(x: number): number {
        while (parent[x] !== x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }

    let islands = 0;
    return positions.map(([r, c]) => {
        const square = r * n + c;
        if (parent[square] !== -1) return islands;
        parent[square] = square;
        islands++;
        for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
            if (nr < 0 || nr >= m || nc < 0 || nc >= n || parent[nr * n + nc] === -1) continue;
            let big = find(square), small = find(nr * n + nc);
            if (big === small) continue;
            if (size[big] < size[small]) [big, small] = [small, big];
            parent[small] = big;
            size[big] += size[small];
            islands--;
        }
        return islands;
    });
}
```

```typescript check
assert.deepEqual(numIslands2(3, 3, [[0, 0], [0, 1], [1, 2], [2, 1]]), [1, 1, 2, 3]);
assert.deepEqual(numIslands2(1, 1, [[0, 0], [0, 0]]), [1, 1]);
assert.deepEqual(numIslands2(3, 3, [[0, 1], [1, 0], [1, 2], [2, 1], [1, 1]]), [1, 2, 3, 4, 1]);
assert.deepEqual(numIslands2(2, 2, [[0, 0], [0, 1], [1, 0], [1, 1]]), [1, 1, 1, 1]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: practically $O(k)$ with a map. With an array, add $O(m \cdot n)$ to fill it
- Space complexity: $O(k)$ with a map, $O(m \cdot n)$ with an array

## Common Pitfalls

### The same square twice

The input may name a square that's land already. Without a check, you'd count a new island, and break the one it belongs to by making the square its own parent again.

### Squares at the edge

With `r * n + c`, the square to the right of the last column is the first of the next row. Check the row and the column before you work out the number. A map with pairs as keys doesn't have this problem.
