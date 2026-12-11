## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Maps** - Understanding O(1) average-case insert, delete, and lookup operations
- **Dynamic Arrays** - Understanding how arrays support O(1) random access and O(1) amortized append/pop at the end
- **Swap-and-Pop Technique** - Knowing how to achieve O(1) deletion from an unordered collection by swapping with the last element

## 1. Hash Map

### Intuition

A hash map provides O(1) average time for insert and delete operations, making it a natural choice for the first two requirements. However, hash maps don't support random access by index.
For `getRandom()`, we need to pick a random element, but iterating to a random position takes O(n) time. We convert the keys to a list and pick a random index.
This approach sacrifices `getRandom()` performance to keep the implementation simple.

### Algorithm

1. Initialize a hash map `numMap` and a size counter.
2. **insert(val)**: If `val` exists in the map, return `false`. Otherwise, add it to the map with any value and increment size. Return `true`.
3. **remove(val)**: If `val` doesn't exist in the map, return `false`. Otherwise, delete it from the map and decrement size. Return `true`.
4. **getRandom()**: Generate a random index from `0` to `size - 1`. Convert the map's keys to a list and return the element at that index.

::tabs-start

```python
class RandomizedSet:

    def __init__(self):
        self.numMap = {}
        self.size = 0

    def insert(self, val: int) -> bool:
        if val in self.numMap:
            return False
        self.numMap[val] = 1
        self.size += 1
        return True

    def remove(self, val: int) -> bool:
        if val not in self.numMap:
            return False
        del self.numMap[val]
        self.size -= 1
        return True

    def getRandom(self) -> int:
        idx = random.randint(0, self.size - 1)
        return list(self.numMap.keys())[idx]
```

```java
public class RandomizedSet {
    private HashMap<Integer, Integer> numMap;
    private int size;

    public RandomizedSet() {
        numMap = new HashMap<>();
        size = 0;
    }

    public boolean insert(int val) {
        if (numMap.containsKey(val)) {
            return false;
        }
        numMap.put(val, 1);
        size++;
        return true;
    }

    public boolean remove(int val) {
        if (!numMap.containsKey(val)) {
            return false;
        }
        numMap.remove(val);
        size--;
        return true;
    }

    public int getRandom() {
        int idx = new Random().nextInt(size);
        Iterator<Integer> it = numMap.keySet().iterator();
        while (idx-- > 0) {
            it.next();
        }
        return it.next();
    }
}
```

```typescript
class RandomizedSet {
  private numMap: Map<number, number>;
  private size: number;

  constructor() {
    this.numMap = new Map();
    this.size = 0;
  }

  /**
   * @param {number} val
   * @return {boolean}
   */
  insert(val: number): boolean {
    if (this.numMap.has(val)) return false;
    this.numMap.set(val, 1);
    this.size++;
    return true;
  }

  /**
   * @param {number} val
   * @return {boolean}
   */
  remove(val: number): boolean {
    if (!this.numMap.has(val)) return false;
    this.numMap.delete(val);
    this.size--;
    return true;
  }

  /**
   * @return {number}
   */
  getRandom(): number {
    const keys = Array.from(this.numMap.keys());
    const idx = Math.floor(Math.random() * this.size);
    return keys[idx];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ for $getRandom()$, $O(1)$ for other function calls.
- Space complexity: $O(n)$

## 2. Hash Map + List

### Intuition

To achieve O(1) for all operations including `getRandom()`, we combine a hash map with a dynamic array. The array stores the actual values and allows random access, while the hash map stores each value's index in the array for fast lookups.
The tricky part is deletion: removing from the middle of an array is O(n). We solve this by swapping the element to delete with the last element, then removing from the end in O(1) time.
This swap-and-pop technique is a common pattern for O(1) deletion from unordered collections.

### Algorithm

1. Initialize a hash map `numMap` (value to index) and a list `nums`.
2. **insert(val)**: If `val` exists in the map, return `false`. Otherwise, add `val` to the end of the list and store its index in the map. Return `true`.
3. **remove(val)**: If `val` doesn't exist, return `false`. Get the index of `val`, swap it with the last element in the list, update the swapped element's index in the map, remove the last element from the list, and delete `val` from the map. Return `true`.
4. **getRandom()**: Return a random element from the list using a random index.

::tabs-start

```python
class RandomizedSet:

    def __init__(self):
        self.numMap = {}
        self.nums = []

    def insert(self, val: int) -> bool:
        if val in self.numMap:
            return False
        self.numMap[val] = len(self.nums)
        self.nums.append(val)
        return True

    def remove(self, val: int) -> bool:
        if val not in self.numMap:
            return False
        idx = self.numMap[val]
        last = self.nums[-1]
        self.nums[idx] = last
        self.numMap[last] = idx
        self.nums.pop()
        del self.numMap[val]
        return True

    def getRandom(self) -> int:
        return random.choice(self.nums)
