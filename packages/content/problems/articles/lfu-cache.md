## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Maps** - O(1) key-value lookups for storing cache entries
- **Doubly Linked Lists** - O(1) insertion and deletion for maintaining element order
- **LRU Cache Concept** - Understanding eviction based on recency (this problem extends it with frequency)
- **Cache Design Patterns** - Combining multiple data structures for efficient operations

## 1. Brute Force

### Intuition

An LFU (Least Frequently Used) cache evicts the element that has been accessed the fewest times. When there's a tie in frequency, we evict the least recently used among them. The simplest approach stores each key's value, frequency, and a timestamp. On eviction, we scan all entries to find the one with the minimum frequency (and earliest timestamp for ties).

### Algorithm

1. Store each cache entry as `[value, frequency, timestamp]` in a hash map.
2. For `get(key)`: if the key exists, increment its frequency, update its timestamp, and return the value. Otherwise return `-1`.
3. For `put(key, value)`: if the key exists, update its value, increment frequency, and update timestamp.
4. If inserting a new key and the cache is full, scan all entries to find the one with the lowest frequency. Among entries with the same frequency, pick the one with the smallest timestamp. Remove it.
5. Insert the new key with frequency `1` and the current timestamp.

::tabs-start

```python
class LFUCache:

    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache = {}  # key -> [value, frequency, timestamp]
        self.timestamp = 0

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1

        self.cache[key][1] += 1
        self.timestamp += 1
        self.cache[key][2] = self.timestamp
        return self.cache[key][0]

    def put(self, key: int, value: int) -> None:
        if self.capacity <= 0:
            return

        self.timestamp += 1
        if key in self.cache:
            self.cache[key][0] = value
            self.cache[key][1] += 1
            self.cache[key][2] = self.timestamp
            return

        if len(self.cache) >= self.capacity:
            min_freq = float('inf')
            min_timestamp = float('inf')
            lfu_key = None

            for k, (_, freq, ts) in self.cache.items():
                if freq < min_freq or (freq == min_freq and ts < min_timestamp):
                    min_freq = freq
                    min_timestamp = ts
                    lfu_key = k
            if lfu_key is not None:
                del self.cache[lfu_key]

        self.cache[key] = [value, 1, self.timestamp]
```

```java
class Node {
    int value, freq, timestamp;

    Node(int value, int freq, int timestamp) {
        this.value = value;
        this.freq = freq;
        this.timestamp = timestamp;
    }
}

public class LFUCache {

    private int capacity, timestamp;
    private Map<Integer, Node> cache;

    public LFUCache(int capacity) {
        this.capacity = capacity;
        this.timestamp = 0;
        this.cache = new HashMap<>();
    }

    public int get(int key) {
        if (!cache.containsKey(key)) return -1;

        Node node = cache.get(key);
        node.freq++;
        node.timestamp = ++timestamp;
        return node.value;
    }

    public void put(int key, int value) {
        if (capacity <= 0) return;

        timestamp++;
        if (cache.containsKey(key)) {
            Node node = cache.get(key);
            node.value = value;
            node.freq++;
            node.timestamp = timestamp;
            return;
        }

        if (cache.size() >= capacity) {
            int minFreq = Integer.MAX_VALUE, minTimestamp = Integer.MAX_VALUE, lfuKey = -1;

            for (Map.Entry<Integer, Node> entry : cache.entrySet()) {
                Node node = entry.getValue();
                if (node.freq < minFreq || (node.freq == minFreq && node.timestamp < minTimestamp)) {
                    minFreq = node.freq;
                    minTimestamp = node.timestamp;
                    lfuKey = entry.getKey();
                }
            }

            cache.remove(lfuKey);
        }

        cache.put(key, new Node(value, 1, timestamp));
    }
}
```

