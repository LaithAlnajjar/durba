## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Linked List Fundamentals** - Understanding nodes with value and next/prev pointers
- **Pointer Manipulation** - Rewiring node connections for insertion and deletion
- **Dummy/Sentinel Nodes** - Using placeholder nodes to simplify edge cases at list boundaries

## 1. Singly Linked List

### Intuition

A singly linked list stores elements in nodes where each node points to the next one. We use a dummy head node to simplify edge cases like inserting at the beginning or deleting the first element. The dummy head always exists, so we never have to handle a null head pointer. We also track the size to quickly validate indices without traversing the entire list.

### Algorithm

1. **Initialization:** Create a dummy head node and set size to `0`.
2. **get(index):** If the index is out of bounds, return `-1`. Otherwise, start from the node after the dummy head and traverse `index` times, then return the value.
3. **addAtHead(val):** Create a new node, point it to the current first real node, and update the dummy head's next pointer to the new node. Increment size.
4. **addAtTail(val):** Traverse from the dummy head to the last node, then append the new node. Increment size.
5. **addAtIndex(index, val):** If index is greater than size, do nothing. Otherwise, traverse to the node just before the target position, insert the new node by adjusting pointers, and increment size.
6. **deleteAtIndex(index):** If index is out of bounds, do nothing. Otherwise, traverse to the node before the target, skip over the target node by updating the next pointer, and decrement size.

::tabs-start

```python
class ListNode:
    def __init__(self, val: int):
        self.val = val
        self.next = None

class MyLinkedList:
    def __init__(self):
        self.head = ListNode(0)
        self.size = 0

    def get(self, index: int) -> int:
        if index >= self.size:
            return -1
        cur = self.head.next
        for _ in range(index):
            cur = cur.next
        return cur.val

    def addAtHead(self, val: int) -> None:
        node = ListNode(val)
        node.next = self.head.next
        self.head.next = node
        self.size += 1

    def addAtTail(self, val: int) -> None:
        node = ListNode(val)
        cur = self.head
        while cur.next:
            cur = cur.next
        cur.next = node
        self.size += 1

    def addAtIndex(self, index: int, val: int) -> None:
        if index > self.size:
            return
        cur = self.head
        for _ in range(index):
            cur = cur.next
        node = ListNode(val)
        node.next = cur.next
        cur.next = node
        self.size += 1

    def deleteAtIndex(self, index: int) -> None:
        if index >= self.size:
            return
        cur = self.head
        for _ in range(index):
            cur = cur.next
        cur.next = cur.next.next
        self.size -= 1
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

public class MyLinkedList {
    private ListNode head;
    private int size;
    MyLinkedList() {
        head = new ListNode(0);
        size = 0;
    }
    public int get(int index) {
        if (index >= size) return -1;
        ListNode cur = head.next;
        for (int i = 0; i < index; i++) {
            cur = cur.next;
        }
        return cur.val;
    }
    public void addAtHead(int val) {
        ListNode node = new ListNode(val);
        node.next = head.next;
        head.next = node;
        size++;
    }
    public void addAtTail(int val) {
        ListNode node = new ListNode(val);
        ListNode cur = head;
        while (cur.next != null) {
            cur = cur.next;
        }
        cur.next = node;
        size++;
    }
    public void addAtIndex(int index, int val) {
        if (index > size) return;
        ListNode cur = head;
        for (int i = 0; i < index; i++) {
            cur = cur.next;
        }
        ListNode node = new ListNode(val);
        node.next = cur.next;
        cur.next = node;
        size++;
    }
    public void deleteAtIndex(int index) {
        if (index >= size) return;
        ListNode cur = head;
        for (int i = 0; i < index; i++) {
            cur = cur.next;
        }
        cur.next = cur.next.next;
        size--;
    }
}
```