```

```java
public class RandomizedSet {
    private Map<Integer, Integer> numMap;
    private List<Integer> nums;
    private Random rand;

    public RandomizedSet() {
        numMap = new HashMap<>();
        nums = new ArrayList<>();
        rand = new Random();
    }

    public boolean insert(int val) {
        if (numMap.containsKey(val)) return false;
        numMap.put(val, nums.size());
        nums.add(val);
        return true;
    }

    public boolean remove(int val) {
        if (!numMap.containsKey(val)) return false;
        int idx = numMap.get(val);
        int last = nums.get(nums.size() - 1);
        nums.set(idx, last);
        numMap.put(last, idx);
        nums.remove(nums.size() - 1);
        numMap.remove(val);
        return true;
    }

    public int getRandom() {
        return nums.get(rand.nextInt(nums.size()));
    }
}
```

```typescript
class RandomizedSet {
  private numMap: Map<number, number>;
  private nums: number[];

  constructor() {
    this.numMap = new Map();
    this.nums = [];
  }

  /**
   * @param {number} val
   * @return {boolean}
   */
  insert(val: number): boolean {
    if (this.numMap.has(val)) return false;
    this.numMap.set(val, this.nums.length);
    this.nums.push(val);
    return true;
  }

  /**
   * @param {number} val
   * @return {boolean}
   */
  remove(val: number): boolean {
    if (!this.numMap.has(val)) return false;
    const idx = this.numMap.get(val)!;
    const last = this.nums[this.nums.length - 1];
    this.nums[idx] = last;
    this.numMap.set(last, idx);
    this.nums.pop();
    this.numMap.delete(val);
    return true;
  }

  /**
   * @return {number}
   */
  getRandom(): number {
    return this.nums[Math.floor(Math.random() * this.nums.length)];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for each function call.
- Space complexity: $O(n)$

## Common Pitfalls

### Not Updating the Swapped Element's Index

During removal, when swapping the element to delete with the last element, a critical step is updating the last element's index in the hash map before removing anything. Forgetting `numMap[last] = idx` causes the hash map to have a stale index for the swapped element, leading to incorrect behavior on subsequent operations involving that value.

### Edge Case When Removing the Last Element

When the element to remove is already at the last position (i.e., `idx == len(nums) - 1`), the swap operation effectively swaps the element with itself. While this works correctly in most implementations, some code paths may have issues if they delete from the map before updating it. The order of operations matters: update the map first, then remove from both the list and map.

### Using Hash Map Only Without Array

A common initial approach is to use only a hash map, which provides O(1) insert and delete but O(n) for `getRandom()` since hash maps do not support random index access. Converting keys to a list on each `getRandom()` call defeats the O(1) requirement. The combination of hash map plus array is essential, where the array enables O(1) random access and the hash map enables O(1) lookup for the swap-and-pop deletion technique.