```typescript
interface CacheNode {
  value: number;
  freq: number;
  timestamp: number;
}

class LFUCache {
  private capacity: number;
  private timestamp: number;
  private cache: Map<number, CacheNode>;

  /**
   * @param {number} capacity
   */
  constructor(capacity: number) {
    this.capacity = capacity;
    this.timestamp = 0;
    this.cache = new Map();
  }

  /**
   * @param {number} key
   * @return {number}
   */
  get(key: number): number {
    if (!this.cache.has(key)) return -1;

    const node = this.cache.get(key)!;
    node.freq++;
    node.timestamp = ++this.timestamp;
    return node.value;
  }

  /**
   * @param {number} key
   * @param {number} value
   * @return {void}
   */
  put(key: number, value: number): void {
    if (this.capacity <= 0) return;

    this.timestamp++;
    if (this.cache.has(key)) {
      const node = this.cache.get(key)!;
      node.value = value;
      node.freq++;
      node.timestamp = this.timestamp;
      return;
    }

    if (this.cache.size >= this.capacity) {
      let minFreq = Infinity,
        minTimestamp = Infinity,
        lfuKey: number | null = null;

      for (const [k, node] of this.cache.entries()) {
        if (node.freq < minFreq || (node.freq === minFreq && node.timestamp < minTimestamp)) {
          minFreq = node.freq;
          minTimestamp = node.timestamp;
          lfuKey = k;
        }
      }

      if (lfuKey !== null) this.cache.delete(lfuKey);
    }

    this.cache.set(key, { value, freq: 1, timestamp: this.timestamp });
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for each $get()$ function call.
  - $O(n)$ time for each $put()$ function call.
- Space complexity: $O(n)$

## 2. Doubly Linked List

### Intuition

To achieve O(1) operations, we need fast access to a key's current node and to the least recently used node inside each frequency group. We use a hash map from frequency to a doubly linked list of cache nodes, and a separate key-to-node map for direct access. Each linked list maintains recency order within one frequency bucket, so the head is the eviction candidate for ties. We also track the current minimum frequency to quickly find which list to evict from.

### Algorithm

1. Maintain a `nodeMap` (or equivalent key-to-node lookup) and a `listMap` (frequency to doubly linked list of nodes).
2. Track `lfuCount`, the current minimum frequency in the cache.
3. For `get(key)`: if the key exists, move it from its current frequency list to the next frequency list, update the frequency, and adjust `lfuCount` if needed.
4. For `put(key, value)`: if the key exists, update its value and treat it like a `get` operation. If inserting a new key and at capacity, pop the leftmost (oldest) element from the `lfuCount` list.
5. Insert the new key into frequency-1 list and set `lfuCount` to `1`.

::tabs-start

```python
class ListNode:

    def __init__(self, key, val):
        self.key = key
        self.val = val
        self.freq = 1
        self.prev = None
        self.next = None

class LinkedList:

    def __init__(self):
        self.left = ListNode(0, 0)
        self.right = ListNode(0, 0)
        self.left.next = self.right
        self.right.prev = self.left
        self.size = 0

    def length(self):
        return self.size

    def pushRight(self, node):
        prev = self.right.prev
        prev.next = node
        node.prev = prev
        node.next = self.right
        self.right.prev = node
        self.size += 1

    def pop(self, node):
        prev, next = node.prev, node.next
        prev.next = next
        next.prev = prev
        node.prev = None
        node.next = None
        self.size -= 1

    def popLeft(self):
        if self.length() == 0:
            return None
        node = self.left.next
        self.pop(node)
        return node

