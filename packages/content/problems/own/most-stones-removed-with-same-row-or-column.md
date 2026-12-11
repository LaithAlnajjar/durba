---
number: 947
title: Most Stones Removed with Same Row or Column
difficulty: Medium
pattern: Graphs
summary: 'Stones lie on a grid, at most one per place. You may take a stone away if another stone that is still there has the same row or column. How many can you take at most?'
example: { input: 'stones = [[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 2]]', output: '5' }
complexity: 'Aim for nearly `O(n)` time for `n` stones. Comparing all pairs takes `O(n²)`.'
hints:
  - 'Connect two stones that share a row or a column. What can you say about one connected group?'
  - 'Of a group with k stones you can always take k - 1. In which order?'
  - 'Counting groups is enough. Can the rows and columns do the connecting?'
---
## 1. Count the Groups

### Intuition

Connect two stones if they share a row or a column. Some stones form a group this way, directly or through others.

**You can't empty a group.** The last stone of a group has nobody left beside it.

**You can always get down to one.** Walk through the group from some stone, and take the stones away in the opposite order to the one in which you found them. Each stone was found through an earlier one, and that one is still there. So each step is allowed, until only the first stone is left.

So each group loses everything but one stone, and the answer is `number of stones − number of groups`. The order in which to take them never has to be worked out.

### Algorithm

1. Start a walk at each stone that hasn't been seen, and count the walks.
2. In a walk, go to each stone that shares a row or a column.
3. Return the number of stones minus the number of walks.

::tabs-start

```python
class Solution:
    def removeStones(self, stones: List[List[int]]) -> int:
        seen = set()

        def walk(i: int) -> None:
            seen.add(i)
            for j, (r, c) in enumerate(stones):
                if j not in seen and (r == stones[i][0] or c == stones[i][1]):
                    walk(j)

        groups = 0
        for i in range(len(stones)):
            if i not in seen:
                walk(i)
                groups += 1
        return len(stones) - groups
```

```python check
s = Solution()
assert s.removeStones([[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 2]]) == 5
assert s.removeStones([[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]]) == 3
assert s.removeStones([[0, 0]]) == 0
```

```typescript
function removeStones(stones: number[][]): number {
    const seen = new Set<number>();

    function walk(i: number): void {
        seen.add(i);
        stones.forEach(([r, c], j) => {
            if (!seen.has(j) && (r === stones[i][0] || c === stones[i][1])) walk(j);
        });
    }

    let groups = 0;
    for (let i = 0; i < stones.length; i++) {
        if (seen.has(i)) continue;
        walk(i);
        groups++;
    }
    return stones.length - groups;
}
```

```typescript check
assert.equal(removeStones([[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 2]]), 5);
assert.equal(removeStones([[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]]), 3);
assert.equal(removeStones([[0, 0]]), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n^2)$, since each stone looks at all the others
- Space complexity: $O(n)$

## 2. Let Rows and Columns Meet

### Intuition

Why compare stones with stones? What they share is a row or a column. So make the **rows and columns** the members of the groups. A stone at `(r, c)` says: row `r` and column `c` belong together. That's one union per stone.

At the end, count the groups among the rows and columns that were used. Each has at least one stone, and each stone belongs to exactly one of them.

Row 2 and column 2 are different things, so they need different names. Here, the column is written as `~c`, which is `-c - 1`: 0 becomes -1, 1 becomes -2. So a column is always negative and never gets mixed up with a row.

### Algorithm

1. For each stone, join its row with its column.
2. Count a new group when a row or column is seen for the first time, and subtract one when a union joins two.
3. Return the number of stones minus the number of groups.

::tabs-start

```python
class Solution:
    def removeStones(self, stones: List[List[int]]) -> int:
        parent = {}

        def find(x: int) -> int:
            parent.setdefault(x, x)
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        for r, c in stones:
            parent[find(r)] = find(~c)
        groups = sum(parent[x] == x for x in parent)
        return len(stones) - groups
```

```python check
s = Solution()
assert s.removeStones([[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 2]]) == 5
assert s.removeStones([[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]]) == 3
assert s.removeStones([[0, 0]]) == 0
assert s.removeStones([[0, 1], [1, 0]]) == 0
```

```typescript
function removeStones(stones: number[][]): number {
    const parent = new Map<number, number>();

    function find(x: number): number {
        if (!parent.has(x)) parent.set(x, x);
        while (parent.get(x) !== x) {
            parent.set(x, parent.get(parent.get(x)!)!);
            x = parent.get(x)!;
        }
        return x;
    }

    for (const [r, c] of stones) parent.set(find(r), find(~c));
    const groups = [...parent].filter(([x, above]) => x === above).length;
    return stones.length - groups;
}
```

```typescript check
assert.equal(removeStones([[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 2]]), 5);
assert.equal(removeStones([[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]]), 3);
assert.equal(removeStones([[0, 0]]), 0);
assert.equal(removeStones([[0, 1], [1, 0]]), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$ at most, and nearly $O(n)$ in practice
- Space complexity: $O(n)$, for at most `2n` rows and columns

## Common Pitfalls

### Playing the removal

Trying out which stone to take first leads to a search over all orders. Two sentences about groups replace all of it.

### Rows and columns with the same number

If you use `r` and `c` as they are, the stones `(0, 1)` and `(1, 0)` end up in one group, though they share nothing.
