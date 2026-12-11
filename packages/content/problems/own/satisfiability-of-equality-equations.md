---
number: 990
title: Satisfiability of Equality Equations
difficulty: Medium
pattern: Graphs
summary: 'Each equation compares two letters, as `"a==b"` or `"a!=b"`. Can you give every letter a number so that all of them are true?'
example: { input: 'equations = ["a==b", "b!=a"]', output: 'false' }
complexity: 'Aim for `O(n)` time for `n` equations, and constant space.'
hints:
  - 'If a equals b and b equals c, what do you know about a and c?'
  - 'Letters that have to be equal form groups.'
  - 'Can you check a "!=" before you know all the groups?'
---
## 1. Join First, Then Check

### Intuition

Equality passes on: if `a == b` and `b == c`, then `a == c`. So the equations with `==` form **groups** of letters that all need the same number.

Once you know the groups, the rest is easy. Give each group its own number. All the `==` are true, and an `a != b` is true exactly if the two letters are in different groups.

A `!=` can only be judged when the groups are complete. A later `==` might still bring the two together. So go through the list twice.

### Algorithm

1. For each equation with `==`, join the groups of its two letters.
2. For each equation with `!=`, find both roots. If they're the same, return false.
3. Otherwise return true.

::tabs-start

```python
class Solution:
    def equationsPossible(self, equations: List[str]) -> bool:
        parent = {letter: letter for e in equations for letter in (e[0], e[3])}

        def find(x: str) -> str:
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        for e in equations:
            if e[1] == "=":
                parent[find(e[0])] = find(e[3])
        return all(e[1] == "=" or find(e[0]) != find(e[3]) for e in equations)
```

```python check
s = Solution()
assert not s.equationsPossible(["a==b", "b!=a"])
assert s.equationsPossible(["b==a", "a==b"])
assert not s.equationsPossible(["a!=c", "a==b", "b==c"])
assert not s.equationsPossible(["a!=a"])
assert s.equationsPossible(["c==c", "b==d", "x!=z"])
```

```typescript
function equationsPossible(equations: string[]): boolean {
    const parent = new Map<string, string>();
    for (const e of equations) parent.set(e[0], e[0]).set(e[3], e[3]);

    function find(x: string): string {
        while (parent.get(x) !== x) {
            parent.set(x, parent.get(parent.get(x)!)!);
            x = parent.get(x)!;
        }
        return x;
    }

    for (const e of equations) {
        if (e[1] === '=') parent.set(find(e[0]), find(e[3]));
    }
    return equations.every((e) => e[1] === '=' || find(e[0]) !== find(e[3]));
}
```

```typescript check
assert.ok(!equationsPossible(['a==b', 'b!=a']));
assert.ok(equationsPossible(['b==a', 'a==b']));
assert.ok(!equationsPossible(['a!=c', 'a==b', 'b==c']));
assert.ok(!equationsPossible(['a!=a']));
assert.ok(equationsPossible(['c==c', 'b==d', 'x!=z']));
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$, because there are at most 26 letters, so each `find` takes a bounded number of steps
- Space complexity: $O(1)$, for 26 letters

## 2. Colour the Groups

### Intuition

Without Union-Find: draw an edge for each `==`, and walk through each part of the graph, giving all its letters the same number. That's the well-known search for connected parts. It's just as fast here, because all the equations are known from the start.

### Algorithm

1. Build the neighbours from the equations with `==`.
2. From each letter without a number, walk through its part and number it.
3. Check each `!=`.

::tabs-start

```python
from collections import defaultdict

class Solution:
    def equationsPossible(self, equations: List[str]) -> bool:
        graph = defaultdict(list)
        for e in equations:
            if e[1] == "=":
                graph[e[0]].append(e[3])
                graph[e[3]].append(e[0])

        group = {}
        for start in graph:
            stack = [start]
            while stack:
                letter = stack.pop()
                if letter not in group:
                    group[letter] = start
                    stack.extend(graph[letter])

        return all(
            e[1] == "=" or group.get(e[0], e[0]) != group.get(e[3], e[3]) for e in equations
        )
```

```python check
s = Solution()
assert not s.equationsPossible(["a==b", "b!=a"])
assert not s.equationsPossible(["a!=c", "a==b", "b==c"])
assert not s.equationsPossible(["a!=a"])
assert s.equationsPossible(["c==c", "b==d", "x!=z"])
```

```typescript
function equationsPossible(equations: string[]): boolean {
    const graph = new Map<string, string[]>();
    for (const [a, sign, , b] of equations) {
        if (sign !== '=') continue;
        graph.set(a, [...(graph.get(a) ?? []), b]);
        graph.set(b, [...(graph.get(b) ?? []), a]);
    }

    const group = new Map<string, string>();
    for (const start of graph.keys()) {
        const stack = [start];
        while (stack.length > 0) {
            const letter = stack.pop()!;
            if (group.has(letter)) continue;
            group.set(letter, start);
            stack.push(...graph.get(letter)!);
        }
    }

    return equations.every(
        ([a, sign, , b]) => sign === '=' || (group.get(a) ?? a) !== (group.get(b) ?? b),
    );
}
```

```typescript check
assert.ok(!equationsPossible(['a==b', 'b!=a']));
assert.ok(!equationsPossible(['a!=c', 'a==b', 'b==c']));
assert.ok(!equationsPossible(['a!=a']));
assert.ok(equationsPossible(['c==c', 'b==d', 'x!=z']));
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for the neighbours

## Common Pitfalls

### One pass in the given order

`["a!=c", "a==b", "b==c"]` looks fine until the last equation. By then, the first one has long been accepted.

### Forgetting `a!=a`

A letter is always in its own group, so this is never possible. If you find the roots, it works without a special case.

### Thinking that "not equal" passes on

From `a != b` and `b != c`, nothing follows for `a` and `c`. They may well be equal. Only `==` builds groups.