```typescript
class ListNode {
  val: number;
  next: ListNode | null;

  /**
   * @constructor
   * @param {number} val
   */
  constructor(val: number) {
    this.val = val;
    this.next = null;
  }
}

class MyLinkedList {
  private head: ListNode;
  private size: number;

  constructor() {
    this.head = new ListNode(0);
    this.size = 0;
  }

  /**
   * @param {number} index
   * @return {number}
   */
  get(index: number): number {
    if (index >= this.size) return -1;
    let cur = this.head.next!;
    for (let i = 0; i < index; i++) {
      cur = cur.next!;
    }
    return cur.val;
  }

  /**
   * @param {number} val
   * @return {void}
   */
  addAtHead(val: number): void {
    const node = new ListNode(val);
    node.next = this.head.next;
    this.head.next = node;
    this.size++;
  }

  /**
   * @param {number} val
   * @return {void}
   */
  addAtTail(val: number): void {
    const node = new ListNode(val);
    let cur = this.head;
    while (cur.next !== null) {
      cur = cur.next;
    }
    cur.next = node;
    this.size++;
  }

  /**
   * @param {number} index
   * @param {number} val
   * @return {void}
   */
  addAtIndex(index: number, val: number): void {
    if (index > this.size) return;
    let cur = this.head;
    for (let i = 0; i < index; i++) {
      cur = cur.next!;
    }
    const node = new ListNode(val);
    node.next = cur.next;
    cur.next = node;
    this.size++;
  }

  /**
   * @param {number} index
   * @return {void}
   */
  deleteAtIndex(index: number): void {
    if (index >= this.size) return;
    let cur = this.head;
    for (let i = 0; i < index; i++) {
      cur = cur.next!;
    }
    cur.next = cur.next!.next;
    this.size--;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for $addAtHead()$.
  - $O(n)$ time for $get()$, $addAtTail()$, $addAtIndex()$, $deleteAtIndex()$.
- Space complexity: $O(n)$

## 2. Singly Linked List (Optimal)

### Intuition

This approach refactors the singly linked list by introducing a helper function `getPrev(index)` that returns the node immediately before the target index. Since insertion and deletion both require access to the predecessor node, centralizing this logic reduces code duplication. The `addAtHead()` and `addAtTail()` operations now simply call `addAtIndex()`, making the implementation cleaner and easier to maintain.

### Algorithm

1. **Initialization:** Create a dummy head node and set size to `0`.
2. **getPrev(index):** Starting from the dummy head, traverse `index` steps and return that node.
3. **get(index):** If out of bounds, return `-1`. Otherwise, call `getPrev(index)` and return the value of its next node.
4. **addAtHead(val):** Call `addAtIndex(0, val)`.
5. **addAtTail(val):** Call `addAtIndex(size, val)`.
6. **addAtIndex(index, val):** If index is greater than size, return. Get the predecessor using `getPrev(index)`, create a new node pointing to the predecessor's next, and update the predecessor's next to the new node. Increment size.
7. **deleteAtIndex(index):** If out of bounds, return. Get the predecessor using `getPrev(index)` and skip over the target node. Decrement size.

::tabs-start

```python
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class MyLinkedList:
    def __init__(self):
        self.head = ListNode(0)
        self.size = 0

    def getPrev(self, index: int) -> ListNode:
        cur = self.head
        for _ in range(index):
            cur = cur.next
        return cur

    def get(self, index: int) -> int:
        if index >= self.size:
            return -1
        return self.getPrev(index).next.val

    def addAtHead(self, val: int) -> None:
        self.addAtIndex(0, val)

    def addAtTail(self, val: int) -> None:
        self.addAtIndex(self.size, val)

    def addAtIndex(self, index: int, val: int) -> None:
        if index > self.size:
            return
        prev = self.getPrev(index)
        node = ListNode(val, prev.next)
        prev.next = node
        self.size += 1

    def deleteAtIndex(self, index: int) -> None:
        if index >= self.size:
            return
        prev = self.getPrev(index)
        prev.next = prev.next.next
        self.size -= 1
```

```java
class ListNode {
    int val;
    ListNode next;
    ListNode(int val, ListNode next) {
        this.val = val;
        this.next = next;
    }
    ListNode(int val) {
        this(val, null);
    }
}

public class MyLinkedList {
    ListNode head;
    int size;

    public MyLinkedList() {
        head = new ListNode(0, null);
        size = 0;
    }

    private ListNode getPrev(int index) {
        ListNode cur = head;
        for (int i = 0; i < index; i++) {
            cur = cur.next;
        }
        return cur;
    }

    public int get(int index) {
        if (index >= size) {
            return -1;
        }
        return getPrev(index).next.val;
    }

    public void addAtHead(int val) {
        addAtIndex(0, val);
    }

    public void addAtTail(int val) {
        addAtIndex(size, val);
    }

