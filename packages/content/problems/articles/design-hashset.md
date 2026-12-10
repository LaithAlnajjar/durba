## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Functions** - Understanding how keys map to bucket indices via modulo operations
- **Linked Lists** - Implementing node-based structures for collision handling (separate chaining)
- **Binary Search Trees** - Understanding BST operations for an optimized collision resolution approach
- **Bit Manipulation** - Using bitwise operations (OR, AND, XOR) for space-efficient storage

## 1. Brute Force

### Intuition

The simplest implementation uses a dynamic array to store all keys. For each operation, we search through the array linearly. This works correctly but is inefficient since every operation requires scanning potentially all stored elements.

### Algorithm

1. Initialize an empty array `data`.
2. For `add(key)`: If the key is not already in the array, append it.
3. For `remove(key)`: If the key exists in the array, remove it.
4. For `contains(key)`: Return `true` if the key exists in the array.

::tabs-start

```python
class MyHashSet:

    def __init__(self):
        self.data = []

    def add(self, key: int) -> None:
        if key not in self.data:
            self.data.append(key)

    def remove(self, key: int) -> None:
        if key in self.data:
            self.data.remove(key)

    def contains(self, key: int) -> bool:
        return key in self.data
```

```java
public class MyHashSet {
    private List<Integer> data;

    public MyHashSet() {
        data = new ArrayList<>();
    }

    public void add(int key) {
        if (!data.contains(key)) {
            data.add(key);
        }
    }

    public void remove(int key) {
        data.remove(Integer.valueOf(key));
    }

    public boolean contains(int key) {
        return data.contains(key);
    }
}
```

```typescript
class MyHashSet {
  private data: number[];

  constructor() {
    this.data = [];
  }

  /**
   * @param {number} key
   * @return {void}
   */
  add(key: number): void {
    if (!this.data.includes(key)) {
      this.data.push(key);
    }
  }

  /**
   * @param {number} key
   * @return {void}
   */
  remove(key: number): void {
    const index = this.data.indexOf(key);
    if (index !== -1) {
      this.data.splice(index, 1);
    }
  }

  /**
   * @param {number} key
   * @return {boolean}
   */
  contains(key: number): boolean {
    return this.data.includes(key);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ for each function call.
- Space complexity: $O(n)$

## 2. Boolean Array

### Intuition

Since keys are constrained to [0, 1000000], we can use direct addressing with a boolean array. The index represents the key, and the boolean value indicates presence. This provides O(1) operations but uses fixed memory regardless of how many keys are stored.

### Algorithm

1. Initialize a boolean array of size `1000001`, all set to `false`.
2. For `add(key)`: Set `data[key] = true`.
3. For `remove(key)`: Set `data[key] = false`.
4. For `contains(key)`: Return `data[key]`.

::tabs-start

```python
class MyHashSet:

    def __init__(self):
        self.data = [False] * 1000001

    def add(self, key: int) -> None:
        self.data[key] = True

    def remove(self, key: int) -> None:
        self.data[key] = False

    def contains(self, key: int) -> bool:
        return self.data[key]
```

```java
public class MyHashSet {
    private boolean[] data;

    public MyHashSet() {
        data = new boolean[1000001];
    }

    public void add(int key) {
        data[key] = true;
    }

    public void remove(int key) {
        data[key] = false;
    }

    public boolean contains(int key) {
        return data[key];
    }
}
```

```typescript
class MyHashSet {
  private data: boolean[];

  constructor() {
    this.data = new Array(1000001).fill(false);
  }

  /**
   * @param {number} key
   * @return {void}
   */
  add(key: number): void {
    this.data[key] = true;
  }

  /**
   * @param {number} key
   * @return {void}
   */
  remove(key: number): void {
    this.data[key] = false;
  }

