---
number: 174
title: Dungeon Game
difficulty: Hard
pattern: 2-D DP
summary: 'A knight walks from the top left room to the bottom right one, moving only right or down. Each room adds to his health or takes from it, and it must never fall to 0 or below. With how much health must he start, at least?'
example: { input: 'dungeon = [[-2, -3, 3], [-5, -10, 1], [10, 30, -5]]', output: '7' }
complexity: 'Aim for `O(m · n)` time. One row of extra space is enough.'
hints:
  - 'Going forwards, which of two ways is better: one with more health left, or one that never fell so low?'
  - 'What if you ask the question from the other end: how much does he need when he enters this room?'
  - 'In the last room, he needs enough to be left with 1. And one room before?'
---
## 1. Work Back From the Goal

### Intuition

The obvious table goes forwards: what's the most health he can have in each room? But that isn't enough. One way may have more health now, while another never fell as low on the way. Which one is better depends on what's still to come. So a single number per room can't decide it.

Turn it round. Ask: **with how much health must he enter this room, so that he survives from here to the end?** That depends only on the rooms that come after.

He leaves this room to the right or downwards, and takes the way that needs **less**. Say the next room needs 5, and this one takes 3 from him. Then he must enter with 8. If this room gives him 3, then 2 are enough.

And if it gives him 10? Then he'd need −5. But he has to be alive when he enters, so he needs at least **1**.

```text
need = max(1, smaller need of the two next rooms − value of this room)
```

Behind the last room, he has to be left with 1.

### Algorithm

1. Make a table with an extra row and column filled with infinity. Put a 1 next to the goal.
2. Fill it from the bottom right to the top left with the formula above.
3. The answer is the value of the first room.

::tabs-start

```python
class Solution:
    def calculateMinimumHP(self, dungeon: List[List[int]]) -> int:
        rows, columns = len(dungeon), len(dungeon[0])
        need = [[float("inf")] * (columns + 1) for _ in range(rows + 1)]
        need[rows][columns - 1] = 1
        for r in range(rows - 1, -1, -1):
            for c in range(columns - 1, -1, -1):
                after = min(need[r + 1][c], need[r][c + 1])
                need[r][c] = max(1, after - dungeon[r][c])
        return need[0][0]
```

```python check
s = Solution()
assert s.calculateMinimumHP([[-2, -3, 3], [-5, -10, 1], [10, 30, -5]]) == 7
assert s.calculateMinimumHP([[0]]) == 1
assert s.calculateMinimumHP([[5, -20]]) == 16
```

```typescript
function calculateMinimumHP(dungeon: number[][]): number {
    const rows = dungeon.length, columns = dungeon[0].length;
    const need = Array.from({ length: rows + 1 }, () => new Array<number>(columns + 1).fill(Infinity));
    need[rows][columns - 1] = 1;
    for (let r = rows - 1; r >= 0; r--) {
        for (let c = columns - 1; c >= 0; c--) {
            const after = Math.min(need[r + 1][c], need[r][c + 1]);
            need[r][c] = Math.max(1, after - dungeon[r][c]);
        }
    }
    return need[0][0];
}
```

```typescript check
assert.equal(calculateMinimumHP([[-2, -3, 3], [-5, -10, 1], [10, 30, -5]]), 7);
assert.equal(calculateMinimumHP([[0]]), 1);
assert.equal(calculateMinimumHP([[5, -20]]), 16);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m \cdot n)$
- Space complexity: $O(m \cdot n)$

## 2. Guess the Health and Check It

### Intuition

If he survives with 10, he also survives with 11. So the answer can be found with a [binary search](/learn/binary-search): guess a starting health, and check whether it's enough.

The check goes forwards, and now it's simple: keep the **most** health in each room, and treat a room as closed if it falls to 0 or below. With a fixed start, more health is always better.

It's a little slower, but it's a good answer if the trick with the goal doesn't come to your mind.

### Algorithm

1. Search between 1 and a value that's certainly enough: 1 plus everything that the rooms could take.
2. For each guess, fill the table with the most health in each room.
3. Find the smallest guess with which he gets to the end.

::tabs-start

```python
class Solution:
    def calculateMinimumHP(self, dungeon: List[List[int]]) -> int:
        def survives(start: int) -> bool:
            row = [0] * len(dungeon[0])  # 0: can't be here alive
            for r, rooms in enumerate(dungeon):
                for c, value in enumerate(rooms):
                    if r == c == 0:
                        before = start
                    else:
                        before = max(row[c], row[c - 1] if c else 0)
                    row[c] = max(0, before + value) if before > 0 else 0
            return row[-1] > 0

        left = 1
        right = 1 + sum(-value for rooms in dungeon for value in rooms if value < 0)
        while left < right:
            middle = (left + right) // 2
            if survives(middle):
                right = middle
            else:
                left = middle + 1
        return left
```

```python check
s = Solution()
assert s.calculateMinimumHP([[-2, -3, 3], [-5, -10, 1], [10, 30, -5]]) == 7
assert s.calculateMinimumHP([[0]]) == 1
assert s.calculateMinimumHP([[5, -20]]) == 16
assert s.calculateMinimumHP([[1, -3, 3], [0, -2, 0], [-3, -3, -3]]) == 3
```

```typescript
function calculateMinimumHP(dungeon: number[][]): number {
    function survives(start: number): boolean {
        const row = new Array<number>(dungeon[0].length).fill(0); // 0: can't be here alive
        dungeon.forEach((rooms, r) => {
            rooms.forEach((value, c) => {
                const before = r + c === 0 ? start : Math.max(row[c], c ? row[c - 1] : 0);
                row[c] = before > 0 ? Math.max(0, before + value) : 0;
            });
        });
        return row.at(-1)! > 0;
    }

    let left = 1;
    let right = 1 + dungeon.flat().reduce((sum, value) => sum + Math.max(0, -value), 0);
    while (left < right) {
        const middle = Math.floor((left + right) / 2);
        if (survives(middle)) right = middle;
        else left = middle + 1;
    }
    return left;
}
```

```typescript check
assert.equal(calculateMinimumHP([[-2, -3, 3], [-5, -10, 1], [10, 30, -5]]), 7);
assert.equal(calculateMinimumHP([[0]]), 1);
assert.equal(calculateMinimumHP([[5, -20]]), 16);
assert.equal(calculateMinimumHP([[1, -3, 3], [0, -2, 0], [-3, -3, -3]]), 3);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m \cdot n \cdot \log S)$, where $S$ is the sum of everything the rooms can take
- Space complexity: $O(n)$

## Common Pitfalls

### The way with the largest sum

It may lead through a room that kills him, before the good rooms come. The total alone says nothing about the lowest point.

### Letting the need fall below 1

A room full of health doesn't repay a debt from earlier. He has to be alive when he comes in, so the need is never less than 1.

### The edges

In the last row he can only go right, in the last column only down. The extra row and column of infinity take care of that. The single 1 belongs next to the goal, either below it or on its right.
