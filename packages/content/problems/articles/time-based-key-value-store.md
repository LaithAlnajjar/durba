## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash maps/dictionaries** - Storing key-value pairs with efficient lookup
- **Binary search** - Finding the largest timestamp less than or equal to the query in O(log n)
- **Sorted data structures** - Maintaining timestamps in sorted order for efficient searching

## 1. Brute Force

### Intuition

We want to store values for a key along with timestamps, and when someone asks for a value at a given time, we must return the **latest value set at or before that timestamp**.

The brute-force idea is:
store everything as-is, and while retrieving, **look through all timestamps** for that key and pick the best match.
It's easy to implement, but slow because we scan all timestamps every time we call `get()`.

### Algorithm

1. Use a dictionary to map each key to another dictionary of timestamps → list of values.
2. When setting a value:
   - Insert the value under the corresponding timestamp.
3. When getting a value:
   - If the key does not exist, return an empty string.
   - Otherwise, loop through all timestamps for that key.
   - Track the **largest timestamp ≤ given timestamp**.
   - Return the value stored at that timestamp.
4. If no such timestamp exists, return an empty string.

::tabs-start

```python
class TimeMap:

    def __init__(self):
        self.keyStore = {}

    def set(self, key: str, value: str, timestamp: int) -> None:
        if key not in self.keyStore:
            self.keyStore[key] = {}
        if timestamp not in self.keyStore[key]:
            self.keyStore[key][timestamp] = []
        self.keyStore[key][timestamp].append(value)

    def get(self, key: str, timestamp: int) -> str:
        if key not in self.keyStore:
            return ""
        seen = -1

        for time in self.keyStore[key]:
            if time <= timestamp:
                seen = max(seen, time)
        return "" if seen == -1 else self.keyStore[key][seen][-1]
```

```java
public class TimeMap {
    private Map<String, Map<Integer, List<String>>> keyStore;

    public TimeMap() {
        keyStore = new HashMap<>();
    }

    public void set(String key, String value, int timestamp) {
        if (!keyStore.containsKey(key)) {
            keyStore.put(key, new HashMap<>());
        }
        if (!keyStore.get(key).containsKey(timestamp)) {
            keyStore.get(key).put(timestamp, new ArrayList<>());
        }
        keyStore.get(key).get(timestamp).add(value);
    }

    public String get(String key, int timestamp) {
        if (!keyStore.containsKey(key)) {
            return "";
        }
        int seen = -1;

        for (int time : keyStore.get(key).keySet()) {
            if (time <= timestamp) {
                seen = Math.max(seen, time);
            }
        }
        if (seen == -1) return "";
        int back = keyStore.get(key).get(seen).size() - 1;
        return keyStore.get(key).get(seen).get(back);
    }
}
```

