## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Arrays** - Fixed-size data structures with index-based access
- **Modulo Arithmetic** - Using the % operator for circular/wrap-around behavior
- **Linked Lists** - Singly and doubly linked structures for dynamic memory allocation
- **Queue Operations** - Understanding enqueue, dequeue, front, and rear operations

## 1. Brute Force

### Intuition

The simplest approach is to use a dynamic array and treat it like a regular queue. We add elements to the back and remove from the front. While this works, removing from the front requires shifting all remaining elements, making it inefficient. We check the array size against the capacity to determine if the queue is full.

### Algorithm

1. Initialize an empty array `q` and store the capacity `k`.
2. For `enQueue(value)`: If the array size equals `k`, return `false`. Otherwise, append the value and return `true`.
3. For `deQueue()`: If the array is empty, return `false`. Otherwise, remove the first element (index `0`) and return `true`.
4. For `Front()`: Return the first element if the array is non-empty, otherwise return `-1`.
5. For `Rear()`: Return the last element if the array is non-empty, otherwise return `-1`.
6. For `isEmpty()`: Return `true` if the array size is `0`.
7. For `isFull()`: Return `true` if the array size equals `k`.

::tabs-start

```python
class MyCircularQueue:

    def __init__(self, k: int):
        self.q = []
        self.k = k

    def enQueue(self, value: int) -> bool:
        if len(self.q) == self.k:
            return False
        self.q.append(value)
        return True

    def deQueue(self) -> bool:
        if not self.q:
            return False
        self.q.pop(0)
        return True

    def Front(self) -> int:
        if self.q:
            return self.q[0]
        return -1

    def Rear(self) -> int:
        if self.q:
            return self.q[-1]
        return -1

    def isEmpty(self) -> bool:
        return len(self.q) == 0

    def isFull(self) -> bool:
        return len(self.q) == self.k
```

```java
public class MyCircularQueue {
    private List<Integer> queue;
    private int capacity;

    public MyCircularQueue(int k) {
        queue = new ArrayList<>();
        capacity = k;
    }

    public boolean enQueue(int value) {
        if (queue.size() == capacity) {
            return false;
        }
        queue.add(value);
        return true;
    }

    public boolean deQueue() {
        if (queue.isEmpty()) {
            return false;
        }
        queue.remove(0);
        return true;
    }

    public int Front() {
        return queue.isEmpty() ? -1 : queue.get(0);
    }

    public int Rear() {
        return queue.isEmpty() ? -1 : queue.get(queue.size() - 1);
    }

    public boolean isEmpty() {
        return queue.isEmpty();
    }

    public boolean isFull() {
        return queue.size() == capacity;
    }
}
```