    public void addAtIndex(int index, int val) {
        if (index > size) {
            return;
        }
        ListNode prev = getPrev(index);
        ListNode node = new ListNode(val, prev.next);
        prev.next = node;
        size++;
    }

    public void deleteAtIndex(int index) {
        if (index >= size) {
            return;
        }
        ListNode prev = getPrev(index);
        prev.next = prev.next.next;
        size--;
    }
}
```

```typescript
class ListNode {
  val: number;
  next: ListNode | null;

  /**
   * @constructor
   * @param {number}
   * @param {ListNode|null}
   */
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

class MyLinkedList {
  private head: ListNode;
  private size: number;

  constructor() {
    this.head = new ListNode(0);
    this.size = 0;
  }

  /**
   * @param {number} index
   * @return {ListNode}
   */
  getPrev(index: number): ListNode {
    let cur = this.head;
    for (let i = 0; i < index; i++) {
      cur = cur.next!;
    }
    return cur;
  }

  /**
   * @param {number} index
   * @return {number}
   */
  get(index: number): number {
    if (index >= this.size) {
      return -1;
    }
    return this.getPrev(index).next!.val;
  }

  /**
   * @param {number} val
   * @return {void}
   */
  addAtHead(val: number): void {
    this.addAtIndex(0, val);
  }

  /**
   * @param {number} val
   * @return {void}
   */
  addAtTail(val: number): void {
    this.addAtIndex(this.size, val);
  }

  /**
   * @param {number} index
   * @param {number} val
   * @return {void}
   */
  addAtIndex(index: number, val: number): void {
    if (index > this.size) {
      return;
    }
    let prev = this.getPrev(index);
    let node = new ListNode(val, prev.next);
    prev.next = node;
    this.size++;
  }

