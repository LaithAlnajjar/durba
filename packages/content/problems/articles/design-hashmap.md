## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Functions** - Understanding how keys map to indices via modulo operations
- **Linked Lists** - Implementing node-based structures for collision handling (chaining)
- **Arrays** - Using direct addressing with fixed-size arrays

## 1. Array

### Intuition

Since keys are constrained to the range [0, 1000000], we can use direct addressing. We allocate an array where the index represents the key and the value at that index is the stored value. We use -1 to indicate that a key is not present. This gives O(1) time for all operations at the cost of fixed memory usage regardless of how many keys are actually stored.

### Algorithm

1. Initialize an array of size `1000001` with all values set to `-1`.
2. For `put(key, value)`: Set `map[key] = value`.
3. For `get(key)`: Return `map[key]` (returns `-1` if the key was never set or was removed).
4. For `remove(key)`: Set `map[key] = -1`.

::tabs-start

```python
class MyHashMap:

    def __init__(self):
        self.map = [-1] * 1000001

    def put(self, key: int, value: int) -> None:
        self.map[key] = value

    def get(self, key: int) -> int:
        return self.map[key]

    def remove(self, key: int) -> None:
        self.map[key] = -1
```

```java
public class MyHashMap {
    private int[] map;

    public MyHashMap() {
        map = new int[1000001];
        Arrays.fill(map, -1);
    }

    public void put(int key, int value) {
        map[key] = value;
    }

    public int get(int key) {
        return map[key];
    }

    public void remove(int key) {
        map[key] = -1;
    }
}
```

```typescript
class MyHashMap {
  private map: number[];

  constructor() {
    this.map = new Array(1000001).fill(-1);
  }

  /**
   * @param {number} key
   * @param {number} value
   * @return {void}
   */
  put(key: number, value: number): void {
    this.map[key] = value;
  }

  /**
   * @param {number} key
   * @return {number}
   */
  get(key: number): number {
    return this.map[key];
  }

  /**
   * @param {number} key
   * @return {void}
   */
  remove(key: number): void {
    this.map[key] = -1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for each function call.
- Space complexity: $O(1000000)$ since the key is in the range $[0, 1000000]$.

## 2. Linked List

### Intuition

To reduce memory usage, we use a hash table with separate chaining. We create an array of buckets (smaller than the key range) and use a hash function (key modulo bucket count) to determine which bucket a key belongs to. Each bucket is a linked list that stores key-value pairs. This handles collisions by chaining multiple entries in the same bucket.

### Algorithm

1. Initialize an array of `1000` buckets, each containing a dummy head node for a linked list.
2. Define `hash(key)` as `key % 1000`.
3. For `put(key, value)`: Traverse the linked list at `hash(key)`. If a node with the matching key exists, update its value. Otherwise, append a new node with the key-value pair.
4. For `get(key)`: Traverse the linked list at `hash(key)`. If a node with the matching key is found, return its value. Otherwise, return `-1`.
5. For `remove(key)`: Traverse the linked list at `hash(key)`. If a node with the matching key is found, remove it by updating the previous node's `next` pointer.

::tabs-start

```python
class ListNode:
    def __init__(self, key = -1, val = -1, next = None):
        self.key = key
        self.val = val
        self.next = next

class MyHashMap:

    def __init__(self):
        self.map = [ListNode() for _ in range(1000)]

    def hash(self, key: int) -> int:
        return key % len(self.map)

    def put(self, key: int, value: int) -> None:
        cur = self.map[self.hash(key)]
        while cur.next:
            if cur.next.key == key:
                cur.next.val = value
                return
            cur = cur.next
        cur.next = ListNode(key, value)

    def get(self, key: int) -> int:
        cur = self.map[self.hash(key)].next
        while cur:
            if cur.key == key:
                return cur.val
            cur = cur.next
        return -1

    def remove(self, key: int) -> None:
        cur = self.map[self.hash(key)]
        while cur.next:
            if cur.next.key == key:
                cur.next = cur.next.next
                return
            cur = cur.next
```

```java
class ListNode {
    int key, val;
    ListNode next;

