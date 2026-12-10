---
number: 364
title: Nested List Weight Sum II
difficulty: Medium
pattern: Trees
summary: 'A list holds numbers and further lists, nested to any depth. A number at the deepest level counts once, one level up twice, and so on. Return the sum of all numbers times their weight.'
example: { input: 'nestedList = [[1, 1], 2, [1, 1]]', output: '8', why: 'The four ones lie at the bottom and count once, the 2 counts twice.' }
complexity: 'Aim for `O(n)` time. Can you do it in a single pass?'
hints:
  - 'A nested list is a tree: lists are inner nodes, numbers are leaves.'
  - 'The weight depends on the greatest depth, which you don’t know yet. You could find it first.'
  - 'For a single pass, go level by level and keep a running sum of everything seen so far. How often does each number get added?'
---
## 1. Two Passes

### Intuition

Seen as a tree, a number at depth `d` (with the outer list at depth 1) has the weight `deepest - d + 1`. The deepest level is known only after you've seen everything. So walk once to find it, and a second time to add up.

### Algorithm

1. Find the greatest depth at which a number or an empty list stands.
2. Walk again with the depth, and add `value * (deepest - depth + 1)`.

::tabs-start

```python
class Solution:
    def depthSumInverse(self, nestedList: list["NestedInteger"]) -> int:
        def depth_of(items: list["NestedInteger"]) -> int:
            return 1 + max((depth_of(item.getList()) for item in items if not item.isInteger()), default=0)

        deepest = depth_of(nestedList)

        def add_up(items: list["NestedInteger"], depth: int) -> int:
            total = 0
            for item in items:
                if item.isInteger():
                    total += item.getInteger() * (deepest - depth + 1)
                else:
                    total += add_up(item.getList(), depth + 1)
            return total

        return add_up(nestedList, 1)
```

```python check
class NestedInteger:
    def __init__(self, value): self.value = value
    def isInteger(self): return isinstance(self.value, int)
    def getInteger(self): return self.value if self.isInteger() else None
    def getList(self): return [] if self.isInteger() else [NestedInteger(v) for v in self.value]
solve = lambda items: Solution().depthSumInverse([NestedInteger(v) for v in items])
assert solve([[1, 1], 2, [1, 1]]) == 8
assert solve([1, [4, [6]]]) == 17
assert solve([5]) == 5
```

```typescript
function depthSumInverse(nestedList: NestedInteger[]): number {
    const depthOf = (items: NestedInteger[]): number =>
        1 + Math.max(0, ...items.filter((i) => !i.isInteger()).map((i) => depthOf(i.getList())));
    const deepest = depthOf(nestedList);

    function addUp(items: NestedInteger[], depth: number): number {
        let total = 0;
        for (const item of items) {
            if (item.isInteger()) total += item.getInteger()! * (deepest - depth + 1);
            else total += addUp(item.getList(), depth + 1);
        }
        return total;
    }

    return addUp(nestedList, 1);
}
```

```typescript check
type Nested = number | Nested[];
class NestedInteger {
    private value: Nested;
    constructor(value: Nested) { this.value = value; }
    isInteger(): boolean { return typeof this.value === 'number'; }
    getInteger(): number | null { return typeof this.value === 'number' ? this.value : null; }
    getList(): NestedInteger[] {
        return typeof this.value === 'number' ? [] : this.value.map((v) => new NestedInteger(v));
    }
}
const nested = (value: Nested) => new NestedInteger(value);
assert.equal(depthSumInverse([[1, 1], 2, [1, 1]].map(nested)), 8);
assert.equal(depthSumInverse([1, [4, [6]]].map(nested)), 17);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(d)$ for the open calls, with $d$ the greatest depth

## 2. Level by Level, Adding Again

### Intuition

Interviewers often ask for a single pass. The idea is to let the weight come about by itself.

Go through the list level by level. Keep `so_far`, the sum of all numbers seen up to this level. After **each** level, add `so_far` to the answer. A number on the first level is then added once for every level there is, and one at the bottom only once. That's exactly the weight.

### Algorithm

1. Start with the outer list as the first level.
2. Add the numbers of this level to `so_far`, and collect the content of its lists as the next level.
3. Add `so_far` to the answer.
4. Repeat until a level is empty.

::tabs-start

```python
class Solution:
    def depthSumInverse(self, nestedList: list["NestedInteger"]) -> int:
        answer = so_far = 0
        level = nestedList
        while level:
            below = []
            for item in level:
                if item.isInteger():
                    so_far += item.getInteger()
                else:
                    below += item.getList()
            answer += so_far
            level = below
        return answer
```

```python check
class NestedInteger:
    def __init__(self, value): self.value = value
    def isInteger(self): return isinstance(self.value, int)
    def getInteger(self): return self.value if self.isInteger() else None
    def getList(self): return [] if self.isInteger() else [NestedInteger(v) for v in self.value]
solve = lambda items: Solution().depthSumInverse([NestedInteger(v) for v in items])
assert solve([[1, 1], 2, [1, 1]]) == 8
assert solve([1, [4, [6]]]) == 17
```

```typescript
function depthSumInverse(nestedList: NestedInteger[]): number {
    let answer = 0;
    let soFar = 0;
    let level = nestedList;
    while (level.length > 0) {
        const below: NestedInteger[] = [];
        for (const item of level) {
            if (item.isInteger()) soFar += item.getInteger()!;
            else below.push(...item.getList());
        }
        answer += soFar;
        level = below;
    }
    return answer;
}
```

```typescript check
type Nested = number | Nested[];
class NestedInteger {
    private value: Nested;
    constructor(value: Nested) { this.value = value; }
    isInteger(): boolean { return typeof this.value === 'number'; }
    getInteger(): number | null { return typeof this.value === 'number' ? this.value : null; }
    getList(): NestedInteger[] {
        return typeof this.value === 'number' ? [] : this.value.map((v) => new NestedInteger(v));
    }
}
const nested = (value: Nested) => new NestedInteger(value);
assert.equal(depthSumInverse([[1, 1], 2, [1, 1]].map(nested)), 8);
assert.equal(depthSumInverse([1, [4, [6]]].map(nested)), 17);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(w)$, with $w$ the size of the widest level

## Common Pitfalls

### Mixing up the two versions

In "Nested List Weight Sum", without the II, the weight is simply the depth: deeper numbers count **more**. There a single walk with the depth is enough. Ask which one is meant.

### Working out the weight too early

While walking down you know how deep you are, but not how much deeper the list goes elsewhere. Any weight you multiply by at that moment is a guess.