```typescript
class MyCircularQueue {
  private queue: number[];
  private capacity: number;

  /**
   * @param {number} k
   */
  constructor(k: number) {
    this.queue = [];
    this.capacity = k;
  }

  /**
   * @param {number} value
   * @return {boolean}
   */
  enQueue(value: number): boolean {
    if (this.queue.length === this.capacity) {
      return false;
    }
    this.queue.push(value);
    return true;
  }

  /**
   * @return {boolean}
   */
  deQueue(): boolean {
    if (this.queue.length === 0) {
      return false;
    }
    this.queue.shift();
    return true;
  }

  /**
   * @return {number}
   */
  Front(): number {
    return this.queue.length === 0 ? -1 : this.queue[0];
  }

  /**
   * @return {number}
   */
  Rear(): number {
    return this.queue.length === 0 ? -1 : this.queue[this.queue.length - 1];
  }

  /**
   * @return {boolean}
   */
  isEmpty(): boolean {
    return this.queue.length === 0;
  }

  /**
   * @return {boolean}
   */
  isFull(): boolean {
    return this.queue.length === this.capacity;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for each $enQueue()$, $Front()$, $Rear()$, $isEmpty()$ and $isFull()$ function calls.
  - $O(n)$ time for each $deQueue()$ function call.
- Space complexity: $O(n)$

> Where $n$ is the size of the queue.

## 2. Array

### Intuition

To achieve O(1) operations, we use a fixed-size array with two pointers: `front` pointing to the first element and `rear` pointing to the last. The "circular" aspect comes from using modulo arithmetic so that when we reach the end of the array, we wrap around to the beginning. We track the current size separately to distinguish between empty and full states.

### Algorithm

1. Initialize an array of size `k`, set `front = 0`, `rear = -1`, and `size = 0`.
2. For `enQueue(value)`: If full, return `false`. Otherwise, compute `rear = (rear + 1) % k`, store the value at that index, increment `size`, and return `true`.
3. For `deQueue()`: If empty, return `false`. Otherwise, compute `front = (front + 1) % k`, decrement `size`, and return `true`.
4. For `Front()`: If empty, return `-1`. Otherwise, return `q[front]`.
5. For `Rear()`: If empty, return `-1`. Otherwise, return `q[rear]`.
6. For `isEmpty()`: Return `true` if `size` equals `0`.
7. For `isFull()`: Return `true` if `size` equals `k`.

::tabs-start

```python
class MyCircularQueue:

    def __init__(self, k: int):
        self.q = [0] * k
        self.k = k
        self.front = 0
        self.rear = -1
        self.size = 0

    def enQueue(self, value: int) -> bool:
        if self.isFull():
            return False
        self.rear = (self.rear + 1) % self.k
        self.q[self.rear] = value
        self.size += 1
        return True

    def deQueue(self) -> bool:
        if self.isEmpty():
            return False
        self.front = (self.front + 1) % self.k
        self.size -= 1
        return True

    def Front(self) -> int:
        if self.isEmpty():
            return -1
        return self.q[self.front]

    def Rear(self) -> int:
        if self.isEmpty():
            return -1
        return self.q[self.rear]

    def isEmpty(self) -> bool:
        return self.size == 0

    def isFull(self) -> bool:
        return self.size == self.k
```

```java
public class MyCircularQueue {
    private int[] queue;
    private int size;
    private int front;
    private int rear;

    public MyCircularQueue(int k) {
        queue = new int[k];
        size = 0;
        front = 0;
        rear = -1;
    }

    public boolean enQueue(int value) {
        if (isFull()) {
            return false;
        }
        rear = (rear + 1) % queue.length;
        queue[rear] = value;
        size++;
        return true;
    }

    public boolean deQueue() {
        if (isEmpty()) {
            return false;
        }
        front = (front + 1) % queue.length;
        size--;
        return true;
    }

    public int Front() {
        return isEmpty() ? -1 : queue[front];
    }

    public int Rear() {
        return isEmpty() ? -1 : queue[rear];
    }

    public boolean isEmpty() {
        return size == 0;
    }

    public boolean isFull() {
        return size == queue.length;
    }
}
```

```typescript
class MyCircularQueue {
  private queue: number[];
  private size: number;
  private front: number;
  private rear: number;
  private capacity: number;

  /**
   * @param {number} k
   */
  constructor(k: number) {
    this.queue = new Array(k);
    this.size = 0;
    this.front = 0;
    this.rear = -1;
    this.capacity = k;
  }

  /**
   * @param {number} value
   * @return {boolean}
   */
  enQueue(value: number): boolean {
    if (this.isFull()) {
      return false;
    }
    this.rear = (this.rear + 1) % this.capacity;
    this.queue[this.rear] = value;
    this.size++;
    return true;
  }

  /**
   * @return {boolean}
   */
  deQueue(): boolean {
    if (this.isEmpty()) {
      return false;
    }
    this.front = (this.front + 1) % this.capacity;
    this.size--;
    return true;
  }

  /**
   * @return {number}
   */
  Front(): number {
    return this.isEmpty() ? -1 : this.queue[this.front];
  }

  /**
   * @return {number}
   */
  Rear(): number {
    return this.isEmpty() ? -1 : this.queue[this.rear];
  }

  /**
   * @return {boolean}
   */
  isEmpty(): boolean {
    return this.size === 0;
  }