  /**
   * @param {number} index
   * @return {void}
   */
  deleteAtIndex(index: number): void {
    if (index >= this.size) {
      return;
    }
    let prev = this.getPrev(index);
    prev.next = prev.next!.next;
    this.size--;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for $addAtHead()$.
  - $O(n)$ time for $get()$, $addAtTail()$, $addAtIndex()$, $deleteAtIndex()$.
- Space complexity: $O(n)$

## 3. Doubly Linked List

### Intuition

A doubly linked list adds a `prev` pointer to each node, allowing traversal in both directions. We use two sentinel nodes: a dummy head and a dummy tail. These sentinels eliminate `null` checks when inserting or deleting at the boundaries. Any real node is always between the head and tail sentinels, so insertion and deletion operations become symmetric and straightforward.

### Algorithm

1. **Initialization:** Create dummy head and tail nodes. Link head's next to tail and tail's prev to head.
2. **get(index):** Start from the first real node (head's next) and traverse until the index is reached or the tail is hit. Return the value if valid, otherwise return `-1`.
3. **addAtHead(val):** Create a new node. Set its next to head's current next and its prev to head. Update the neighboring pointers to include the new node.
4. **addAtTail(val):** Create a new node. Set its prev to tail's current prev and its next to tail. Update the neighboring pointers accordingly.
5. **addAtIndex(index, val):** Traverse to the node currently at that index. Insert the new node just before it by updating prev and next pointers on both sides.
6. **deleteAtIndex(index):** Traverse to the target node. Connect its prev and next neighbors directly, removing the target from the list.

::tabs-start

```python
class ListNode:
    def __init__(self, val):
        self.val = val
        self.prev = None
        self.next = None

class MyLinkedList:

    def __init__(self):
        self.head = ListNode(0)
        self.tail = ListNode(0)
        self.head.next = self.tail
        self.tail.prev = self.head

    def get(self, index: int) -> int:
        cur = self.head.next
        while cur and index > 0:
            cur = cur.next
            index -= 1
        if cur and cur != self.tail and index == 0:
            return cur.val
        return -1

    def addAtHead(self, val: int) -> None:
        node, next, prev = ListNode(val), self.head.next, self.head
        prev.next = node
        next.prev = node
        node.next = next
        node.prev = prev

    def addAtTail(self, val: int) -> None:
        node, next, prev = ListNode(val), self.tail, self.tail.prev
        prev.next = node
        next.prev = node
        node.next = next
        node.prev = prev

    def addAtIndex(self, index: int, val: int) -> None:
        cur = self.head.next
        while cur and index > 0:
            cur = cur.next
            index -= 1
        if cur and index == 0:
            node, next, prev = ListNode(val), cur, cur.prev
            prev.next = node
            next.prev = node
            node.next = next
            node.prev = prev

    def deleteAtIndex(self, index: int) -> None:
        cur = self.head.next
        while cur and index > 0:
            cur = cur.next
            index -= 1
        if cur and cur != self.tail and index == 0:
            next, prev = cur.next, cur.prev
            next.prev = prev
            prev.next = next
```

```java
class ListNode {
    int val;
    ListNode prev;
    ListNode next;

    ListNode(int val) {
        this.val = val;
        this.prev = null;
        this.next = null;
    }
}

public class MyLinkedList {
    ListNode head;
    ListNode tail;

    MyLinkedList() {
        head = new ListNode(0);
        tail = new ListNode(0);
        head.next = tail;
        tail.prev = head;
    }

    int get(int index) {
        ListNode cur = head.next;
        while (cur != null && index > 0) {
            cur = cur.next;
            index--;
        }
        if (cur != null && cur != tail && index == 0) {
            return cur.val;
        }
        return -1;
    }

    void addAtHead(int val) {
        ListNode node = new ListNode(val);
        ListNode next = head.next;
        ListNode prev = head;
        prev.next = node;
        next.prev = node;
        node.next = next;
        node.prev = prev;
    }

    void addAtTail(int val) {
        ListNode node = new ListNode(val);
        ListNode next = tail;
        ListNode prev = tail.prev;
        prev.next = node;
        next.prev = node;
        node.next = next;
        node.prev = prev;
    }

    void addAtIndex(int index, int val) {
        ListNode cur = head.next;
        while (cur != null && index > 0) {
            cur = cur.next;
            index--;
        }
        if (cur != null && index == 0) {
            ListNode node = new ListNode(val);
            ListNode next = cur;
            ListNode prev = cur.prev;
            prev.next = node;
            next.prev = node;
            node.next = next;
            node.prev = prev;
        }
    }

    void deleteAtIndex(int index) {
        ListNode cur = head.next;
        while (cur != null && index > 0) {
            cur = cur.next;
            index--;
        }
        if (cur != null && cur != tail && index == 0) {
            ListNode next = cur.next;
            ListNode prev = cur.prev;
            next.prev = prev;
            prev.next = next;
        }
    }
}
```

```typescript
class ListNode {
  val: number;
  prev: ListNode | null;
  next: ListNode | null;

  /**
   * @constructor
   * @param {number} val
   */
  constructor(val: number) {
    this.val = val;
    this.prev = null;
    this.next = null;
  }
}

class MyLinkedList {
  private head: ListNode;
  private tail: ListNode;

  constructor() {
    this.head = new ListNode(0);
    this.tail = new ListNode(0);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  /**
   * @param {number} index
   * @return {number}
   */
  get(index: number): number {
    let cur = this.head.next;
    while (cur && index > 0) {
      cur = cur.next;
      index--;
    }
    if (cur && cur !== this.tail && index === 0) {
      return cur.val;
    }
    return -1;
  }

  /**
   * @param {number} val
   * @return {void}
   */
  addAtHead(val: number): void {
    const node = new ListNode(val);
    const next = this.head.next!;
    const prev = this.head;
    prev.next = node;
    next.prev = node;
    node.next = next;
    node.prev = prev;
  }

  /**
   * @param {number} val
   * @return {void}
   */
  addAtTail(val: number): void {
    const node = new ListNode(val);
    const next = this.tail;
    const prev = this.tail.prev!;
    prev.next = node;
    next.prev = node;
    node.next = next;
    node.prev = prev;
  }

  /**
   * @param {number} index
   * @param {number} val
   * @return {void}
   */
  addAtIndex(index: number, val: number): void {
    let cur = this.head.next;
    while (cur && index > 0) {
      cur = cur.next;
      index--;
    }
    if (cur && index === 0) {
      const node = new ListNode(val);
      const next = cur;
      const prev = cur.prev!;
      prev.next = node;
      next.prev = node;
      node.next = next;
      node.prev = prev;
    }
  }

  /**
   * @param {number} index
   * @return {void}
   */
  deleteAtIndex(index: number): void {
    let cur = this.head.next;
    while (cur && index > 0) {
      cur = cur.next;
      index--;
    }
    if (cur && cur !== this.tail && index === 0) {
      const next = cur.next!;
      const prev = cur.prev!;
      next.prev = prev;
      prev.next = next;
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for $addAtHead()$, $addAtTail()$.
  - $O(n)$ time for $get()$, $addAtIndex()$, $deleteAtIndex()$.
- Space complexity: $O(n)$

## 4. Doubly Linked List (Optimal)

### Intuition

This optimization improves traversal time by choosing the shorter path. For indices in the first half of the list, we traverse forward from the head. For indices in the second half, we traverse backward from the tail. The `getPrev(index)` helper returns the predecessor node using this bidirectional approach, cutting worst-case traversal roughly in half on average.

### Algorithm

1. **Initialization:** Create dummy head and tail nodes linked to each other. Set size to 0.
2. **getPrev(index):** If `index <= size / 2`, traverse forward from head for `index` steps. Otherwise, traverse backward from tail for `size - index + 1` steps. Return the predecessor node.
3. **get(index):** If out of bounds, return -1. Call `getPrev(index)` and return the value of its next node.
4. **addAtHead(val):** Call `addAtIndex(0, val)`.
5. **addAtTail(val):** Call `addAtIndex(size, val)`.
6. **addAtIndex(index, val):** If index is greater than size, return. Use `getPrev(index)` to find the predecessor, create the new node, and wire it between the predecessor and its current next. Increment size.
7. **deleteAtIndex(index):** If out of bounds, return. Use `getPrev(index)` to find the predecessor, then bypass the target node by linking predecessor directly to the node after the target. Decrement size.

::tabs-start

```python
class ListNode:
    def __init__(self, val=0, next=None, prev=None):
        self.val = val
        self.next = next
        self.prev = prev

class MyLinkedList:
    def __init__(self):
        self.head = ListNode(0)
        self.tail = ListNode(0)
        self.head.next = self.tail
        self.tail.prev = self.head
        self.size = 0

    def getPrev(self, index: int) -> ListNode:
        if index <= self.size // 2:
            cur = self.head
            for _ in range(index):
                cur = cur.next
        else:
            cur = self.tail
            for _ in range(self.size - index + 1):
                cur = cur.prev
        return cur

    def get(self, index: int) -> int:
        if index >= self.size:
            return -1
        return self.getPrev(index).next.val

    def addAtHead(self, val: int) -> None:
        self.addAtIndex(0, val)

    def addAtTail(self, val: int) -> None:
        self.addAtIndex(self.size, val)

    def addAtIndex(self, index: int, val: int) -> None:
        if index > self.size:
            return
        node = ListNode(val)
        prev = self.getPrev(index)
        next = prev.next
        prev.next = node
        node.prev = prev
        node.next = next
        next.prev = node
        self.size += 1

    def deleteAtIndex(self, index: int) -> None:
        if index >= self.size:
            return
        prev = self.getPrev(index)
        cur = prev.next
        next = cur.next
        prev.next = next
        next.prev = prev
        self.size -= 1
```

```java
class ListNode {
    int val;
    ListNode next;
    ListNode prev;

    ListNode(int val) {
        this(val, null, null);
    }

    ListNode(int val, ListNode next, ListNode prev) {
        this.val = val;
        this.next = next;
        this.prev = prev;
    }
}

public class MyLinkedList {
    ListNode head;
    ListNode tail;
    int size;

    public MyLinkedList() {
        head = new ListNode(0);
        tail = new ListNode(0);
        head.next = tail;
        tail.prev = head;
        size = 0;
    }

    private ListNode getPrev(int index) {
        if (index <= size / 2) {
            ListNode cur = head;
            for (int i = 0; i < index; i++) {
                cur = cur.next;
            }
            return cur;
        } else {
            ListNode cur = tail;
            for (int i = 0; i < size - index + 1; i++) {
                cur = cur.prev;
            }
            return cur;
        }
    }

    public int get(int index) {
        if (index >= size) return -1;
        return getPrev(index).next.val;
    }

    public void addAtHead(int val) {
        addAtIndex(0, val);
    }

    public void addAtTail(int val) {
        addAtIndex(size, val);
    }

    public void addAtIndex(int index, int val) {
        if (index > size) return;
        ListNode node = new ListNode(val);
        ListNode prev = getPrev(index);
        ListNode next = prev.next;
        prev.next = node;
        node.prev = prev;
        node.next = next;
        next.prev = node;
        size++;
    }

    public void deleteAtIndex(int index) {
        if (index >= size) return;
        ListNode prev = getPrev(index);
        ListNode cur = prev.next;
        ListNode next = cur.next;
        prev.next = next;
        next.prev = prev;
        size--;
    }
}
```

```typescript
class ListNode {
  val: number;
  next: ListNode | null;
  prev: ListNode | null;

  /**
   * @constructor
   * @param {number}
   * @param {ListNode|null}
   * @param {ListNode|null}
   */
  constructor(val: number = 0, next: ListNode | null = null, prev: ListNode | null = null) {
    this.val = val;
    this.next = next;
    this.prev = prev;
  }
}

class MyLinkedList {
  private head: ListNode;
  private tail: ListNode;
  private size: number;

  constructor() {
    this.head = new ListNode(0);
    this.tail = new ListNode(0);
    this.head.next = this.tail;
    this.tail.prev = this.head;
    this.size = 0;
  }

  /**
   * @param {number} index
   * @return {ListNode}
   */
  getPrev(index: number): ListNode {
    let cur: ListNode;
    if (index <= this.size / 2) {
      cur = this.head;
      for (let i = 0; i < index; i++) {
        cur = cur.next!;
      }
    } else {
      cur = this.tail;
      for (let i = 0; i < this.size - index + 1; i++) {
        cur = cur.prev!;
      }
    }
    return cur;
  }

  /**
   * @param {number} index
   * @return {number}
   */
  get(index: number): number {
    if (index >= this.size) {
      return -1;
    }
    return this.getPrev(index).next!.val;
  }

  /**
   * @param {number} val
   * @return {void}
   */
  addAtHead(val: number): void {
    this.addAtIndex(0, val);
  }

  /**
   * @param {number} val
   * @return {void}
   */
  addAtTail(val: number): void {
    this.addAtIndex(this.size, val);
  }

  /**
   * @param {number} index
   * @param {number} val
   * @return {void}
   */
  addAtIndex(index: number, val: number): void {
    if (index > this.size) {
      return;
    }
    const node = new ListNode(val);
    const prev = this.getPrev(index);
    const next = prev.next!;
    prev.next = node;
    node.prev = prev;
    node.next = next;
    next.prev = node;
    this.size++;
  }

  /**
   * @param {number} index
   * @return {void}
   */
  deleteAtIndex(index: number): void {
    if (index >= this.size) {
      return;
    }
    const prev = this.getPrev(index);
    const cur = prev.next!;
    const next = cur.next!;
    prev.next = next;
    next.prev = prev;
    this.size--;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for $addAtHead()$, $addAtTail()$.
  - $O(n)$ time for $get()$, $addAtIndex()$, $deleteAtIndex()$.
- Space complexity: $O(n)$

## Common Pitfalls

### Using Wrong Bound Check for addAtIndex vs deleteAtIndex

The `addAtIndex` allows inserting at position `size` (appending), but `deleteAtIndex` does not allow deleting at position `size`. Using the same condition for both causes bugs.

```python
# addAtIndex: index == size is valid (append)
def addAtIndex(self, index: int, val: int) -> None:
    if index > self.size:  # Note: > not >=
        return

# deleteAtIndex: index == size is invalid
def deleteAtIndex(self, index: int) -> None:
    if index >= self.size:  # Note: >= not >
        return
```

### Forgetting to Update Size

Every insertion must increment size and every deletion must decrement it. Forgetting this causes subsequent operations to use stale bounds, leading to crashes or incorrect behavior.

```python
# Wrong: forgot to update size
def addAtHead(self, val: int) -> None:
    node = ListNode(val)
    node.next = self.head.next
    self.head.next = node
    # Missing: self.size += 1

# Correct
def addAtHead(self, val: int) -> None:
    node = ListNode(val)
    node.next = self.head.next
    self.head.next = node
    self.size += 1
```

### Incorrect Pointer Order When Inserting

When inserting a node, you must set the new node's `next` pointer before updating the previous node's `next`. Reversing this order loses the reference to the rest of the list.

```python
# Wrong: loses reference to rest of list
prev.next = node
node.next = prev.next  # node.next now points to itself!

# Correct: set new node's next first
node.next = prev.next
prev.next = node
```