class LFUCache:

    def __init__(self, capacity: int):
        self.cap = capacity
        self.lfuCnt = 0
        self.nodeMap = {} # Map key -> node
        # Map frequency -> linkedlist of nodes
        self.listMap = defaultdict(LinkedList)

    def counter(self, node):
        cnt = node.freq
        self.listMap[cnt].pop(node)

        if cnt == self.lfuCnt and self.listMap[cnt].length() == 0:
            self.lfuCnt += 1

        node.freq += 1
        self.listMap[node.freq].pushRight(node)

    def get(self, key: int) -> int:
        if key not in self.nodeMap:
            return -1
        node = self.nodeMap[key]
        self.counter(node)
        return node.val

    def put(self, key: int, value: int) -> None:
        if self.cap == 0:
            return

        if key in self.nodeMap:
            node = self.nodeMap[key]
            node.val = value
            self.counter(node)
            return

        if len(self.nodeMap) == self.cap:
            node = self.listMap[self.lfuCnt].popLeft()
            self.nodeMap.pop(node.key)

        node = ListNode(key, value)
        self.nodeMap[key] = node
        self.listMap[1].pushRight(node)
        self.lfuCnt = 1
```

```java
class ListNode {
    int key, val, freq;
    ListNode prev, next;

    ListNode(int key, int val) {
        this.key = key;
        this.val = val;
        this.freq = 1;
    }
}

class DoublyLinkedList {
    private ListNode left, right;
    private int size;

    DoublyLinkedList() {
        this.left = new ListNode(0, 0);
        this.right = new ListNode(0, 0);
        this.left.next = this.right;
        this.right.prev = this.left;
        this.size = 0;
    }

    public int length() {
        return size;
    }

    public void pushRight(ListNode node) {
        ListNode prev = this.right.prev;
        prev.next = node;
        node.prev = prev;
        node.next = this.right;
        this.right.prev = node;
        size++;
    }

    public void pop(ListNode node) {
        ListNode prev = node.prev, next = node.next;
        prev.next = next;
        next.prev = prev;
        node.prev = null;
        node.next = null;
        size--;
    }

    public ListNode popLeft() {
        ListNode node = this.left.next;
        pop(node);
        return node;
    }
}

public class LFUCache {
    private int capacity;
    private int lfuCount;
    private Map<Integer, ListNode> nodeMap;
    private Map<Integer, DoublyLinkedList> listMap;

    public LFUCache(int capacity) {
        this.capacity = capacity;
        this.lfuCount = 0;
        this.nodeMap = new HashMap<>();
        this.listMap = new HashMap<>();
    }

    private void counter(ListNode node) {
        int count = node.freq;
        listMap.get(count).pop(node);

        if (count == lfuCount && listMap.get(count).length() == 0) {
            lfuCount++;
        }

        node.freq++;
        listMap.putIfAbsent(node.freq, new DoublyLinkedList());
        listMap.get(node.freq).pushRight(node);
    }

    public int get(int key) {
        if (!nodeMap.containsKey(key)) {
            return -1;
        }
        ListNode node = nodeMap.get(key);
        counter(node);
        return node.val;
    }

    public void put(int key, int value) {
        if (capacity == 0) {
            return;
        }

        if (nodeMap.containsKey(key)) {
            ListNode node = nodeMap.get(key);
            node.val = value;
            counter(node);
            return;
        }

        if (nodeMap.size() == capacity) {
            ListNode toRemove = listMap.get(lfuCount).popLeft();
            nodeMap.remove(toRemove.key);
        }

        ListNode node = new ListNode(key, value);
        nodeMap.put(key, node);
        listMap.putIfAbsent(1, new DoublyLinkedList());
        listMap.get(1).pushRight(node);
        lfuCount = 1;
    }
}
```

```typescript
class ListNode {
  key: number;
  val: number;
  freq: number;
  prev: ListNode | null;
  next: ListNode | null;

  /**
   * @param {number} key
   * @param {number} val
   */
  constructor(key: number, val: number) {
    this.key = key;
    this.val = val;
    this.freq = 1;
    this.prev = null;
    this.next = null;
  }
}

class LinkedList {
  left: ListNode;
  right: ListNode;
  size: number;

  constructor() {
    this.left = new ListNode(0, 0);
    this.right = new ListNode(0, 0);
    this.left.next = this.right;
    this.right.prev = this.left;
    this.size = 0;
  }

  /**
   * @return {number}
   */
  length(): number {
    return this.size;
  }

