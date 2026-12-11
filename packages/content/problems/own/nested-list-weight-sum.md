---
number: 339
title: Nested List Weight Sum
difficulty: Medium
pattern: Recursion
premium: true
summary: 'A list holds numbers and other lists, which can hold lists again. Each number counts as many times as the number of lists around it. Return the total.'
example: { input: '[[1, 1], 2, [1, 1]]', output: '10', why: 'The four 1s are two lists deep: 4 × 2. The 2 is one list deep: 2 × 1.' }
complexity: 'Aim for `O(n)` time, where `n` counts all numbers and lists.'
hints:
  - 'What would you do with a list that holds only numbers? What changes when one item is a list itself?'
  - 'An inner list is the same problem again, one level deeper. What does it need to know from you?'
  - 'Write a function that takes a list and its depth, and returns its total.'
---
## 1. Pass the Depth Down

### Intuition

A list inside a list is the same task, one step deeper. That's what recursion is for. The only thing the inner call can't see by itself is how deep it is, so you tell it.

LeetCode gives you objects instead of plain lists. `isInteger()` says which kind an item is, then `getInteger()` or `getList()` gives you what's inside.

### Algorithm

1. Write `total(items, depth)`.
2. For each item: if it's a number, add number × `depth`. If it's a list, add `total(inner, depth + 1)`.
3. Start with the outer list and depth 1.

::tabs-start

```python
class Solution:
    def depthSum(self, nestedList: "list[NestedInteger]") -> int:
        def total(items, depth):
            return sum(
                item.getInteger() * depth
                if item.isInteger()
                else total(item.getList(), depth + 1)
                for item in items
            )

        return total(nestedList, 1)
```

```python check
class NestedInteger:
    def __init__(self, value):
        self.value = value
    def isInteger(self):
        return isinstance(self.value, int)
    def getInteger(self):
        return self.value
    def getList(self):
        return [NestedInteger(v) for v in self.value]

nested = lambda values: NestedInteger(values).getList()
assert Solution().depthSum(nested([[1, 1], 2, [1, 1]])) == 10
assert Solution().depthSum(nested([1, [4, [6]]])) == 27
assert Solution().depthSum(nested([[], 0])) == 0
```

```typescript
function depthSum(nestedList: NestedInteger[]): number {
    const total = (items: NestedInteger[], depth: number): number =>
        items.reduce(
            (sum, item) =>
                sum +
                (item.isInteger()
                    ? item.getInteger()! * depth
                    : total(item.getList(), depth + 1)),
            0,
        );
    return total(nestedList, 1);
}
```

```typescript check
type Values = (number | Values)[];
class NestedInteger {
  value: number | Values;
  constructor(value: number | Values) {
    this.value = value;
  }
  isInteger(): boolean {
    return typeof this.value === 'number';
  }
  getInteger(): number | null {
    return typeof this.value === 'number' ? this.value : null;
  }
  getList(): NestedInteger[] {
    return typeof this.value === 'number' ? [] : this.value.map((v) => new NestedInteger(v));
  }
}
const nested = (values: Values) => new NestedInteger(values).getList();
assert.equal(depthSum(nested([[1, 1], 2, [1, 1]])), 10);
assert.equal(depthSum(nested([1, [4, [6]]])), 27);
assert.equal(depthSum(nested([[], 0])), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$. Every number and every list is looked at once.
- Space complexity: $O(d)$ for the open calls, where $d$ is the deepest level

## 2. Level by Level

### Intuition

All numbers at the same depth have the same weight. So go through the structure one level at a time, as in a level-order walk of a tree. Add up the numbers of a level, multiply once, then open all its lists to get the next level.

This version needs no recursion, which helps if the lists can be thousands deep.

### Algorithm

1. Start with the outer list as the first level, at depth 1.
2. Add the numbers of this level, times the depth.
3. The next level is everything inside the lists of this one. Stop when a level is empty.

::tabs-start

```python
class Solution:
    def depthSum(self, nestedList: "list[NestedInteger]") -> int:
        total, depth, level = 0, 1, nestedList
        while level:
            total += depth * sum(item.getInteger() for item in level if item.isInteger())
            level = [inner for item in level if not item.isInteger() for inner in item.getList()]
            depth += 1
        return total
```

```python check
class NestedInteger:
    def __init__(self, value):
        self.value = value
    def isInteger(self):
        return isinstance(self.value, int)
    def getInteger(self):
        return self.value
    def getList(self):
        return [NestedInteger(v) for v in self.value]

nested = lambda values: NestedInteger(values).getList()
assert Solution().depthSum(nested([[1, 1], 2, [1, 1]])) == 10
assert Solution().depthSum(nested([1, [4, [6]]])) == 27
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(w)$, where $w$ is the number of items in the widest level

## Common Pitfalls

### Weighing from the other end

The second version of this task gives the **outermost** numbers the largest weight. You only know that weight once you know how deep the lists go. With the level version, there is a neat way: keep a running sum of all numbers so far, and add it to the answer after every level. A number from the first level is then added once per level.

### Keeping the total in a shared variable

A total outside the function works, but you must reset it for the next call. Returning the sum is safer, and easier to test.
