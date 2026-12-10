## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Doubly Linked Lists** - Implementing nodes with prev/next pointers for O(1) insertion and removal from both ends
- **Hash Maps** - Using dictionaries for O(1) key-to-node lookup to enable fast cache access
- **Data Structure Design** - Combining multiple data structures (hash map + linked list) to achieve desired time complexity for all operations

## 1. Brute Force

### Intuition

We store all `(key, value)` pairs in a list.  
To follow **LRU (Least Recently Used)** behavior:

- Whenever we **access** a key, we move it to the **end** of the list (most recently used).
- When inserting a new key:
  - If the key already exists → update its value and move it to the end.
  - If the cache is full → remove the **first** element (least recently used).
  - Then add the new key at the end.

### Algorithm

1. **Initialization**
   - Store the cache as a list.
   - Store the capacity.

2. **`get(key)`**
   - Loop through the list to find the key.
   - If found:
     - Remove it from its current position.
     - Append it to the end (mark as recently used).
     - Return its value.
   - If not found, return `-1`.

3. **`put(key, value)`**
   - Look for the key in the list.
     - If found:
       - Remove it.
       - Update the value.
       - Append it to the end.
       - Return.
   - If not found:
     - If the cache is full, remove the **first** element.
     - Append `[key, value]` to the end.

::tabs-start

```python
class LRUCache:

    def __init__(self, capacity: int):
        self.cache = []
        self.capacity = capacity

    def get(self, key: int) -> int:
        for i in range(len(self.cache)):
            if self.cache[i][0] == key:
                tmp = self.cache.pop(i)
                self.cache.append(tmp)
                return tmp[1]
        return -1

    def put(self, key: int, value: int) -> None:
        for i in range(len(self.cache)):
            if self.cache[i][0] == key:
                tmp = self.cache.pop(i)
                tmp[1] = value
                self.cache.append(tmp)
                return

        if self.capacity == len(self.cache):
            self.cache.pop(0)

        self.cache.append([key, value])
```

```java
public class LRUCache {

    private ArrayList<int[]> cache;
    private int capacity;

    public LRUCache(int capacity) {
        this.cache = new ArrayList<>();
        this.capacity = capacity;
    }

    public int get(int key) {
        for (int i = 0; i < cache.size(); i++) {
            if (cache.get(i)[0] == key) {
                int[] tmp = cache.remove(i);
                cache.add(tmp);
                return tmp[1];
            }
        }
        return -1;
    }

    public void put(int key, int value) {
        for (int i = 0; i < cache.size(); i++) {
            if (cache.get(i)[0] == key) {
                int[] tmp = cache.remove(i);
                tmp[1] = value;
                cache.add(tmp);
                return;
            }
        }

        if (capacity == cache.size()) {
            cache.remove(0);
        }

        cache.add(new int[]{key, value});
    }
}
```

```typescript
class LRUCache {
  private cache: number[][];
  private capacity: number;

  /**
   * @param {number} capacity
   */
  constructor(capacity: number) {
    this.cache = [];
    this.capacity = capacity;
  }

  /**
   * @param {number} key
   * @return {number}
   */
  get(key: number): number {
    for (let i = 0; i < this.cache.length; i++) {
      if (this.cache[i][0] === key) {
        let tmp = this.cache.splice(i, 1)[0];
        this.cache.push(tmp);
        return tmp[1];
      }
    }
    return -1;
  }

  /**
   * @param {number} key
   * @param {number} value
   * @return {void}
   */
  put(key: number, value: number): void {
    for (let i = 0; i < this.cache.length; i++) {
      if (this.cache[i][0] === key) {
        this.cache.splice(i, 1);
        this.cache.push([key, value]);
        return;
      }
    }

    if (this.cache.length === this.capacity) {
      this.cache.shift();
    }

    this.cache.push([key, value]);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ for each $put()$ and $get()$ operation.
- Space complexity: $O(n)$

## 2. Doubly Linked List

### Intuition

We want all operations to be **O(1)** while still following **LRU (Least Recently Used)** rules.

To do that, we combine:

1. **Hash Map** -> quickly find a node by its key in O(1).
2. **Doubly Linked List** -> quickly move nodes to the **most recently used** position and remove the **least recently used** node from the other end in O(1).

We keep:

- The **most recently used** node near the **`right`** side.
- The **least recently used** node near the **`left`** side.

Whenever we:

- **Get** a key: move that node to the `right` (most recently used).
- **Put** a key:
  - If it exists: update value and move it to the `right`.
  - If it's new:
    - If at capacity: remove the leftmost real node (LRU).
    - Insert the new node at the `right`.

Dummy `left` and `right` nodes make insert/remove logic cleaner.

### Algorithm

1. **Data Structures**
   - A hash map `cache` that maps `key -> node`.
   - A doubly linked list with:
     - `left` dummy: before the least recently used node.
     - `right` dummy: after the most recently used node.

2. **Helper: `remove(node)`**
   - Unlink `node` from the list by connecting its `prev` and `next` nodes.

3. **Helper: `insert(node)`**
   - Insert `node` just before `right` (mark as most recently used).

4. **`get(key)`**
   - If `key` not in `cache`, return `-1`.
   - Otherwise:
     - Remove its node from the list.
     - Insert it again near `right` (mark as recently used).
     - Return the node's value.

5. **`put(key, value)`**
   - If `key` already exists:
     - Remove its old node from the list.
   - Create or update the node and store it in `cache[key]`.
   - Insert the node near `right`.
   - If `len(cache) > capacity`:
     - Take the node right after `left` (this is LRU).
     - Remove it from the list.
     - Delete its key from the hash map.

This way, both `get` and `put` run in **O(1)** time, and the LRU policy is always maintained.

::tabs-start

```python
class Node:
    def __init__(self, key, val):
        self.key, self.val = key, val
        self.prev = self.next = None

