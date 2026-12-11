---
number: 716
title: Max Stack
difficulty: Hard
pattern: Stack
premium: true
summary: 'Build a stack that also knows its largest item. Next to `push`, `pop` and `top`, it has `peekMax`, which returns the largest item, and `popMax`, which removes it. If the largest item is there more than once, `popMax` takes the one nearest the top.'
example: { input: 'push(5), push(1), push(5), top(), popMax(), top(), peekMax(), pop(), top()', output: '5, 5, 1, 5, 1, 5', why: '`popMax` takes the upper 5, so 1 is on top and the lower 5 is now the largest.' }
complexity: 'Aim for `O(log n)` time per call. `O(n)` for `popMax` alone is a good first answer.'
hints:
  - 'Min Stack stores the best value so far next to every item. Which of the five calls does that already solve?'
  - 'The hard one is `popMax`, because it takes something out of the middle. What if you leave the item there and only note that it is gone?'
  - 'Give every item a number when it arrives. A stack and a heap can then talk about the same item.'
---
## 1. Min Stack, Turned Around

### Intuition

Store next to every item the largest value from the bottom up to it. The largest item of the whole stack is then written on the top entry, so `peekMax` costs nothing extra. That's the trick from Min Stack.

`popMax` has to reach into the stack. Take items off until the largest one is on top, remove it, and put the others back. Putting them back through `push` also corrects the stored maximums, which may have been the item you just removed.

### Algorithm

1. Keep a stack of pairs: the item, and the largest item up to here.
2. `push` stores the item with the larger of itself and the maximum below it.
3. `popMax` reads the maximum, then pops items into a second list until it meets that value. It drops it and pushes the others back in reverse order.

::tabs-start

```python
class MaxStack:
    def __init__(self):
        self.items = []  # (value, largest up to here)

    def push(self, x: int) -> None:
        self.items.append((x, max(x, self.items[-1][1]) if self.items else x))

    def pop(self) -> int:
        return self.items.pop()[0]

    def top(self) -> int:
        return self.items[-1][0]

    def peekMax(self) -> int:
        return self.items[-1][1]

    def popMax(self) -> int:
        largest = self.peekMax()
        above = []
        while self.top() != largest:
            above.append(self.pop())
        self.pop()
        for x in reversed(above):
            self.push(x)
        return largest
```

```python check
s = MaxStack()
for x in (5, 1, 5):
    s.push(x)
assert [s.top(), s.popMax(), s.top(), s.peekMax(), s.pop(), s.top()] == [5, 5, 1, 5, 1, 5]
s.push(2); s.push(1)
assert s.popMax() == 5 and s.peekMax() == 2 and s.pop() == 1 and s.pop() == 2
```

```typescript
class MaxStack {
    private items: [value: number, largest: number][] = [];

    push(x: number): void {
        const below = this.items.at(-1)?.[1] ?? -Infinity;
        this.items.push([x, Math.max(x, below)]);
    }

    pop(): number {
        return this.items.pop()![0];
    }

    top(): number {
        return this.items.at(-1)![0];
    }

    peekMax(): number {
        return this.items.at(-1)![1];
    }

    popMax(): number {
        const largest = this.peekMax();
        const above: number[] = [];
        while (this.top() !== largest) above.push(this.pop());
        this.pop();
        for (const x of above.reverse()) this.push(x);
        return largest;
    }
}
```