  /**
   * @return {boolean}
   */
  isFull(): boolean {
    return this.size === this.capacity;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(n)$ time for initialization.
  - $O(1)$ time for each $enQueue()$, $deQueue()$, $Front()$, $Rear()$, $isEmpty()$ and $isFull()$ function calls.
- Space complexity: $O(n)$

> Where $n$ is the size of the queue.

## 3. Doubly Linked List

### Intuition

A doubly linked list allows O(1) insertions and deletions at both ends. We use dummy head and tail nodes to simplify edge cases. New elements are inserted before the tail (at the rear), and elements are removed after the head (from the front). We track remaining space to know when the queue is full.

### Algorithm

1. Initialize dummy nodes `left` and `right` connected to each other, and set `space = k`.
2. For `enQueue(value)`: If full, return `false`. Create a new node, insert it between `right.prev` and `right`, decrement `space`, and return `true`.
3. For `deQueue()`: If empty, return `false`. Remove the node after `left` by updating pointers, increment `space`, and return `true`.
4. For `Front()`: If empty, return `-1`. Otherwise, return `left.next.val`.
5. For `Rear()`: If empty, return `-1`. Otherwise, return `right.prev.val`.
6. For `isEmpty()`: Return `true` if `left.next` equals `right`.
7. For `isFull()`: Return `true` if `space` equals `0`.

::tabs-start

```python
class ListNode:

    def __init__(self, val, nxt, prev):
        self.val, self.next, self.prev = val, nxt, prev

class MyCircularQueue:

    def __init__(self, k: int):
        self.space = k
        self.left = ListNode(0, None, None)
        self.right = ListNode(0, None, self.left)
        self.left.next = self.right

    def enQueue(self, value: int) -> bool:
        if self.isFull(): return False
        cur = ListNode(value, self.right, self.right.prev)
        self.right.prev.next = cur
        self.right.prev = cur
        self.space -= 1
        return True

    def deQueue(self) -> bool:
        if self.isEmpty(): return False
        self.left.next = self.left.next.next
        self.left.next.prev = self.left
        self.space += 1
        return True

    def Front(self) -> int:
        if self.isEmpty(): return -1
        return self.left.next.val

    def Rear(self) -> int:
        if self.isEmpty(): return -1
        return self.right.prev.val

    def isEmpty(self) -> bool:
        return self.left.next == self.right

    def isFull(self) -> bool:
        return self.space == 0
```

```java
class ListNode {
    int val;
    ListNode next, prev;

    ListNode(int val, ListNode next, ListNode prev) {
        this.val = val;
        this.next = next;
        this.prev = prev;
    }
}

public class MyCircularQueue {
    private int space;
    private ListNode left, right;

    public MyCircularQueue(int k) {
        space = k;
        left = new ListNode(0, null, null);
        right = new ListNode(0, null, left);
        left.next = right;
    }

    public boolean enQueue(int value) {
        if (isFull()) {
            return false;
        }
        ListNode cur = new ListNode(value, right, right.prev);
        right.prev.next = cur;
        right.prev = cur;
        space--;
        return true;
    }

    public boolean deQueue() {
        if (isEmpty()) {
            return false;
        }
        left.next = left.next.next;
        left.next.prev = left;
        space++;
        return true;
    }

    public int Front() {
        return isEmpty() ? -1 : left.next.val;
    }

    public int Rear() {
        return isEmpty() ? -1 : right.prev.val;
    }

    public boolean isEmpty() {
        return left.next == right;
    }

    public boolean isFull() {
        return space == 0;
    }
}
```

```typescript
class ListNode {
  val: number;
  next: ListNode | null;
  prev: ListNode | null;

  /**
   * @param {number} val
   * @param {ListNode} next
   * @param {ListNode} prev
   */
  constructor(val: number, next: ListNode | null = null, prev: ListNode | null = null) {
    this.val = val;
    this.next = next;
    this.prev = prev;
  }
}

class MyCircularQueue {
  private space: number;
  private left: ListNode;
  private right: ListNode;

  /**
   * @param {number} k
   */
  constructor(k: number) {
    this.space = k;
    this.left = new ListNode(0);
    this.right = new ListNode(0, null, this.left);
    this.left.next = this.right;
  }

  /**
   * @param {number} value
   * @return {boolean}
   */
  enQueue(value: number): boolean {
    if (this.isFull()) return false;
    const cur = new ListNode(value, this.right, this.right.prev);
    this.right.prev!.next = cur;
    this.right.prev = cur;
    this.space--;
    return true;
  }

  /**
   * @return {boolean}
   */
  deQueue(): boolean {
    if (this.isEmpty()) return false;
    this.left.next = this.left.next!.next;
    this.left.next!.prev = this.left;
    this.space++;
    return true;
  }

  /**
   * @return {number}
   */
  Front(): number {
    return this.isEmpty() ? -1 : this.left.next!.val;
  }

  /**
   * @return {number}
   */
  Rear(): number {
    return this.isEmpty() ? -1 : this.right.prev!.val;
  }

  /**
   * @return {boolean}
   */
  isEmpty(): boolean {
    return this.left.next === this.right;
  }

  /**
   * @return {boolean}
   */
  isFull(): boolean {
    return this.space === 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(n)$ time for initialization.
  - $O(1)$ time for each $enQueue()$, $deQueue()$, $Front()$, $Rear()$, $isEmpty()$ and $isFull()$ function calls.
- Space complexity: $O(n)$

> Where $n$ is the size of the queue.

## 4. Singly Linked List

### Intuition

A singly linked list can also work, using less memory per node than a doubly linked list. We maintain a dummy head node and a pointer to the actual tail. New elements are added at the tail, and elements are removed from the front (after the dummy head). The only complication is updating the tail pointer when the queue becomes empty.

### Algorithm

1. Initialize a dummy node `left`, set `right = left`, and set `space = k`.
2. For `enQueue(value)`: If full, return `false`. Create a new node. If empty, set it as `left.next` and `right`. Otherwise, link it after `right` and update `right`. Decrement `space` and return `true`.
3. For `deQueue()`: If empty, return `false`. Remove `left.next` by updating `left.next` to `left.next.next`. If `left.next` becomes `null`, reset `right = left`. Increment `space` and return `true`.
4. For `Front()`: If empty, return `-1`. Otherwise, return `left.next.val`.
5. For `Rear()`: If empty, return `-1`. Otherwise, return `right.val`.
6. For `isEmpty()`: Return `true` if `left.next` is `null`.
7. For `isFull()`: Return `true` if `space` equals `0`.

::tabs-start

```python
class ListNode:
    def __init__(self, val, nxt=None):
        self.val = val
        self.next = nxt

class MyCircularQueue:
    def __init__(self, k: int):
        self.space = k
        self.left = ListNode(0)
        self.right = self.left

    def enQueue(self, value: int) -> bool:
        if self.isFull(): return False

        cur = ListNode(value)
        if self.isEmpty():
            self.left.next = cur
            self.right = cur
        else:
            self.right.next = cur
            self.right = cur

        self.space -= 1
        return True

    def deQueue(self) -> bool:
        if self.isEmpty(): return False

        self.left.next = self.left.next.next
        if self.left.next is None:
            self.right = self.left

        self.space += 1
        return True

    def Front(self) -> int:
        if self.isEmpty(): return -1
        return self.left.next.val

    def Rear(self) -> int:
        if self.isEmpty(): return -1
        return self.right.val

    def isEmpty(self) -> bool:
        return self.left.next is None

    def isFull(self) -> bool:
        return self.space == 0
```

```java
class ListNode {
    int val;
    ListNode next;

    ListNode(int val) {
        this.val = val;
        this.next = null;
    }
}

public class MyCircularQueue {
    private int space;
    private ListNode left;
    private ListNode right;

    public MyCircularQueue(int k) {
        this.space = k;
        this.left = new ListNode(0);
        this.right = this.left;
    }

    public boolean enQueue(int value) {
        if (isFull()) return false;

        ListNode cur = new ListNode(value);
        if (isEmpty()) {
            this.left.next = cur;
            this.right = cur;
        } else {
            this.right.next = cur;
            this.right = cur;
        }

        this.space--;
        return true;
    }

    public boolean deQueue() {
        if (isEmpty()) return false;

        this.left.next = this.left.next.next;
        if (this.left.next == null) {
            this.right = this.left;
        }

        this.space++;
        return true;
    }

    public int Front() {
        return isEmpty() ? -1 : this.left.next.val;
    }

    public int Rear() {
        return isEmpty() ? -1 : this.right.val;
    }

    public boolean isEmpty() {
        return this.left.next == null;
    }

    public boolean isFull() {
        return this.space == 0;
    }
}
```

```typescript
class ListNode {
  val: number;
  next: ListNode | null;

  /**
   * @param {number} val
   * @param {ListNode} next
   */
  constructor(val: number, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

class MyCircularQueue {
  private space: number;
  private left: ListNode;
  private right: ListNode;

  /**
   * @param {number} k
   */
  constructor(k: number) {
    this.space = k;
    this.left = new ListNode(0);
    this.right = this.left;
  }

  /**
   * @param {number} value
   * @return {boolean}
   */
  enQueue(value: number): boolean {
    if (this.isFull()) return false;

    const cur = new ListNode(value);
    if (this.isEmpty()) {
      this.left.next = cur;
      this.right = cur;
    } else {
      this.right.next = cur;
      this.right = cur;
    }

    this.space--;
    return true;
  }

  /**
   * @return {boolean}
   */
  deQueue(): boolean {
    if (this.isEmpty()) return false;

    this.left.next = this.left.next!.next;
    if (!this.left.next) {
      this.right = this.left;
    }

    this.space++;
    return true;
  }

  /**
   * @return {number}
   */
  Front(): number {
    return this.isEmpty() ? -1 : this.left.next!.val;
  }

  /**
   * @return {number}
   */
  Rear(): number {
    return this.isEmpty() ? -1 : this.right.val;
  }

  /**
   * @return {boolean}
   */
  isEmpty(): boolean {
    return this.left.next === null;
  }

  /**
   * @return {boolean}
   */
  isFull(): boolean {
    return this.space === 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(n)$ time for initialization.
  - $O(1)$ time for each $enQueue()$, $deQueue()$, $Front()$, $Rear()$, $isEmpty()$ and $isFull()$ function calls.
- Space complexity: $O(n)$

> Where $n$ is the size of the queue.

## Common Pitfalls

### Incorrect Modulo Arithmetic for Wrap-Around

The circular nature requires careful modulo operations. A common mistake is forgetting to apply modulo when updating pointers, causing index out of bounds errors.

```python
# Wrong - no wrap-around
def enQueue(self, value: int) -> bool:
    if self.isFull():
        return False
    self.rear += 1  # Will exceed array bounds!
    self.q[self.rear] = value
    self.size += 1
    return True

# Correct - use modulo for circular behavior
def enQueue(self, value: int) -> bool:
    if self.isFull():
        return False
    self.rear = (self.rear + 1) % self.k
    self.q[self.rear] = value
    self.size += 1
    return True
```

### Confusing Empty and Full States

When using only front and rear pointers without a separate size variable, distinguishing between empty and full queue becomes ambiguous since both states can have `front == rear`.

```python
# Problematic - can't distinguish empty from full
def isEmpty(self) -> bool:
    return self.front == self.rear  # Also true when full!

# Solution: Track size separately
def isEmpty(self) -> bool:
    return self.size == 0

def isFull(self) -> bool:
    return self.size == self.k
```

### Off-By-One Errors in Rear Initialization

Initializing `rear` to `0` instead of `-1` causes the first element to be placed at index `1`, wasting space and causing incorrect behavior.

```python
# Wrong initialization
def __init__(self, k: int):
    self.q = [0] * k
    self.front = 0
    self.rear = 0  # First enQueue goes to index 1!
    self.size = 0

# Correct initialization
def __init__(self, k: int):
    self.q = [0] * k
    self.front = 0
    self.rear = -1  # First enQueue goes to index 0
    self.size = 0
```