class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity
        self.cache = {}  # map key to node

        self.left, self.right = Node(0, 0), Node(0, 0)
        self.left.next, self.right.prev = self.right, self.left

    def remove(self, node):
        prev, nxt = node.prev, node.next
        prev.next, nxt.prev = nxt, prev

    def insert(self, node):
        prev, nxt = self.right.prev, self.right
        prev.next = nxt.prev = node
        node.next, node.prev = nxt, prev

    def get(self, key: int) -> int:
        if key in self.cache:
            self.remove(self.cache[key])
            self.insert(self.cache[key])
            return self.cache[key].val
        return -1

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.remove(self.cache[key])
        self.cache[key] = Node(key, value)
        self.insert(self.cache[key])

        if len(self.cache) > self.cap:
            lru = self.left.next
            self.remove(lru)
            del self.cache[lru.key]
```

```java
public class Node {
    int key;
    int val;
    Node prev;
    Node next;

    public Node(int key, int val) {
        this.key = key;
        this.val = val;
        this.prev = null;
        this.next = null;
    }
}

public class LRUCache {

    private int cap;
    private HashMap<Integer, Node> cache;
    private Node left;
    private Node right;

    public LRUCache(int capacity) {
        this.cap = capacity;
        this.cache = new HashMap<>();
        this.left = new Node(0, 0);
        this.right = new Node(0, 0);
        this.left.next = this.right;
        this.right.prev = this.left;
    }

    private void remove(Node node) {
        Node prev = node.prev;
        Node nxt = node.next;
        prev.next = nxt;
        nxt.prev = prev;
    }

    private void insert(Node node) {
        Node prev = this.right.prev;
        prev.next = node;
        node.prev = prev;
        node.next = this.right;
        this.right.prev = node;
    }

    public int get(int key) {
        if (cache.containsKey(key)) {
            Node node = cache.get(key);
            remove(node);
            insert(node);
            return node.val;
        }
        return -1;
    }

    public void put(int key, int value) {
        if (cache.containsKey(key)) {
            remove(cache.get(key));
        }
        Node newNode = new Node(key, value);
        cache.put(key, newNode);
        insert(newNode);

        if (cache.size() > cap) {
            Node lru = this.left.next;
            remove(lru);
            cache.remove(lru.key);
        }
    }
}
```

```typescript
class Node {
  key: number;
  val: number;
  prev: Node | null;
  next: Node | null;

  /**
   * @param {number} key
   * @param {number} val
   */
  constructor(key: number, val: number) {
    this.key = key;
    this.val = val;
    this.prev = null;
    this.next = null;
  }
}

class LRUCache {
  private cap: number;
  private cache: Map<number, Node>;
  private left: Node;
  private right: Node;

  /**
   * @param {number} capacity
   */
  constructor(capacity: number) {
    this.cap = capacity;
    this.cache = new Map();
    this.left = new Node(0, 0);
    this.right = new Node(0, 0);
    this.left.next = this.right;
    this.right.prev = this.left;
  }

  /**
   * @param {Node} node
   */
  remove(node: Node): void {
    const prev = node.prev!;
    const nxt = node.next!;
    prev.next = nxt;
    nxt.prev = prev;
  }

  /**
   * @param {Node} node
   */
  insert(node: Node): void {
    const prev = this.right.prev!;
    prev.next = node;
    node.prev = prev;
    node.next = this.right;
    this.right.prev = node;
  }

  /**
   * @param {number} key
   * @return {number}
   */
  get(key: number): number {
    if (this.cache.has(key)) {
      const node = this.cache.get(key)!;
      this.remove(node);
      this.insert(node);
      return node.val;
    }
    return -1;
  }