  /**
   * @param {ListNode} node
   */
  pushRight(node: ListNode): void {
    const prev = this.right.prev!;
    prev.next = node;
    node.prev = prev;
    node.next = this.right;
    this.right.prev = node;
    this.size++;
  }

  /**
   * @param {ListNode} node
   */
  pop(node: ListNode): void {
    const prev = node.prev!;
    const next = node.next!;
    prev.next = next;
    next.prev = prev;
    node.prev = null;
    node.next = null;
    this.size--;
  }

  /**
   * @return {ListNode}
   */
  popLeft(): ListNode {
    const node = this.left.next!;
    this.pop(node);
    return node;
  }
}

class LFUCache {
  private capacity: number;
  private lfuCount: number;
  private nodeMap: Map<number, ListNode>;
  private listMap: Map<number, LinkedList>;

  /**
   * @param {number} capacity
   */
  constructor(capacity: number) {
    this.capacity = capacity;
    this.lfuCount = 0;
    this.nodeMap = new Map();
    this.listMap = new Map();
  }

  /**
   * @param {ListNode} node
   */
  counter(node: ListNode): void {
    const count = node.freq;
    this.listMap.get(count)!.pop(node);

    if (count === this.lfuCount && this.listMap.get(count)!.length() === 0) {
      this.lfuCount++;
    }

    node.freq++;
    if (!this.listMap.has(node.freq)) {
      this.listMap.set(node.freq, new LinkedList());
    }
    this.listMap.get(node.freq)!.pushRight(node);
  }

  /**
   * @param {number} key
   * @return {number}
   */
  get(key: number): number {
    if (!this.nodeMap.has(key)) {
      return -1;
    }
    const node = this.nodeMap.get(key)!;
    this.counter(node);
    return node.val;
  }

  /**
   * @param {number} key
   * @param {number} value
   */
  put(key: number, value: number): void {
    if (this.capacity === 0) return;

    if (this.nodeMap.has(key)) {
      const node = this.nodeMap.get(key)!;
      node.val = value;
      this.counter(node);
      return;
    }

    if (this.nodeMap.size === this.capacity) {
      const toRemove = this.listMap.get(this.lfuCount)!.popLeft();
      this.nodeMap.delete(toRemove.key);
    }

    const node = new ListNode(key, value);
    this.nodeMap.set(key, node);
    if (!this.listMap.has(1)) {
      this.listMap.set(1, new LinkedList());
    }
    this.listMap.get(1)!.pushRight(node);
    this.lfuCount = 1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(1)$ time for initialization.
  - $O(1)$ time for each $get()$ and $put()$ function calls.
- Space complexity: $O(n)$

## Common Pitfalls

### Not Resetting Minimum Frequency on New Insertions

When inserting a new key, the minimum frequency tracker must reflect that the new key starts at frequency 1. Failing to update `lfuCount` causes subsequent evictions to look in the wrong frequency bucket, potentially evicting the wrong item or causing errors.

### Not Incrementing Frequency on Both Get and Put

Both `get()` and `put()` (when updating an existing key) should increment the frequency. A common mistake is only incrementing on `get()`, which causes keys that are repeatedly updated but never retrieved to have artificially low frequencies and get evicted prematurely.

### Incorrect LRU Tie-Breaking Within Same Frequency

When multiple keys share the same minimum frequency, the least recently used among them should be evicted. This requires maintaining insertion order within each frequency bucket. Using a regular set or unordered structure loses this ordering and leads to incorrect evictions.

### Not Handling Zero Capacity Edge Case

When the cache capacity is 0, all `put()` operations should be no-ops since nothing can be stored. Forgetting this check causes attempts to evict from an empty cache, leading to errors or incorrect behavior.

### Failing to Move Nodes Between Frequency Lists

When a key's frequency increases, its node must be removed from the current frequency list and added to the next one. Forgetting to remove it from the old list causes the same entry to appear in multiple frequency buckets, corrupting the data structure and causing incorrect evictions.