  /**
   * @param {number} key
   * @return {boolean}
   */
  contains(key: number): boolean {
    return this.data[key];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for each function call.
- Space complexity: $O(1000000)$ since the key is in the range $[0, 1000000]$.

## 3. Linked List

### Intuition

To reduce memory while handling collisions, we use separate chaining. An array of buckets stores linked lists, and keys are assigned to buckets using a hash function. Each operation traverses only the linked list in the relevant bucket, making average-case operations faster than the brute force approach.

### Algorithm

1. Initialize an array of `10000` buckets, each with a dummy head node.
2. Define `hash(key)` as `key % 10000`.
3. For `add(key)`: Traverse the list at `hash(key)`. If the key already exists, return. Otherwise, append a new node with the key.
4. For `remove(key)`: Traverse the list at `hash(key)`. If a node with the matching key is found, remove it by updating the previous node's `next` pointer.
5. For `contains(key)`: Traverse the list at `hash(key)`. Return `true` if the key is found, `false` otherwise.

::tabs-start

```python
class ListNode:
    def __init__(self, key: int):
        self.key = key
        self.next = None

class MyHashSet:

    def __init__(self):
        self.set = [ListNode(0) for _ in range(10**4)]

    def add(self, key: int) -> None:
        cur = self.set[key % len(self.set)]
        while cur.next:
            if cur.next.key == key:
                return
            cur = cur.next
        cur.next = ListNode(key)

    def remove(self, key: int) -> None:
        cur = self.set[key % len(self.set)]
        while cur.next:
            if cur.next.key == key:
                cur.next = cur.next.next
                return
            cur = cur.next

    def contains(self, key: int) -> bool:
        cur = self.set[key % len(self.set)]
        while cur.next:
            if cur.next.key == key:
                return True
            cur = cur.next
        return False
```

```java
public class MyHashSet {

    private static class ListNode {
        int key;
        ListNode next;

        ListNode(int key) {
            this.key = key;
        }
    }

    private final ListNode[] set;

    public MyHashSet() {
        set = new ListNode[10000];
        for (int i = 0; i < set.length; i++) {
            set[i] = new ListNode(0);
        }
    }

    public void add(int key) {
        ListNode cur = set[key % set.length];
        while (cur.next != null) {
            if (cur.next.key == key) {
                return;
            }
            cur = cur.next;
        }
        cur.next = new ListNode(key);
    }

    public void remove(int key) {
        ListNode cur = set[key % set.length];
        while (cur.next != null) {
            if (cur.next.key == key) {
                cur.next = cur.next.next;
                return;
            }
            cur = cur.next;
        }
    }

    public boolean contains(int key) {
        ListNode cur = set[key % set.length];
        while (cur.next != null) {
            if (cur.next.key == key) {
                return true;
            }
            cur = cur.next;
        }
        return false;
    }
}
```

```typescript
class ListNode {
  key: number;
  next: ListNode | null;

  /**
   * @param {number} key
   */
  constructor(key: number) {
    this.key = key;
    this.next = null;
  }
}

class MyHashSet {
  private set: ListNode[];

  constructor() {
    this.set = Array.from({ length: 10000 }, () => new ListNode(0));
  }

  /**
   * @param {number} key
   * @return {number}
   */
  hash(key: number): number {
    return key % this.set.length;
  }

  /**
   * @param {number} key
   * @return {void}
   */
  add(key: number): void {
    let cur = this.set[this.hash(key)];
    while (cur.next) {
      if (cur.next.key === key) {
        return;
      }
      cur = cur.next;
    }
    cur.next = new ListNode(key);
  }

  /**
   * @param {number} key
   * @return {void}
   */
  remove(key: number): void {
    let cur = this.set[this.hash(key)];
    while (cur.next) {
      if (cur.next.key === key) {
        cur.next = cur.next.next;
        return;
      }
      cur = cur.next;
    }
  }

  /**
   * @param {number} key
   * @return {boolean}
   */
  contains(key: number): boolean {
    let cur = this.set[this.hash(key)];
    while (cur.next) {
      if (cur.next.key === key) {
        return true;
      }
      cur = cur.next;
    }
    return false;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\frac{n}{k})$ for each function call.
- Space complexity: $O(k + m)$

> Where $n$ is the number of keys, $k$ is the size of the set ($10000$) and $m$ is the number of unique keys.

## 4. Binary Search Tree

### Intuition

Instead of linked lists for collision handling, we can use binary search trees (BSTs) in each bucket. This improves the worst-case time complexity from O(n/k) to O(log(n/k)) for each bucket, since BST operations are logarithmic in the number of nodes. The tradeoff is slightly more complex implementation.

### Algorithm

1. Initialize an array of `10000` buckets, each containing an empty BST.
2. Define `hash(key)` as `key % 10000`.
3. For `add(key)`: If the key is not already in the BST at `hash(key)`, insert it using standard BST insertion.
4. For `remove(key)`: Delete the key from the BST at `hash(key)` using standard BST deletion (finding in-order successor when needed).
5. For `contains(key)`: Search the BST at `hash(key)` and return `true` if the key is found.

::tabs-start

```python
class TreeNode:
    def __init__(self, key):
        self.key = key
        self.left = None
        self.right = None

class BST:
    def __init__(self):
        self.root = None

    def insert(self, root, key):
        if not root:
            return TreeNode(key)
        if key < root.key:
            root.left = self.insert(root.left, key)
        elif key > root.key:
            root.right = self.insert(root.right, key)
        return root

    def delete(self, root, key):
        if not root:
            return None
        if key < root.key:
            root.left = self.delete(root.left, key)
        elif key > root.key:
            root.right = self.delete(root.right, key)
        else:
            if not root.left:
                return root.right
            if not root.right:
                return root.left
            temp = self.minValueNode(root.right)
            root.key = temp.key
            root.right = self.delete(root.right, temp.key)
        return root

    def minValueNode(self, root):
        while root.left:
            root = root.left
        return root

    def search(self, root, key):
        if not root:
            return False
        if key == root.key:
            return True
        elif key < root.key:
            return self.search(root.left, key)
        else:
            return self.search(root.right, key)

    def add(self, key):
        self.root = self.insert(self.root, key)

    def remove(self, key):
        self.root = self.delete(self.root, key)

    def contains(self, key):
        return self.search(self.root, key)

class MyHashSet:
    def __init__(self):
        self.size = 10000
        self.buckets = [BST() for _ in range(self.size)]

    def _hash(self, key):
        return key % self.size

    def add(self, key: int) -> None:
        idx = self._hash(key)
        if not self.contains(key):
            self.buckets[idx].add(key)

    def remove(self, key: int) -> None:
        idx = self._hash(key)
        self.buckets[idx].remove(key)

    def contains(self, key: int) -> bool:
        idx = self._hash(key)
        return self.buckets[idx].contains(key)
```

```java
class TreeNode {
    int key;
    TreeNode left, right;

    TreeNode(int key) {
        this.key = key;
    }
}

class BST {
    private TreeNode root;

    private TreeNode insert(TreeNode node, int key) {
        if (node == null) return new TreeNode(key);
        if (key < node.key) node.left = insert(node.left, key);
        else if (key > node.key) node.right = insert(node.right, key);
        return node;
    }

    private TreeNode delete(TreeNode node, int key) {
        if (node == null) return null;
        if (key < node.key) node.left = delete(node.left, key);
        else if (key > node.key) node.right = delete(node.right, key);
        else {
            if (node.left == null) return node.right;
            if (node.right == null) return node.left;
            TreeNode temp = minValueNode(node.right);
            node.key = temp.key;
            node.right = delete(node.right, temp.key);
        }
        return node;
    }

    private TreeNode minValueNode(TreeNode node) {
        while (node.left != null) node = node.left;
        return node;
    }

    private boolean search(TreeNode node, int key) {
        if (node == null) return false;
        if (key == node.key) return true;
        return key < node.key ? search(node.left, key) : search(node.right, key);
    }

    public void add(int key) {
        root = insert(root, key);
    }

    public void remove(int key) {
        root = delete(root, key);
    }

    public boolean contains(int key) {
        return search(root, key);
    }
}

public class MyHashSet {
    private final int size = 10000;
    private BST[] buckets;

    public MyHashSet() {
        buckets = new BST[size];
        for (int i = 0; i < size; i++) {
            buckets[i] = new BST();
        }
    }

    private int hash(int key) {
        return key % size;
    }

    public void add(int key) {
        int idx = hash(key);
        if (!buckets[idx].contains(key)) {
            buckets[idx].add(key);
        }
    }

    public void remove(int key) {
        int idx = hash(key);
        buckets[idx].remove(key);
    }

    public boolean contains(int key) {
        int idx = hash(key);
        return buckets[idx].contains(key);
    }
}
```

```typescript
class TreeNode {
  key: number;
  left: TreeNode | null;
  right: TreeNode | null;

  /**
   * @param {number} key
   */
  constructor(key: number) {
    this.key = key;
    this.left = null;
    this.right = null;
  }
}

class BST {
  private root: TreeNode | null;

  constructor() {
    this.root = null;
  }

  /**
   * @param {number} key
   * @return {void}
   */
  add(key: number): void {
    this.root = this._insert(this.root, key);
  }

  /**
   * @param {TreeNode} node
   * @param {number} key
   * @return {TreeNode}
   */
  _insert(node: TreeNode | null, key: number): TreeNode {
    if (!node) return new TreeNode(key);
    if (key < node.key) node.left = this._insert(node.left, key);
    else if (key > node.key) node.right = this._insert(node.right, key);
    return node;
  }

  /**
   * @param {number} key
   * @return {void}
   */
  remove(key: number): void {
    this.root = this._deleteNode(this.root, key);
  }

  /**
   * @param {TreeNode} node
   * @param {number} key
   * @return {TreeNode}
   */
  _deleteNode(node: TreeNode | null, key: number): TreeNode | null {
    if (!node) return null;
    if (key < node.key) node.left = this._deleteNode(node.left, key);
    else if (key > node.key) node.right = this._deleteNode(node.right, key);
    else {
      if (!node.left) return node.right;
      if (!node.right) return node.left;
      let minNode = this._minValueNode(node.right);
      node.key = minNode.key;
      node.right = this._deleteNode(node.right, minNode.key);
    }
    return node;
  }

  /**
   * @param {TreeNode} node
   * @return {TreeNode}
   */
  _minValueNode(node: TreeNode): TreeNode {
    while (node.left) node = node.left;
    return node;
  }

  /**
   * @param {number} key
   * @return {boolean}
   */
  contains(key: number): boolean {
    return this._search(this.root, key);
  }

  /**
   * @param {TreeNode} node
   * @param {number} key
   * @return {boolean}
   */
  _search(node: TreeNode | null, key: number): boolean {
    if (!node) return false;
    if (key === node.key) return true;
    if (key < node.key) return this._search(node.left, key);
    return this._search(node.right, key);
  }
}

class MyHashSet {
  private size: number;
  private buckets: BST[];

  constructor() {
    this.size = 10000;
    this.buckets = Array.from({ length: this.size }, () => new BST());
  }

  _hash(key: number): number {
    return key % this.size;
  }

  /**
   * @param {number} key
   * @return {void}
   */
  add(key: number): void {
    const idx = this._hash(key);
    if (!this.buckets[idx].contains(key)) {
      this.buckets[idx].add(key);
    }
  }

  /**
   * @param {number} key
   * @return {void}
   */
  remove(key: number): void {
    const idx = this._hash(key);
    this.buckets[idx].remove(key);
  }

  /**
   * @param {number} key
   * @return {boolean}
   */
  contains(key: number): boolean {
    const idx = this._hash(key);
    return this.buckets[idx].contains(key);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\log (\frac{n}{k}))$ in average case, $O(\frac{n}{k})$ in worst case for each function call.
- Space complexity: $O(k + m)$

> Where $n$ is the number of keys, $k$ is the size of the set ($10000$) and $m$ is the number of unique keys.

## 5. Bit Manipulation

### Intuition

We can compress the boolean array approach by using individual bits instead of booleans. Each integer stores 32 bits, so we need only about 31251 integers to cover 1000000+ keys. We use bit operations to set, clear, and check individual bits. This reduces memory usage by a factor of 32 compared to a boolean array.

### Algorithm

1. Initialize an integer array of size `31251` (since `31251 * 32 = 1000032` covers all keys).
2. Define `getMask(key)` as `1 << (key % 32)` to create a bitmask for the key's position within its integer.
3. For `add(key)`: Set the bit using `set[key / 32] |= getMask(key)`.
4. For `remove(key)`: If the key exists, toggle the bit using `set[key / 32] ^= getMask(key)`.
5. For `contains(key)`: Return `true` if `set[key / 32] & getMask(key)` is non-zero.

::tabs-start

```python
class MyHashSet:

    def __init__(self):
        # key is in the range [0, 1000000]
        # 31251 * 32 = 1000032
        self.set = [0] * 31251

    def add(self, key: int) -> None:
        self.set[key // 32] |= self.getMask(key)

    def remove(self, key: int) -> None:
        if self.contains(key):
            self.set[key // 32] ^= self.getMask(key)

    def contains(self, key: int) -> bool:
        return self.set[key // 32] & self.getMask(key) != 0

    def getMask(self, key: int) -> int:
        return 1 << (key % 32)
```

```java
public class MyHashSet {
    private int[] set;

    public MyHashSet() {
        // key is in the range [0, 1000000]
        // 31251 * 32 = 1000032
        set = new int[31251];
    }

    public void add(int key) {
        set[key / 32] |= getMask(key);
    }

    public void remove(int key) {
        if (contains(key)) {
            set[key / 32] ^= getMask(key);
        }
    }

    public boolean contains(int key) {
        return (set[key / 32] & getMask(key)) != 0;
    }

    private int getMask(int key) {
        return 1 << (key % 32);
    }
}
```

```typescript
class MyHashSet {
  private set: number[];

  constructor() {
    // key is in the range [0, 1000000]
    // 31251 * 32 = 1000032
    this.set = new Array(31251).fill(0);
  }

  /**
   * @param {number} key
   * @return {void}
   */
  add(key: number): void {
    this.set[Math.floor(key / 32)] |= this.getMask(key);
  }

  /**
   * @param {number} key
   * @return {void}
   */
  remove(key: number): void {
    if (this.contains(key)) {
      this.set[Math.floor(key / 32)] ^= this.getMask(key);
    }
  }

  /**
   * @param {number} key
   * @return {boolean}
   */
  contains(key: number): boolean {
    return (this.set[Math.floor(key / 32)] & this.getMask(key)) !== 0;
  }

  /**
   * @param {number} key
   * @return {number}
   */
  getMask(key: number): number {
    return 1 << (key % 32);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for each function call.
- Space complexity: $O(k)$

> Where $k$ is the size of the set $(31251)$.

## Common Pitfalls

### Adding Duplicate Keys

The `add()` operation should be idempotent - adding an existing key should have no effect. A common mistake is not checking for duplicates before insertion.

```python
# Wrong - allows duplicates
def add(self, key: int) -> None:
    cur = self.set[key % len(self.set)]
    while cur.next:
        cur = cur.next
    cur.next = ListNode(key)  # Always adds, even if exists!

# Correct - check for existence first
def add(self, key: int) -> None:
    cur = self.set[key % len(self.set)]
    while cur.next:
        if cur.next.key == key:
            return  # Already exists
        cur = cur.next
    cur.next = ListNode(key)
```

### Using XOR for Remove Without Checking Existence

In the bit manipulation approach, using XOR to remove a key that doesn't exist will incorrectly add it instead.

```python
# Wrong - XOR toggles the bit regardless
def remove(self, key: int) -> None:
    self.set[key // 32] ^= self.getMask(key)  # Adds if not present!

# Correct - only toggle if present
def remove(self, key: int) -> None:
    if self.contains(key):
        self.set[key // 32] ^= self.getMask(key)
```
