---
number: 1168
title: Optimize Water Distribution in a Village
difficulty: Hard
pattern: Advanced Graphs
summary: 'Every house needs water. House `i` can dig its own well for `wells[i - 1]`, or be joined to another house by a pipe. `pipes` lists which pipes are possible, as `[house, house, cost]`. Return the smallest total cost.'
example: { input: 'n = 3, wells = [1, 2, 2], pipes = [[1, 2, 1], [2, 3, 1]]', output: '3', why: 'One well at house 1, and two pipes.' }
complexity: 'Aim for `O((n + p) log (n + p))` time for `p` possible pipes.'
hints:
  - 'With pipes only, which well-known problem would this be?'
  - 'A well is a cost for a single house. Can you see it as a connection with something?'
  - 'Add one more node that stands for the water.'
---
## 1. A Node for the Water

### Intuition

If there were only pipes, you'd be looking for the cheapest way to connect all the houses, which is a minimum spanning tree. The wells don't fit, because a well belongs to **one** house.

So give it a second end. Add node 0, which stands for the water in the ground. A well at house `i` is then a pipe from 0 to `i` with the price of the well.

Now read the question again. "Every house gets water" means "every house is connected with node 0, directly or through others". And the cheapest way to connect `n + 1` nodes is a plain spanning tree.

The wells and the pipes are all just edges now. Sort them, and take each one that joins two groups.

This can't get stuck, since every house can have a well of its own.

### Algorithm

1. Make an edge `[0, i, wells[i - 1]]` for each house, and add the pipes.
2. Sort the edges by cost.
3. Go through them with Union-Find. If an edge joins two groups, add its cost.
4. Return the total.

::tabs-start

```python
class Solution:
    def minCostToSupplyWater(self, n: int, wells: List[int], pipes: List[List[int]]) -> int:
        edges = pipes + [[0, house, cost] for house, cost in enumerate(wells, start=1)]
        parent = list(range(n + 1))

        def find(x: int) -> int:
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        total = 0
        for a, b, cost in sorted(edges, key=lambda e: e[2]):
            root_a, root_b = find(a), find(b)
            if root_a != root_b:
                parent[root_b] = root_a
                total += cost
        return total
```

```python check
s = Solution()
assert s.minCostToSupplyWater(3, [1, 2, 2], [[1, 2, 1], [2, 3, 1]]) == 3
assert s.minCostToSupplyWater(2, [1, 1], [[1, 2, 1], [1, 2, 2]]) == 2
assert s.minCostToSupplyWater(1, [7], []) == 7
assert s.minCostToSupplyWater(3, [5, 9, 9], [[1, 2, 1]]) == 15
```

```typescript
function minCostToSupplyWater(n: number, wells: number[], pipes: number[][]): number {
    const edges = [...pipes, ...wells.map((cost, i) => [0, i + 1, cost])];
    const parent = Array.from({ length: n + 1 }, (_, i) => i);

    function find(x: number): number {
        while (parent[x] !== x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    }

    let total = 0;
    for (const [a, b, cost] of edges.sort((x, y) => x[2] - y[2])) {
        const rootA = find(a), rootB = find(b);
        if (rootA === rootB) continue;
        parent[rootB] = rootA;
        total += cost;
    }
    return total;
}
```

```typescript check
assert.equal(minCostToSupplyWater(3, [1, 2, 2], [[1, 2, 1], [2, 3, 1]]), 3);
assert.equal(minCostToSupplyWater(2, [1, 1], [[1, 2, 1], [1, 2, 2]]), 2);
assert.equal(minCostToSupplyWater(1, [7], []), 7);
assert.equal(minCostToSupplyWater(3, [5, 9, 9], [[1, 2, 1]]), 15);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((n + p) \log (n + p))$ for $p$ possible pipes, because of the sorting
- Space complexity: $O(n + p)$

## Common Pitfalls

### The cheapest well first, then pipes

It sounds sensible to dig one well where it's cheapest and then lay pipes from there. But two wells can be better than one well and a long pipe. How many wells you need isn't something you decide. It falls out of the spanning tree.

### Choosing for each house on its own

"Each house takes its cheapest option" can leave two houses joined to each other, and both without water.

### Numbering

The houses start at 1, so 0 is free for the water. The list of parents needs `n + 1` places.