    public ListNode(int key, int val, ListNode next) {
        this.key = key;
        this.val = val;
        this.next = next;
    }

    public ListNode() {
        this(-1, -1, null);
    }
}

public class MyHashMap {
    private ListNode[] map;

    public MyHashMap() {
        map = new ListNode[1000];
        for (int i = 0; i < 1000; i++) {
            map[i] = new ListNode();
        }
    }

    private int hash(int key) {
        return key % map.length;
    }

    public void put(int key, int value) {
        ListNode cur = map[hash(key)];
        while (cur.next != null) {
            if (cur.next.key == key) {
                cur.next.val = value;
                return;
            }
            cur = cur.next;
        }
        cur.next = new ListNode(key, value, null);
    }

    public int get(int key) {
        ListNode cur = map[hash(key)].next;
        while (cur != null) {
            if (cur.key == key) {
                return cur.val;
            }
            cur = cur.next;
        }
        return -1;
    }

    public void remove(int key) {
        ListNode cur = map[hash(key)];
        while (cur.next != null) {
            if (cur.next.key == key) {
                cur.next = cur.next.next;
                return;
            }
            cur = cur.next;
        }
    }
}
```

```typescript
class ListNode {
  key: number;
  val: number;
  next: ListNode | null;

  /**
   * @param {number} key
   * @param {number} val
   * @param {ListNode} next
   */
  constructor(key: number = -1, val: number = -1, next: ListNode | null = null) {
    this.key = key;
    this.val = val;
    this.next = next;
  }
}

class MyHashMap {
  private map: ListNode[];

  constructor() {
    this.map = Array.from({ length: 1000 }, () => new ListNode());
  }

  /**
   * @param {number} key
   * @return {number}
   */
  hash(key: number): number {
    return key % this.map.length;
  }

  /**
   * @param {number} key
   * @param {number} value
   * @return {void}
   */
  put(key: number, value: number): void {
    let cur = this.map[this.hash(key)];
    while (cur.next) {
      if (cur.next.key === key) {
        cur.next.val = value;
        return;
      }
      cur = cur.next;
    }
    cur.next = new ListNode(key, value);
  }

  /**
   * @param {number} key
   * @return {number}
   */
  get(key: number): number {
    let cur = this.map[this.hash(key)].next;
    while (cur) {
      if (cur.key === key) {
        return cur.val;
      }
      cur = cur.next;
    }
    return -1;
  }

  /**
   * @param {number} key
   * @return {void}
   */
  remove(key: number): void {
    let cur = this.map[this.hash(key)];
    while (cur.next) {
      if (cur.next.key === key) {
        cur.next = cur.next.next;
        return;
      }
      cur = cur.next;
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\frac{n}{k})$ for each function call.
- Space complexity: $O(k + m)$

> Where $n$ is the number of keys, $k$ is the size of the map ($1000$) and $m$ is the number of unique keys.

## Common Pitfalls

### Not Updating Existing Keys on Put

When a key already exists, `put()` should update its value rather than adding a duplicate entry.

```python
# Wrong - creates duplicate entries
def put(self, key: int, value: int) -> None:
    cur = self.map[self.hash(key)]
    while cur.next:
        cur = cur.next
    cur.next = ListNode(key, value)  # Always adds new node!

# Correct - update if exists, otherwise add
def put(self, key: int, value: int) -> None:
    cur = self.map[self.hash(key)]
    while cur.next:
        if cur.next.key == key:
            cur.next.val = value  # Update existing
            return
        cur = cur.next
    cur.next = ListNode(key, value)  # Add new
```

### Traversing from Dummy Node in Get

When getting a value, start from `dummy.next` (actual first element), not the dummy head itself.

```python
# Wrong - checks dummy node's key
def get(self, key: int) -> int:
    cur = self.map[self.hash(key)]  # Starts at dummy
    while cur:
        if cur.key == key:  # Dummy has key=-1, might match!
            return cur.val
        cur = cur.next
    return -1

# Correct - skip dummy node
def get(self, key: int) -> int:
    cur = self.map[self.hash(key)].next  # Start after dummy
    while cur:
        if cur.key == key:
            return cur.val
        cur = cur.next
    return -1
```
