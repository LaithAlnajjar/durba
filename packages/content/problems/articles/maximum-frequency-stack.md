## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Stacks** - The core data structure used to maintain elements by frequency level
- **Hash Maps** - Used for tracking element frequencies and grouping elements by frequency
- **Heaps/Priority Queues** - One solution approach uses heaps to efficiently retrieve the most frequent element
- **Data Structure Design** - Understanding how to combine multiple data structures to achieve efficient operations

## 1. Brute Force

### Intuition

The most straightforward approach is to maintain a regular stack along with a frequency count for each element. When we need to pop, we find the maximum frequency among all elements, then scan backwards through the stack to find the most recent element with that frequency. While simple to understand, this requires scanning the entire stack on every pop operation.

### Algorithm

1. Initialize a hash map `cnt` to track the frequency of each element and a list `stack` to store pushed elements.
2. For `push(val)`: append the value to the stack and increment its count in the hash map.
3. For `pop()`: find the maximum frequency across all elements, then iterate from the end of the stack to find the first element with that frequency. Remove it from the stack, decrement its count, and return it.

::tabs-start

```python
class FreqStack:

    def __init__(self):
        self.cnt = defaultdict(int)
        self.stack = []

    def push(self, val: int) -> None:
        self.stack.append(val)
        self.cnt[val] += 1

    def pop(self) -> int:
        maxCnt = max(self.cnt.values())
        i = len(self.stack) - 1
        while self.cnt[self.stack[i]] != maxCnt:
            i -= 1
        self.cnt[self.stack[i]] -= 1
        return self.stack.pop(i)
```

```java
public class FreqStack {
    private Map<Integer, Integer> cnt;
    private List<Integer> stack;

    public FreqStack() {
        cnt = new HashMap<>();
        stack = new ArrayList<>();
    }

    public void push(int val) {
        stack.add(val);
        cnt.put(val, cnt.getOrDefault(val, 0) + 1);
    }

    public int pop() {
        int maxCnt = Collections.max(cnt.values());
        int i = stack.size() - 1;
        while (cnt.get(stack.get(i)) != maxCnt) {
            i--;
        }
        int val = stack.remove(i);
        cnt.put(val, cnt.get(val) - 1);
        return val;
    }
}
```

```typescript
class FreqStack {
  private cnt: Map<number, number>;
  private stack: number[];

  constructor() {
    this.cnt = new Map();
    this.stack = [];
  }

  /**
   * @param {number} val
   * @return {void}
   */
  push(val: number): void {
    this.stack.push(val);
    this.cnt.set(val, (this.cnt.get(val) || 0) + 1);
  }

  /**
   * @return {number}
   */
  pop(): number {
    const maxCnt = Math.max(...this.cnt.values());
    let i = this.stack.length - 1;
    while (this.cnt.get(this.stack[i]) !== maxCnt) {
      i--;
    }
    const val = this.stack.splice(i, 1)[0];
    this.cnt.set(val, this.cnt.get(val)! - 1);
    return val;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for each $push()$ function call.
  - $O(n)$ time for each $pop()$ function call.
- Space complexity: $O(n)$

> Where $n$ is the number of elements in the stack.

## 2. Heap

### Intuition

We can use a max-heap to efficiently retrieve the element that should be popped next. Each heap entry stores three pieces of information: the element's frequency, its insertion order (index), and the value itself. By prioritizing higher frequencies and then more recent insertions, the heap always gives us the correct element to pop in logarithmic time.

### Algorithm

1. Initialize a max-heap, a frequency hash map `cnt`, and an `index` counter starting at `0`.
2. For `push(val)`: increment the value's frequency, then push a tuple of `(frequency, index, val)` onto the heap. Increment the index counter.
3. For `pop()`: pop the top element from the heap (which has the highest frequency and most recent index among ties), decrement that value's frequency, and return the value.

::tabs-start

```python
class FreqStack:

    def __init__(self):
        self.heap = []
        self.cnt = defaultdict(int)
        self.index = 0

    def push(self, val: int) -> None:
        self.cnt[val] += 1
        heapq.heappush(self.heap, (-self.cnt[val], -self.index, val))
        self.index += 1

    def pop(self) -> int:
        _, _, val = heapq.heappop(self.heap)
        self.cnt[val] -= 1
        return val
```

```java
public class FreqStack {
    private PriorityQueue<int[]> heap;
    private Map<Integer, Integer> cnt;
    private int index;

    public FreqStack() {
        heap = new PriorityQueue<>((a, b) ->
            a[0] != b[0] ? Integer.compare(b[0], a[0]) : Integer.compare(b[1], a[1])
        );
        cnt = new HashMap<>();
        index = 0;
    }

    public void push(int val) {
        cnt.put(val, cnt.getOrDefault(val, 0) + 1);
        heap.offer(new int[]{cnt.get(val), index++, val});
    }

