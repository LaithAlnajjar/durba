## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Queues** - Understanding FIFO (First-In-First-Out) operations including enqueue and dequeue
- **Stacks** - Understanding LIFO (Last-In-First-Out) behavior and why it differs from queues

## 1. Using Two Queues

### Intuition

A stack follows Last-In-First-Out (LIFO) order, but a queue follows First-In-First-Out (FIFO). To simulate a stack using queues, we need to reverse the order of elements on each push.
The idea is to use two queues: when pushing a new element, we add it to the empty second queue, then move all elements from the first queue behind it. This places the newest element at the front, ready to be popped first.
After rearranging, we swap the two queues so the main queue always has elements in stack order.

### Algorithm

1. Initialize two empty queues `q1` and `q2`.
2. **push(x)**: Add `x` to `q2`, then move all elements from `q1` to `q2` one by one. Finally, swap `q1` and `q2`.
3. **pop()**: Remove and return the front element from `q1`.
4. **top()**: Return the front element of `q1` without removing it.
5. **empty()**: Return `true` if `q1` is empty.

::tabs-start

```python
class MyStack:

    def __init__(self):
        self.q1 = deque()
        self.q2 = deque()

    def push(self, x: int) -> None:
        self.q2.append(x)
        while self.q1:
            self.q2.append(self.q1.popleft())

        self.q1, self.q2 = self.q2, self.q1

    def pop(self) -> int:
        return self.q1.popleft()

    def top(self) -> int:
        return self.q1[0]

    def empty(self) -> bool:
        return len(self.q1) == 0
```

```java
public class MyStack {
    private Queue<Integer> q1;
    private Queue<Integer> q2;

    public MyStack() {
        q1 = new LinkedList<>();
        q2 = new LinkedList<>();
    }

    public void push(int x) {
        q2.offer(x);
        while (!q1.isEmpty()) {
            q2.offer(q1.poll());
        }
        Queue<Integer> temp = q1;
        q1 = q2;
        q2 = temp;
    }

    public int pop() {
        return q1.poll();
    }

    public int top() {
        return q1.peek();
    }

    public boolean empty() {
        return q1.isEmpty();
    }
}
```

```typescript
class MyStack {
  private q1: any;
  private q2: any;

  constructor() {
    this.q1 = new Queue();
    this.q2 = new Queue();
  }

  /**
   * @param {number} x
   * @return {void}
   */
  push(x: number): void {
    this.q2.push(x);

    while (!this.q1.isEmpty()) {
      this.q2.push(this.q1.pop());
    }

    [this.q1, this.q2] = [this.q2, this.q1];
  }

  /**
   * @return {number}
   */
  pop(): number {
    return this.q1.pop();
  }

  /**
   * @return {number}
   */
  top(): number {
    return this.q1.front();
  }

  /**
   * @return {boolean}
   */
  empty(): boolean {
    return this.q1.isEmpty();
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(n)$ time for each $push()$ function call.
  - $O(1)$ time for each $pop()$ function call.
- Space complexity: $O(n)$

## 2. Using One Queue

### Intuition

We can achieve the same result with just one queue. The trick is to rotate the queue after each push so the newest element moves to the front.
When we add an element, we push it to the back of the queue, then dequeue and re-enqueue all the elements that were already there. This effectively moves the new element to the front.
This approach uses less space than two queues while maintaining the same time complexity for push operations.

### Algorithm

1. Initialize a single empty queue `q`.
2. **push(x)**: Add `x` to the back of `q`. Then, rotate the queue by removing and re-adding elements `size - 1` times. This moves `x` to the front.
3. **pop()**: Remove and return the front element from `q`.
4. **top()**: Return the front element of `q` without removing it.
5. **empty()**: Return `true` if `q` is empty.

::tabs-start

```python
class MyStack:

    def __init__(self):
        self.q = deque()

    def push(self, x: int) -> None:
        self.q.append(x)
        for _ in range(len(self.q) - 1):
            self.q.append(self.q.popleft())

    def pop(self) -> int:
        return self.q.popleft()

    def top(self) -> int:
        return self.q[0]

    def empty(self) -> bool:
        return len(self.q) == 0
```

```java
public class MyStack {
    private Queue<Integer> q;

    public MyStack() {
        q = new LinkedList<>();
    }

    public void push(int x) {
        q.offer(x);
        for (int i = q.size() - 1; i > 0; i--) {
            q.offer(q.poll());
        }
    }

    public int pop() {
        return q.poll();
    }

    public int top() {
        return q.peek();
    }

    public boolean empty() {
        return q.isEmpty();
    }
}
```

```typescript
class MyStack {
  private q: any;

  constructor() {
    this.q = new Queue();
  }

  /**
   * @param {number} x
   * @return {void}
   */
  push(x: number): void {
    this.q.push(x);

    for (let i = this.q.size() - 1; i > 0; i--) {
      this.q.push(this.q.pop());
    }
  }

  /**
   * @return {number}
   */
  pop(): number {
    return this.q.pop();
  }

  /**
   * @return {number}
   */
  top(): number {
    return this.q.front();
  }

  /**
   * @return {boolean}
   */
  empty(): boolean {
    return this.q.isEmpty();
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(n)$ time for each $push()$ function call.
  - $O(1)$ time for each $pop()$ function call.
- Space complexity: $O(n)$

## Common Pitfalls

### Incorrect Rotation Count in Single Queue Approach

When using one queue, after pushing a new element, the queue must be rotated exactly `size - 1` times to move the new element to the front. A common mistake is rotating `size` times, which brings the queue back to its original state and leaves the new element at the back. The loop should run `for i in range(len(q) - 1)`, not `for i in range(len(q))`.

### Forgetting to Swap Queues in Two Queue Approach

In the two-queue approach, after moving all elements from `q1` to `q2` behind the new element, the queues must be swapped so that `q1` always contains the elements in stack order. Forgetting to swap means subsequent `pop()` and `top()` operations will access the wrong queue, returning incorrect results or causing errors on an empty queue.

### Exceeding the Queue Restrictions

Creating a new nested queue for each pushed value keeps $n$ queues alive for $n$ stack elements, exceeding the two-queue limit. Using linked-list nodes directly also bypasses the requirement to use queue operations. Even if these implementations return the correct outputs, they do not satisfy the problem's constraints. Use at most two queues and access their elements only through the permitted FIFO operations.