```typescript
class TimeMap {
  private keyStore: Map<string, Map<number, string[]>>;

  constructor() {
    this.keyStore = new Map();
  }

  /**
   * @param {string} key
   * @param {string} value
   * @param {number} timestamp
   * @return {void}
   */
  set(key: string, value: string, timestamp: number): void {
    if (!this.keyStore.has(key)) {
      this.keyStore.set(key, new Map());
    }
    if (!this.keyStore.get(key)!.has(timestamp)) {
      this.keyStore.get(key)!.set(timestamp, []);
    }
    this.keyStore.get(key)!.get(timestamp)!.push(value);
  }

  /**
   * @param {string} key
   * @param {number} timestamp
   * @return {string}
   */
  get(key: string, timestamp: number): string {
    if (!this.keyStore.has(key)) {
      return '';
    }
    let seen = -1;

    for (let time of this.keyStore.get(key)!.keys()) {
      if (time <= timestamp) {
        seen = Math.max(seen, time);
      }
    }
    return seen === -1 ? '' : this.keyStore.get(key)!.get(seen)!.at(-1)!;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for $set()$ and $O(n)$ for $get()$.
- Space complexity: $O(m * n)$

> Where $n$ is the total number of unique timestamps associated with a key and $m$ is the total number of keys.

## 2. Binary Search (Sorted Map)

### Intuition

For each key, we store all its `(timestamp, value)` pairs in **sorted order by timestamp**.

When we call `get(key, timestamp)`, we don’t want to scan everything.  
Instead, we want to quickly find the **largest timestamp ≤ given timestamp** for that key.

Because the timestamps are sorted, we can use **binary search** to find this position in `O(log n)` time:

- If we find an exact match, return its value.
- Otherwise, return the value at the closest smaller timestamp.
- If there is no smaller or equal timestamp, return `""`.

So the idea is:

- Per key → keep timestamps sorted.
- On get → binary search over those timestamps.

### Algorithm

1. Maintain a map:  
   `key -> sorted list of (timestamp, value)` (or two parallel arrays: one for timestamps, one for values).
2. `set(key, value, timestamp)`:
   - Insert `(timestamp, value)` into the list for that key, keeping timestamps in sorted order.
   - (If timestamps are always added in increasing order, you can just append.)
3. `get(key, timestamp)`:
   - If `key` does not exist, return `""`.
   - Let `times` be the sorted list of timestamps for this key.
   - Use **binary search** on `times` to find the **rightmost index** `i` such that `times[i] ≤ timestamp`.
   - If such an index exists:
     - Return the value associated with `times[i]`.
   - Otherwise:
     - Return `""` (no value was set at or before that time).

::tabs-start

```python
from sortedcontainers import SortedDict

class TimeMap:
    def __init__(self):
        self.m = defaultdict(SortedDict)

    def set(self, key: str, value: str, timestamp: int) -> None:
        self.m[key][timestamp] = value

    def get(self, key: str, timestamp: int) -> str:
        if key not in self.m:
            return ""

        timestamps = self.m[key]
        idx = timestamps.bisect_right(timestamp) - 1

        if idx >= 0:
            closest_time = timestamps.iloc[idx]
            return timestamps[closest_time]
        return ""
```

```java
public class TimeMap {
    private Map<String, TreeMap<Integer, String>> m;

    public TimeMap() {
        m = new HashMap<>();
    }

    public void set(String key, String value, int timestamp) {
        m.computeIfAbsent(key, k -> new TreeMap<>()).put(timestamp, value);
    }

    public String get(String key, int timestamp) {
        if (!m.containsKey(key)) return "";
        TreeMap<Integer, String> timestamps = m.get(key);
        Map.Entry<Integer, String> entry = timestamps.floorEntry(timestamp);
        return entry == null ? "" : entry.getValue();
    }
}
```

```typescript
class TimeMap {
  private keyStore: Map<string, [number, string][]>;

  constructor() {
    this.keyStore = new Map();
  }

  /**
   * @param {string} key
   * @param {string} value
   * @param {number} timestamp
   * @return {void}
   */
  set(key: string, value: string, timestamp: number): void {
    if (!this.keyStore.has(key)) {
      this.keyStore.set(key, []);
    }
    this.keyStore.get(key)!.push([timestamp, value]);
  }