    public int pop() {
        int[] top = heap.poll();
        int val = top[2];
        cnt.put(val, cnt.get(val) - 1);
        return val;
    }
}
```

```typescript
class FreqStack {
  private heap: any;
  private cnt: Map<number, number>;
  private index: number;

  constructor() {
    this.heap = new MaxPriorityQueue((element: number[]) => element[0] * 100000 + element[1]);
    this.cnt = new Map();
    this.index = 0;
  }

  /**
   * @param {number} val
   * @return {void}
   */
  push(val: number): void {
    this.cnt.set(val, (this.cnt.get(val) || 0) + 1);
    this.heap.enqueue([this.cnt.get(val), this.index++, val]);
  }

  /**
   * @return {number}
   */
  pop(): number {
    const [, , val]: number[] = this.heap.dequeue();
    this.cnt.set(val, this.cnt.get(val)! - 1);
    return val;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(\log n)$ time for each $push()$ function call.
  - $O(\log n)$ time for each $pop()$ function call.
- Space complexity: $O(n)$

> Where $n$ is the number of elements in the stack.

## 3. Stack Of Stacks (Hash Map)

### Intuition

The key insight is that we can group elements by their frequency level. When an element is pushed for the first time, it goes into stack `1`. When pushed again, it also goes into stack `2` (while remaining in stack `1`). This way, the stack at the highest frequency level always contains the elements we should consider popping first, and the top of that stack is the most recently pushed among them.

### Algorithm

1. Initialize a frequency hash map `cnt`, a hash map `stacks` where each key is a frequency and each value is a stack, and a variable `maxCnt` to track the current maximum frequency.
2. For `push(val)`: increment the value's count. If this count exceeds `maxCnt`, update `maxCnt` and create a new stack for that frequency. Push the value onto the stack at its new frequency level.
3. For `pop()`: pop from the stack at `maxCnt`, decrement that value's frequency. If the stack at `maxCnt` becomes empty, decrement `maxCnt`. Return the popped value.

::tabs-start

```python
class FreqStack:

    def __init__(self):
        self.cnt = {}
        self.maxCnt = 0
        self.stacks = {}

    def push(self, val: int) -> None:
        valCnt = 1 + self.cnt.get(val, 0)
        self.cnt[val] = valCnt
        if valCnt > self.maxCnt:
            self.maxCnt = valCnt
            self.stacks[valCnt] = []
        self.stacks[valCnt].append(val)

    def pop(self) -> int:
        res = self.stacks[self.maxCnt].pop()
        self.cnt[res] -= 1
        if not self.stacks[self.maxCnt]:
            self.maxCnt -= 1
        return res
```

```java
class FreqStack {
    private Map<Integer, Integer> cnt;
    private Map<Integer, Stack<Integer>> stacks;
    private int maxCnt;

    public FreqStack() {
        cnt = new HashMap<>();
        stacks = new HashMap<>();
        maxCnt = 0;
    }

    public void push(int val) {
        int valCnt = cnt.getOrDefault(val, 0) + 1;
        cnt.put(val, valCnt);
        if (valCnt > maxCnt) {
            maxCnt = valCnt;
            stacks.putIfAbsent(valCnt, new Stack<>());
        }
        stacks.get(valCnt).push(val);
    }

    public int pop() {
        int res = stacks.get(maxCnt).pop();
        cnt.put(res, cnt.get(res) - 1);
        if (stacks.get(maxCnt).isEmpty()) {
            maxCnt--;
        }
        return res;
    }
}
```

```typescript
class FreqStack {
  private cnt: Map<number, number>;
  private stacks: Map<number, number[]>;
  private maxCnt: number;

  constructor() {
    this.cnt = new Map();
    this.stacks = new Map();
    this.maxCnt = 0;
  }

  /**
   * @param {number} val
   * @return {void}
   */
  push(val: number): void {
    const valCnt = (this.cnt.get(val) || 0) + 1;
    this.cnt.set(val, valCnt);
    if (valCnt > this.maxCnt) {
      this.maxCnt = valCnt;
      if (!this.stacks.has(valCnt)) {
        this.stacks.set(valCnt, []);
      }
    }
    this.stacks.get(valCnt)!.push(val);
  }

  /**
   * @return {number}
   */
  pop(): number {
    const res = this.stacks.get(this.maxCnt)!.pop()!;
    this.cnt.set(res, this.cnt.get(res)! - 1);
    if (this.stacks.get(this.maxCnt)!.length === 0) {
      this.maxCnt--;
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for each $push()$ function call.
  - $O(1)$ time for each $pop()$ function call.
- Space complexity: $O(n)$

> Where $n$ is the number of elements in the stack.

## 4. Stack Of Stacks (Dynamic Array)

### Intuition

Instead of using a hash map for frequency-indexed stacks, we can use a dynamic array (list). The index in the array represents the frequency level. When an element reaches a new frequency, we extend the array if needed. The last non-empty stack in the array always corresponds to the maximum frequency, eliminating the need to track `maxCnt` separately.

### Algorithm

1. Initialize a frequency hash map `cnt` and a list `stacks` with an empty placeholder at index `0` (since frequencies start at `1`).
2. For `push(val)`: increment the value's count. If this count equals the current length of `stacks`, append a new empty stack. Push the value onto the stack at index equal to its frequency.
3. For `pop()`: pop from the last stack in the list, decrement that value's frequency. If the last stack becomes empty, remove it from the list. Return the popped value.

::tabs-start

```python
class FreqStack:

    def __init__(self):
        self.cnt = {}
        self.stacks = [[]]

    def push(self, val: int) -> None:
        valCnt = 1 + self.cnt.get(val, 0)
        self.cnt[val] = valCnt
        if valCnt == len(self.stacks):
            self.stacks.append([])
        self.stacks[valCnt].append(val)

    def pop(self) -> int:
        res = self.stacks[-1].pop()
        self.cnt[res] -= 1
        if not self.stacks[-1]:
            self.stacks.pop()
        return res
```

```java
public class FreqStack {
    private Map<Integer, Integer> cnt;
    private List<Stack<Integer>> stacks;

    public FreqStack() {
        cnt = new HashMap<>();
        stacks = new ArrayList<>();
        stacks.add(new Stack<>());
    }

    public void push(int val) {
        int valCnt = cnt.getOrDefault(val, 0) + 1;
        cnt.put(val, valCnt);
        if (valCnt == stacks.size()) {
            stacks.add(new Stack<>());
        }
        stacks.get(valCnt).push(val);
    }

    public int pop() {
        Stack<Integer> topStack = stacks.get(stacks.size() - 1);
        int res = topStack.pop();
        cnt.put(res, cnt.get(res) - 1);
        if (topStack.isEmpty()) {
            stacks.remove(stacks.size() - 1);
        }
        return res;
    }
}
```

```typescript
class FreqStack {
  private cnt: Map<number, number>;
  private stacks: number[][];

  constructor() {
    this.cnt = new Map();
    this.stacks = [[]];
  }

  /**
   * @param {number} val
   * @return {void}
   */
  push(val: number): void {
    const valCnt = (this.cnt.get(val) || 0) + 1;
    this.cnt.set(val, valCnt);
    if (valCnt === this.stacks.length) {
      this.stacks.push([]);
    }
    this.stacks[valCnt].push(val);
  }

  /**
   * @return {number}
   */
  pop(): number {
    const topStack = this.stacks[this.stacks.length - 1];
    const res = topStack.pop()!;
    this.cnt.set(res, this.cnt.get(res)! - 1);
    if (topStack.length === 0) {
      this.stacks.pop();
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for each $push()$ function call.
  - $O(1)$ time for each $pop()$ function call.
- Space complexity: $O(n)$

> Where $n$ is the number of elements in the stack.

## Common Pitfalls

### Breaking Ties Incorrectly

When multiple elements share the highest frequency, the most recently pushed one must be popped first. A common mistake is to pop an arbitrary element with the maximum frequency, or to pop the first occurrence instead of the last. The heap solution handles this by storing insertion order as a secondary sort key; the stack-of-stacks solution naturally maintains recency by using stack ordering within each frequency level.

### Not Decrementing Frequency After Pop

After popping an element, its frequency count must be decremented. Forgetting this step causes the data structure to believe the element still occurs at its previous frequency, leading to incorrect behavior on subsequent operations. Both the frequency map and any frequency-indexed structures must be updated consistently.

### Mismanaging the Maximum Frequency Tracker

The stack-of-stacks approach tracks `maxCnt` to know which stack to pop from. A subtle bug occurs when the stack at `maxCnt` becomes empty after a pop but `maxCnt` is not decremented. The next pop would then try to access an empty stack. Always check if the current frequency stack is empty after popping and reduce `maxCnt` accordingly.

### Using a Single Stack and Scanning

While conceptually simple, maintaining a single stack and scanning backwards to find the most frequent recent element leads to `O(n)` pop operations. This approach times out on large inputs. The key insight is that elements can exist at multiple frequency levels simultaneously (when pushed multiple times), which the stack-of-stacks approach leverages for `O(1)` operations.

### Heap Stale Entries

In the heap-based solution, old entries remain in the heap even after frequencies change through pops. While this doesn't affect correctness (since we decrement the frequency counter separately), it can cause memory bloat. Some implementations add lazy deletion, but the simpler approach is to accept that the heap may contain stale entries whose values no longer reflect current frequencies, relying on the frequency map as the source of truth.
