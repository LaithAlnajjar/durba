## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Stacks** - Understanding LIFO (Last-In-First-Out) operations including push, pop, and peek
- **Queues** - Understanding FIFO (First-In-First-Out) behavior and why it differs from stacks
- **Amortized Analysis** - Recognizing when operations have different worst-case vs average-case time complexities

## 1. Using Two Stacks (Brute Force)

### Intuition

A stack is LIFO (last in, first out) while a queue is FIFO (first in, first out).
To simulate a queue, we need to reverse the order of elements.
By transferring all elements except the bottom one to a second stack, popping the bottom, and transferring back, we can access the first element.
This approach is simple but inefficient since every pop/peek requires moving all elements twice.

### Algorithm

1. For `push`: Simply push the element onto `stack1`.
2. For `pop`: Move all elements except the last from `stack1` to `stack2`, pop the remaining element from `stack1`, then move all elements back from `stack2` to `stack1`.
3. For `peek`: Same as `pop`, but instead of popping, just read the top element of `stack1` after moving elements.
4. For `empty`: Return `true` if `stack1` is empty.

::tabs-start

```python
class MyQueue:

    def __init__(self):
        self.stack1 = []
        self.stack2 = []

    def push(self, x: int) -> None:
        self.stack1.append(x)

    def pop(self) -> int:
        while len(self.stack1) > 1:
            self.stack2.append(self.stack1.pop())
        res = self.stack1.pop()
        while self.stack2:
            self.stack1.append(self.stack2.pop())
        return res

    def peek(self) -> int:
        while len(self.stack1) > 1:
            self.stack2.append(self.stack1.pop())
        res = self.stack1[-1]
        while self.stack2:
            self.stack1.append(self.stack2.pop())
        return res

    def empty(self) -> bool:
        return not self.stack1
```

```java
public class MyQueue {
    private Stack<Integer> stack1;
    private Stack<Integer> stack2;

    public MyQueue() {
        stack1 = new Stack<>();
        stack2 = new Stack<>();
    }

    public void push(int x) {
        stack1.push(x);
    }

    public int pop() {
        while (stack1.size() > 1) {
            stack2.push(stack1.pop());
        }
        int res = stack1.pop();
        while (!stack2.isEmpty()) {
            stack1.push(stack2.pop());
        }
        return res;
    }

    public int peek() {
        while (stack1.size() > 1) {
            stack2.push(stack1.pop());
        }
        int res = stack1.peek();
        while (!stack2.isEmpty()) {
            stack1.push(stack2.pop());
        }
        return res;
    }

    public boolean empty() {
        return stack1.isEmpty();
    }
}
```

```typescript
class MyQueue {
  private stack1: number[];
  private stack2: number[];

  constructor() {
    this.stack1 = [];
    this.stack2 = [];
  }

  /**
   * @param {number} x
   * @return {void}
   */
  push(x: number): void {
    this.stack1.push(x);
  }

  /**
   * @return {number}
   */
  pop(): number {
    while (this.stack1.length > 1) {
      this.stack2.push(this.stack1.pop()!);
    }
    const res = this.stack1.pop()!;
    while (this.stack2.length) {
      this.stack1.push(this.stack2.pop()!);
    }
    return res;
  }

  /**
   * @return {number}
   */
  peek(): number {
    while (this.stack1.length > 1) {
      this.stack2.push(this.stack1.pop()!);
    }
    const res = this.stack1[this.stack1.length - 1];
    while (this.stack2.length) {
      this.stack1.push(this.stack2.pop()!);
    }
    return res;
  }

  /**
   * @return {boolean}
   */
  empty(): boolean {
    return this.stack1.length === 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for each $push()$ and $empty()$ function calls.
  - $O(n)$ time for each $pop()$ and $peek()$ function calls.
- Space complexity: $O(n)$

## 2. Using Two Stacks (Amortized Complexity)

### Intuition

Instead of moving elements back after each pop, we can keep them in the second stack.
`stack1` handles incoming elements (push), while `stack2` holds elements in reversed order for popping.
When `stack2` is empty and we need to pop, we transfer all elements from `stack1` to `stack2` at once.
Each element is moved at most twice (once to `stack2`, once when popped), giving amortized O(1) per operation.

### Algorithm

1. For `push`: Push the element onto `s1`.
2. For `pop`: If `s2` is empty, transfer all elements from `s1` to `s2`. Then pop from `s2`.
3. For `peek`: If `s2` is empty, transfer all elements from `s1` to `s2`. Then return the top of `s2`.
4. For `empty`: Return `true` if both `s1` and `s2` are empty.

::tabs-start

```python
class MyQueue:

    def __init__(self):
        self.s1 = []
        self.s2 = []

    def push(self, x: int) -> None:
        self.s1.append(x)

    def pop(self) -> int:
        if not self.s2:
            while self.s1:
                self.s2.append(self.s1.pop())
        return self.s2.pop()

    def peek(self) -> int:
        if not self.s2:
            while self.s1:
                self.s2.append(self.s1.pop())
        return self.s2[-1]

    def empty(self) -> bool:
        return max(len(self.s1), len(self.s2)) == 0
```

```java
public class MyQueue {
    private Stack<Integer> s1;
    private Stack<Integer> s2;

    public MyQueue() {
        s1 = new Stack<>();
        s2 = new Stack<>();
    }

    public void push(int x) {
        s1.push(x);
    }

    public int pop() {
        if (s2.isEmpty()) {
            while (!s1.isEmpty()) {
                s2.push(s1.pop());
            }
        }
        return s2.pop();
    }

    public int peek() {
        if (s2.isEmpty()) {
            while (!s1.isEmpty()) {
                s2.push(s1.pop());
            }
        }
        return s2.peek();
    }

    public boolean empty() {
        return s1.isEmpty() && s2.isEmpty();
    }
}
```

```typescript
class MyQueue {
  private s1: number[];
  private s2: number[];

  constructor() {
    this.s1 = [];
    this.s2 = [];
  }

  /**
   * @param {number} x
   * @return {void}
   */
  push(x: number): void {
    this.s1.push(x);
  }

  /**
   * @return {number}
   */
  pop(): number {
    if (this.s2.length === 0) {
      while (this.s1.length > 0) {
        this.s2.push(this.s1.pop()!);
      }
    }
    return this.s2.pop()!;
  }

  /**
   * @return {number}
   */
  peek(): number {
    if (this.s2.length === 0) {
      while (this.s1.length > 0) {
        this.s2.push(this.s1.pop()!);
      }
    }
    return this.s2[this.s2.length - 1];
  }

  /**
   * @return {boolean}
   */
  empty(): boolean {
    return this.s1.length === 0 && this.s2.length === 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for each $push()$ and $empty()$ function calls.
  - $O(1)$ amortized time for each $pop()$ and $peek()$ function calls.
- Space complexity: $O(n)$

## Common Pitfalls

### Checking Only One Stack for Empty

In the optimized two-stack approach, the `empty()` method must check if both stacks are empty, not just one. A common mistake is returning `s1.isEmpty()` without considering `s2`. Elements may exist in `s2` ready to be popped even when `s1` is empty. The correct check is `s1.isEmpty() && s2.isEmpty()`.

### Transferring Elements Back After Every Pop

In the brute force approach, forgetting to transfer elements back from `stack2` to `stack1` after a pop operation breaks subsequent operations. However, in the optimized approach, the opposite mistake is problematic: unnecessarily transferring elements back defeats the amortized O(1) complexity. The key insight is that elements in `s2` are already in the correct order for popping and should remain there until exhausted.
