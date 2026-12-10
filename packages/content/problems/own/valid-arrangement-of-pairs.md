---
number: 2097
title: Valid Arrangement of Pairs
difficulty: Hard
pattern: Advanced Graphs
summary: 'Put the pairs `[start, end]` in an order in which each one begins with the number the last one ended with. Such an order always exists, and any of them will do.'
example: { input: 'pairs = [[5, 1], [4, 5], [11, 9], [9, 4]]', output: '[[11, 9], [9, 4], [4, 5], [5, 1]]' }
complexity: 'Aim for `O(n)` time for `n` pairs.'
hints:
  - 'It looks like ordering the pairs. What if a pair is a step from one number to another?'
  - 'Then you need a walk that uses every step exactly once.'
  - 'Where does that walk have to start? Compare how many steps lead out of each number and how many lead in.'
---
## 1. Every Pair Is an Edge

### Intuition

Think of the pairs as dominoes that have to be laid in a row. The obvious picture is a graph in which each **pair** is a node, and an arrow says "may come next". Then you'd need a way through all the **nodes**, each exactly once. For that, nobody knows a fast method.

Turn the picture round. The **numbers** are the nodes, and each pair is an arrow from `start` to `end`. Now you need a walk that uses each **arrow** exactly once. That's an Eulerian path, and it's easy.

**Where to start?** In the middle of a walk, you leave each node as often as you arrive. Only at the start there's one more arrow out than in. If no node is like that, the walk ends where it began, and any node with an arrow will do.

**How to walk?** Go on while there are unused arrows. When you're stuck, write the node down and go back one. At the end, turn the list round, and read it off two by two.

### Algorithm

1. For each number, collect where its arrows lead, and count arrows out minus arrows in.
2. Start at the number where that difference is 1, or anywhere if there's none.
3. Walk with a stack. If the number on top has an unused arrow, follow it. Otherwise move it to the route.
4. Turn the route round, and return each pair of neighbours.

::tabs-start

```python
from collections import defaultdict

class Solution:
    def validArrangement(self, pairs: List[List[int]]) -> List[List[int]]:
        goes_to = defaultdict(list)
        extra = defaultdict(int)
        for a, b in pairs:
            goes_to[a].append(b)
            extra[a] += 1
            extra[b] -= 1

        start = next((x for x in extra if extra[x] == 1), pairs[0][0])
        stack, route = [start], []
        while stack:
            if goes_to[stack[-1]]:
                stack.append(goes_to[stack[-1]].pop())
            else:
                route.append(stack.pop())
        route.reverse()
        return [[a, b] for a, b in zip(route, route[1:])]
```

```python check
def fits(pairs):
    answer = Solution().validArrangement(pairs)
    assert sorted(answer) == sorted(pairs)
    assert all(x[1] == y[0] for x, y in zip(answer, answer[1:]))

fits([[5, 1], [4, 5], [11, 9], [9, 4]])
fits([[1, 3], [3, 2], [2, 1]])
fits([[1, 2], [1, 3], [2, 1]])
fits([[7, 8]])
fits([[0, 1], [1, 2], [2, 0], [0, 3], [1, 4], [4, 1]])
```

```typescript
function validArrangement(pairs: number[][]): number[][] {
    const goesTo = new Map<number, number[]>();
    const extra = new Map<number, number>();
    for (const [a, b] of pairs) {
        if (!goesTo.has(a)) goesTo.set(a, []);
        goesTo.get(a)!.push(b);
        extra.set(a, (extra.get(a) ?? 0) + 1);
        extra.set(b, (extra.get(b) ?? 0) - 1);
    }

    let start = pairs[0][0];
    for (const [x, count] of extra) if (count === 1) start = x;

    const stack = [start];
    const route: number[] = [];
    while (stack.length > 0) {
        const next = goesTo.get(stack.at(-1)!)?.pop();
        if (next !== undefined) stack.push(next);
        else route.push(stack.pop()!);
    }
    route.reverse();
    return route.slice(1).map((end, i) => [route[i], end]);
}
```

```typescript check
for (const pairs of [
    [[5, 1], [4, 5], [11, 9], [9, 4]],
    [[1, 3], [3, 2], [2, 1]],
    [[1, 2], [1, 3], [2, 1]],
    [[7, 8]],
    [[0, 1], [1, 2], [2, 0], [0, 3], [1, 4], [4, 1]],
]) {
    const answer = validArrangement(pairs);
    assert.deepEqual(answer.map(String).sort(), pairs.map(String).sort());
    assert.ok(answer.every(([a], i) => i === 0 || answer[i - 1][1] === a));
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ for $n$ pairs, since each one is pushed and popped once
- Space complexity: $O(n)$

## Common Pitfalls

### Following the pairs until stuck, and stopping there

With `[[1, 2], [1, 3], [2, 1]]`, a walk from 1 might go to 3 first. Then two pairs are left over. That's why a node is written down only when nothing leads on from it.

### The wrong start

If some number has one more arrow out than in, the walk **must** start there. From anywhere else, you'd not use all the pairs.

### Recursion

There can be 100,000 pairs, and the walk can be just as long. Recursion goes too deep for that, so use a stack of your own.