```typescript check
const s = new MaxStack();
for (const x of [5, 1, 5]) s.push(x);
assert.deepEqual([s.top(), s.popMax(), s.top(), s.peekMax(), s.pop(), s.top()], [5, 5, 1, 5, 1, 5]);
s.push(2);
s.push(1);
assert.deepEqual([s.popMax(), s.peekMax(), s.pop(), s.pop()], [5, 2, 1, 2]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ for `popMax`, $O(1)$ for the others
- Space complexity: $O(n)$

## 2. A Stack and a Heap That Share Items

### Intuition

Two orders matter here. The stack knows which item is newest, and a heap knows which is largest. Keep every item in both.

The trouble is removing. `pop` takes an item off the stack, but it's still somewhere in the heap. `popMax` leaves one behind in the stack. Don't search for it. Use **lazy deletion**: give each item a number when it arrives, and write down the numbers of removed items. Before you look at the top of either structure, throw away the dead items lying there.

Each item is thrown away once from each side, so the clean-up never costs more than the pushes did.

### Algorithm

1. `push` gives the item the next number, and puts it on the stack and in a heap with the largest value first. For equal values, the newer one comes first.
2. `pop` and `popMax` take the top of their own structure, and add its number to the set of removed items.
3. Before every look at a top, remove items whose number is in that set.

::tabs-start

```python
import heapq

class MaxStack:
    def __init__(self):
        self.stack = []  # (number, value)
        self.heap = []   # (-value, -number), so the largest and newest comes first
        self.removed = set()
        self.next = 0

    def push(self, x: int) -> None:
        self.stack.append((self.next, x))
        heapq.heappush(self.heap, (-x, -self.next))
        self.next += 1

    def top(self) -> int:
        while self.stack[-1][0] in self.removed:
            self.stack.pop()
        return self.stack[-1][1]

    def pop(self) -> int:
        self.top()
        number, x = self.stack.pop()
        self.removed.add(number)
        return x

    def peekMax(self) -> int:
        while -self.heap[0][1] in self.removed:
            heapq.heappop(self.heap)
        return -self.heap[0][0]

    def popMax(self) -> int:
        self.peekMax()
        x, number = heapq.heappop(self.heap)
        self.removed.add(-number)
        return -x
```

```python check
s = MaxStack()
for x in (5, 1, 5):
    s.push(x)
assert [s.top(), s.popMax(), s.top(), s.peekMax(), s.pop(), s.top()] == [5, 5, 1, 5, 1, 5]
s.push(2); s.push(1)
assert s.popMax() == 5 and s.peekMax() == 2 and s.pop() == 1 and s.pop() == 2
```

```typescript
class MaxStack {
    private stack: [value: number, id: number][] = [];
    private heap = new Heap<[value: number, id: number]>(
        ([a, i], [b, j]) => a > b || (a === b && i > j),
    );
    private removed = new Set<number>();
    private next = 0;

    push(x: number): void {
        this.stack.push([x, this.next]);
        this.heap.push([x, this.next]);
        this.next++;
    }

    top(): number {
        while (this.removed.has(this.stack.at(-1)![1])) this.stack.pop();
        return this.stack.at(-1)![0];
    }

    pop(): number {
        this.top();
        const [x, id] = this.stack.pop()!;
        this.removed.add(id);
        return x;
    }

    peekMax(): number {
        while (this.removed.has(this.heap.peek()![1])) this.heap.pop();
        return this.heap.peek()![0];
    }

    popMax(): number {
        this.peekMax();
        const [x, id] = this.heap.pop()!;
        this.removed.add(id);
        return x;
    }
}
```

```typescript check
const s = new MaxStack();
for (const x of [5, 1, 5]) s.push(x);
assert.deepEqual([s.top(), s.popMax(), s.top(), s.peekMax(), s.pop(), s.top()], [5, 5, 1, 5, 1, 5]);
s.push(2);
s.push(1);
assert.deepEqual([s.popMax(), s.peekMax(), s.pop(), s.pop()], [5, 2, 1, 2]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\log n)$ per call on average. `top` is $O(1)$ on average.
- Space complexity: $O(n)$, dead items included

## Common Pitfalls

### Taking the wrong one of two equal items

With `5, 1, 5`, `popMax` must take the upper 5. In the heap, equal values need a second rule: the newer one first.

### Forgetting to clean up before a pop

`pop` has to skip dead items too, not only `top`. Otherwise it returns an item that `popMax` already took.
