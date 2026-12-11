---
number: 1203
title: Sort Items by Groups Respecting Dependencies
difficulty: Hard
pattern: Graphs
summary: 'There are `n` items, and each belongs to one of `m` groups or to none (`-1`). Some items must come before others. Return an order in which the items of each group stand side by side, or an empty list if there is none.'
example: { input: 'n = 4, m = 2, group = [0, 1, 0, -1], beforeItems = [[], [0], [], [1]]', output: '[0, 2, 1, 3]', why: 'Items 0 and 2 stay together, 1 comes after 0, and 3 comes after 1.' }
complexity: 'Aim for `O(n + m + e)` time, where `e` is the number of rules.'
hints:
  - 'If an item of group A must come before an item of group B, what does that say about the groups?'
  - 'So there are two things to put in order. Which one comes first?'
  - 'Give each item without a group a group of its own, and the special case is gone.'
---
## 1. Sort Twice

### Intuition

The items of a group stand side by side. So the answer is a row of **groups**, and inside each group there's a row of **items**. These are two separate orders.

A rule "item `a` before item `b`" means one of two things:

- Both are in the same group. Then it's about the order **inside** that group.
- They're in different groups. Then the **whole group** of `a` has to come before the whole group of `b`.

Items without a group can stand anywhere. Give each of them a new group of its own, and they follow the same rules as everyone else.

Now you can sort the items as if there were no groups, and sort the groups. Both are plain topological sorts. If one of them has a loop, there's no answer.

At the end, go through the sorted items and drop each into the box of its group. Inside a box, the items keep their order. Then empty the boxes in the order of the groups.

**Why is that right?** Take a rule `a` before `b`. In the same box, `a` was dropped in earlier. In different boxes, the box of `a` is emptied earlier. Either way, the rule holds.

### Algorithm

1. Give each item with group `-1` a new group number.
2. Go through the rules. Each gives an arrow between two items, and one between two groups if the groups differ.
3. Sort the items and the groups topologically. If either fails, return an empty list.
4. Drop the items into boxes in their order, and join the boxes in the order of the groups.

::tabs-start

```python
class Solution:
    def sortItems(self, n: int, m: int, group: List[int], beforeItems: List[List[int]]) -> List[int]:
        group = group[:]
        groups = m
        for item in range(n):
            if group[item] == -1:
                group[item] = groups
                groups += 1

        item_rules, group_rules = [], []
        for item in range(n):
            for before in beforeItems[item]:
                item_rules.append((before, item))
                if group[before] != group[item]:
                    group_rules.append((group[before], group[item]))

        item_order = self.order(n, item_rules)
        group_order = self.order(groups, group_rules)
        if len(item_order) < n or len(group_order) < groups:
            return []

        boxes = [[] for _ in range(groups)]
        for item in item_order:
            boxes[group[item]].append(item)
        return [item for g in group_order for item in boxes[g]]

    def order(self, size: int, rules: List[Tuple[int, int]]) -> List[int]:
        graph = [[] for _ in range(size)]
        waits_for = [0] * size
        for before, after in rules:
            graph[before].append(after)
            waits_for[after] += 1
        done = [i for i in range(size) if waits_for[i] == 0]
        for node in done:  # grows while we go through it
            for other in graph[node]:
                waits_for[other] -= 1
                if waits_for[other] == 0:
                    done.append(other)
        return done
```

```python check
def fits(n, group, before, answer):
    at = {item: i for i, item in enumerate(answer)}
    assert sorted(answer) == list(range(n))
    assert all(at[b] < at[i] for i in range(n) for b in before[i])
    for g in set(group) - {-1}:
        places = [at[i] for i in range(n) if group[i] == g]
        assert max(places) - min(places) == len(places) - 1

group = [-1, -1, 1, 0, 0, 1, 0, -1]
before = [[], [6], [5], [6], [3, 6], [], [], []]
fits(8, group, before, Solution().sortItems(8, 2, group, before))
assert Solution().sortItems(4, 2, [0, 1, 0, -1], [[], [0], [], [1]]) == [0, 2, 1, 3]
assert Solution().sortItems(3, 2, [0, 1, 0], [[], [0], [1]]) == []
```

```typescript
function sortItems(n: number, m: number, group: number[], beforeItems: number[][]): number[] {
    let groups = m;
    const groupOf = group.map((g) => (g === -1 ? groups++ : g));

    const itemRules: number[][] = [];
    const groupRules: number[][] = [];
    beforeItems.forEach((befores, item) => {
        for (const before of befores) {
            itemRules.push([before, item]);
            if (groupOf[before] !== groupOf[item]) groupRules.push([groupOf[before], groupOf[item]]);
        }
    });

    const itemOrder = order(n, itemRules);
    const groupOrder = order(groups, groupRules);
    if (itemOrder.length < n || groupOrder.length < groups) return [];

    const boxes: number[][] = Array.from({ length: groups }, () => []);
    for (const item of itemOrder) boxes[groupOf[item]].push(item);
    return groupOrder.flatMap((g) => boxes[g]);
}

function order(size: number, rules: number[][]): number[] {
    const graph: number[][] = Array.from({ length: size }, () => []);
    const waitsFor: number[] = new Array(size).fill(0);
    for (const [before, after] of rules) {
        graph[before].push(after);
        waitsFor[after]++;
    }
    const done = graph.map((_, i) => i).filter((i) => waitsFor[i] === 0);
    for (const node of done) { // grows while we go through it
        for (const other of graph[node]) {
            if (--waitsFor[other] === 0) done.push(other);
        }
    }
    return done;
}
```

```typescript check
assert.deepEqual(sortItems(4, 2, [0, 1, 0, -1], [[], [0], [], [1]]), [0, 2, 1, 3]);
assert.deepEqual(sortItems(3, 2, [0, 1, 0], [[], [0], [1]]), []);
assert.equal(sortItems(8, 2, [-1, -1, 1, 0, 0, 1, 0, -1], [[], [6], [5], [6], [3, 6], [], [], []]).length, 8);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m + e)$ for $e$ rules
- Space complexity: $O(n + m + e)$

## Common Pitfalls

### Putting all items without a group together

`-1` isn't a group. If you treat it as one, those items have to stand side by side, and you may find no order where there is one.

### An arrow from a group to itself

For a rule inside one group, don't add an arrow between the groups. A group that waits for itself never begins.

### Sorting only the items

A valid order of the items can mix the groups. And a loop between groups doesn't show up among the items: 0 before 1 before 2 is fine, but not if 0 and 2 have to stand together and 1 is in another group.