  /**
   * @param {number} key
   * @param {number} value
   * @return {void}
   */
  put(key: number, value: number): void {
    if (this.cache.has(key)) {
      this.remove(this.cache.get(key)!);
    }
    const newNode = new Node(key, value);
    this.cache.set(key, newNode);
    this.insert(newNode);

    if (this.cache.size > this.cap) {
      const lru = this.left.next!;
      this.remove(lru);
      this.cache.delete(lru.key);
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for each $put()$ and $get()$ operation.
- Space complexity: $O(n)$

## 3. Built-In Data Structure

### Intuition

Many languages provide a **built-in ordered map / dictionary** that:

- Stores key–value pairs
- Keeps track of the **order** in which keys were inserted or recently updated

This is perfect for an LRU cache:

- When we **access** a key (`get` or `put`), we mark it as **most recently used** by moving it to the "end" of the order.
- When the cache exceeds capacity, we remove the key that is at the **front** of the order (the least recently used).

So the ordered map itself handles:

- Fast lookups (like a normal hash map)
- Fast updates of usage order (moving keys to the end)
- Fast removal of the least recently used key (from the front)

This gives a clean and concise LRU implementation using library support.

### Algorithm

1. **Initialization**
   - Create an ordered map `cache`.
   - Store the maximum capacity `cap`.

2. **`get(key)`**
   - If `key` is not in `cache`, return `-1`.
   - Otherwise:
     - Move `key` to the "most recent" position in the ordered map.
     - Return the associated value.

3. **`put(key, value)`**
   - If `key` is already in `cache`:
     - Update its value.
     - Move `key` to the "most recent" position.
   - If `key` is not in `cache`:
     - Insert `(key, value)` into `cache` at the "most recent" position.
   - If the size of `cache` is now greater than `cap`:
     - Remove the **least recently used** key (the one at the "oldest" position in the ordered map).

This uses the built-in ordered map to achieve LRU behavior with **O(1)** average time for both `get` and `put`.

::tabs-start

```python
class LRUCache:

    def __init__(self, capacity: int):
        self.cache = OrderedDict()
        self.cap = capacity

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        self.cache.move_to_end(key)
        return self.cache[key]

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.move_to_end(key)
        self.cache[key] = value

        if len(self.cache) > self.cap:
            self.cache.popitem(last=False)
```

```java
public class LRUCache {
    private final Map<Integer, Integer> cache;
    private final int capacity;

    public LRUCache(int capacity) {
        this.capacity = capacity;
        this.cache = new LinkedHashMap<>(capacity, 0.75f, true) {
            protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {
                return size() > LRUCache.this.capacity;
            }
        };
    }

    public int get(int key) {
        return cache.getOrDefault(key, -1);
    }

    public void put(int key, int value) {
        cache.put(key, value);
    }
}
```

```typescript
class LRUCache {
  private cache: Map<number, number>;
  private capacity: number;

  /**
   * @param {number} capacity
   */
  constructor(capacity: number) {
    this.cache = new Map();
    this.capacity = capacity;
  }

  /**
   * @param {number} key
   * @return {number}
   */
  get(key: number): number {
    if (!this.cache.has(key)) return -1;
    const value = this.cache.get(key)!;
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  /**
   * @param {number} key
   * @param {number} value
   * @return {void}
   */
  put(key: number, value: number): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size === this.capacity) {
      const firstKey = this.cache.keys().next().value!;
      this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for each $put()$ and $get()$ operation.
- Space complexity: $O(n)$

> Note: Rust's standard library does not provide an $O(1)$ ordered hash map, so the Rust `Vec`-based implementation above runs in $O(n)$ time per operation. Use the Doubly Linked List approach above for $O(1)$ time in Rust.

## Common Pitfalls

### Forgetting to Update on Get Operations

A critical LRU requirement is that `get()` operations also update recency. Many implementations correctly update order on `put()` but forget that accessing a key via `get()` should also move it to the most recently used position. This breaks the LRU invariant and causes wrong evictions.

### Incorrect Doubly Linked List Pointer Updates

When implementing the doubly linked list approach, pointer manipulation errors are common. When removing a node, you must update both `prev.next` and `next.prev`. When inserting, you must update four pointers: the new node's `prev` and `next`, plus the adjacent nodes' pointers. Missing any of these updates corrupts the list structure.

### Not Storing Keys in List Nodes

When evicting the least recently used item, you need to remove it from both the linked list and the hash map. If your list nodes only store values (not keys), you cannot efficiently find and remove the corresponding hash map entry. Always store the key in each list node to enable O(1) eviction.