  /**
   * @param {string} key
   * @param {number} timestamp
   * @return {string}
   */
  get(key: string, timestamp: number): string {
    const values = this.keyStore.get(key) || [];
    let left = 0;
    let right = values.length - 1;
    let result = '';

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (values[mid][0] <= timestamp) {
        result = values[mid][1];
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    return result;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ or $O(\log n)$ for $set()$ depending on the language and $O(\log n)$ for $get()$.
- Space complexity: $O(m * n)$

> Where $n$ is the total number of values associated with a key and $m$ is the total number of keys.

## 3. Binary Search (Array)

### Intuition

Each key stores its values in the order they were inserted, and timestamps are **guaranteed to be increasing** for each key.  
This means we can keep a simple list of `(value, timestamp)` pairs for every key.

To answer a `get(key, timestamp)` query, we only need to find the **latest timestamp that is ≤ the given timestamp**.  
Because timestamps are sorted, we can use **binary search** to quickly find this position instead of scanning everything.

This gives an efficient and clean approach:  
store values in arrays, then binary-search timestamps when retrieving.

### Algorithm

1. Use a dictionary:
   - `key → list of [value, timestamp]`
   - Timestamps for each key are stored in sorted order (because they arrive in increasing order).
2. `set(key, value, timestamp)`:
   - Append `[value, timestamp]` to the key’s list.
3. `get(key, timestamp)`:
   - If the key does not exist, return `""`.
   - Let `arr` be the list of `[value, timestamp]` pairs.
   - Perform binary search on timestamps to find the **rightmost** timestamp `t ≤ timestamp`.
   - If found, return the corresponding value.
   - If not found, return `""`.

::tabs-start

```python
class TimeMap:

    def __init__(self):
        self.keyStore = {}  # key : list of [val, timestamp]

    def set(self, key: str, value: str, timestamp: int) -> None:
        if key not in self.keyStore:
            self.keyStore[key] = []
        self.keyStore[key].append([value, timestamp])

    def get(self, key: str, timestamp: int) -> str:
        res, values = "", self.keyStore.get(key, [])
        l, r = 0, len(values) - 1
        while l <= r:
            m = (l + r) // 2
            if values[m][1] <= timestamp:
                res = values[m][0]
                l = m + 1
            else:
                r = m - 1
        return res
```

```java
public class TimeMap {

    private Map<String, List<Pair<Integer, String>>> keyStore;

    public TimeMap() {
        keyStore = new HashMap<>();
    }

    public void set(String key, String value, int timestamp) {
        keyStore.computeIfAbsent(key, k -> new ArrayList<>()).add(new Pair<>(timestamp, value));
    }

    public String get(String key, int timestamp) {
        List<Pair<Integer, String>> values = keyStore.getOrDefault(key, new ArrayList<>());
        int left = 0, right = values.size() - 1;
        String result = "";

        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (values.get(mid).getKey() <= timestamp) {
                result = values.get(mid).getValue();
                left = mid + 1;
            } else {
                right = mid - 1;
            }
        }

        return result;
    }

    private static class Pair<K, V> {
        private final K key;
        private final V value;

        public Pair(K key, V value) {
            this.key = key;
            this.value = value;
        }

        public K getKey() {
            return key;
        }

        public V getValue() {
            return value;
        }
    }
}
```

```typescript
class TimeMap {
  private keyStore: Map<string, [number, string][]>;

  constructor() {
    this.keyStore = new Map();
  }

  /**
   * @param {string} key
   * @param {string} value
   * @param {number} timestamp
   * @return {void}
   */
  set(key: string, value: string, timestamp: number): void {
    if (!this.keyStore.has(key)) {
      this.keyStore.set(key, []);
    }
    this.keyStore.get(key)!.push([timestamp, value]);
  }

  /**
   * @param {string} key
   * @param {number} timestamp
   * @return {string}
   */
  get(key: string, timestamp: number): string {
    const values = this.keyStore.get(key) || [];
    let left = 0;
    let right = values.length - 1;
    let result = '';

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (values[mid][0] <= timestamp) {
        result = values[mid][1];
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    return result;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for $set()$ and $O(\log n)$ for $get()$.
- Space complexity: $O(m * n)$

> Where $n$ is the total number of values associated with a key and $m$ is the total number of keys.

## Common Pitfalls

### Using Exact Match Instead of Floor Search

A common mistake is searching for an exact timestamp match instead of finding the largest timestamp less than or equal to the query. Binary search should find the rightmost value satisfying `timestamp <= query`, not an exact match. If no exact match exists but earlier timestamps do, returning an empty string is incorrect.

### Off-By-One Errors in Binary Search

Binary search boundaries are tricky. Using `bisect_left` instead of `bisect_right`, or not adjusting the index after the search, leads to returning values from timestamps greater than the query. Always verify your binary search returns the correct floor value by testing edge cases like querying before any set operation.

### Returning Empty String When Key Exists But Timestamp Is Too Early

When a key exists but all stored timestamps are greater than the query timestamp, the correct behavior is to return an empty string. Some implementations incorrectly return the earliest stored value instead. Always check that your found index is valid (non-negative) before accessing the value.
