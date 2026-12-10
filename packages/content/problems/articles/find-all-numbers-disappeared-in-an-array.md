## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Sets** - Used to efficiently track which numbers are present in the array
- **Array Index Manipulation** - Understanding how values in range [1, n] map to array indices [0, n-1]
- **In-Place Array Modification (Negative Marking)** - The optimal solution modifies the input array to mark visited indices

## 1. Hash Set

### Intuition

We need to find numbers in the range `[1, n]` that are missing from the array. A simple approach is to create a set containing all numbers from `1` to `n`, then remove each number we find in the array. Whatever remains in the set are the missing numbers.

### Algorithm

1. Create a set containing all integers from `1` to `n`.
2. For each number in the input array, remove it from the set.
3. Return the remaining elements in the set as a list.

::tabs-start

```python
class Solution:
    def findDisappearedNumbers(self, nums: List[int]) -> List[int]:
        n = len(nums)
        store = set(range(1, n + 1))

        for num in nums:
            store.discard(num)

        return list(store)
```

```java
public class Solution {
    public List<Integer> findDisappearedNumbers(int[] nums) {
        int n = nums.length;
        Set<Integer> store = new HashSet<>();
        for (int i = 1; i <= n; i++) store.add(i);

        for (int num : nums) {
            store.remove(num);
        }

        return new ArrayList<>(store);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[]}
   */
  findDisappearedNumbers(nums: number[]): number[] {
    const n = nums.length;
    const store = new Set<number>();
    for (let i = 1; i <= n; i++) store.add(i);

    for (let num of nums) {
      store.delete(num);
    }

    return Array.from(store);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Boolean Array

### Intuition

Instead of using a set, we can use a boolean array where `mark[i]` indicates whether the number `i+1` is present in the input. We first mark all numbers that appear, then collect all indices where the mark is still `false`.

### Algorithm

1. Create a boolean array `mark` of size `n`, initialized to `false`.
2. For each number in the input array, set `mark[num - 1] = true`.
3. Iterate through indices `1` to `n`:
   - If `mark[i - 1]` is `false`, add `i` to the result.
4. Return the result list.

::tabs-start

```python
class Solution:
    def findDisappearedNumbers(self, nums: List[int]) -> List[int]:
        n = len(nums)
        mark = [False] * n

        for num in nums:
            mark[num - 1] = True

        res = []
        for i in range(1, n + 1):
            if not mark[i - 1]:
                res.append(i)
        return res
```

```java
public class Solution {
    public List<Integer> findDisappearedNumbers(int[] nums) {
        int n = nums.length;
        boolean[] mark = new boolean[n];

        for (int num : nums) {
            mark[num - 1] = true;
        }

        List<Integer> res = new ArrayList<>();
        for (int i = 1; i <= n; i++) {
            if (!mark[i - 1]) {
                res.add(i);
            }
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[]}
   */
  findDisappearedNumbers(nums: number[]): number[] {
    const n = nums.length;
    const mark: boolean[] = new Array(n).fill(false);

    for (let num of nums) {
      mark[num - 1] = true;
    }

    const res: number[] = [];
    for (let i = 1; i <= n; i++) {
      if (!mark[i - 1]) {
        res.push(i);
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Sorting

### Intuition

After sorting, we can use a two-pointer technique to find missing numbers. We iterate through numbers `1` to `n` and use a pointer to track our position in the sorted array. If the current number is not found at the pointer position, it must be missing.

### Algorithm

1. Sort the array.
2. Initialize a pointer `idx = 0`.
3. For each number from `1` to `n`:
   - Move `idx` forward while `nums[idx] < num` (skip duplicates and smaller values).
   - If `idx` reaches the end or `nums[idx] > num`, the number is missing; add it to the result.
4. Return the result list.

::tabs-start

```python
class Solution:
    def findDisappearedNumbers(self, nums: List[int]) -> List[int]:
        n = len(nums)
        nums.sort()

        res = []
        idx = 0
        for num in range(1, n + 1):
            while idx < n and nums[idx] < num:
                idx += 1
            if idx == n or nums[idx] > num:
                res.append(num)
        return res
```

```java
public class Solution {
    public List<Integer> findDisappearedNumbers(int[] nums) {
        int n = nums.length;
        Arrays.sort(nums);

        List<Integer> res = new ArrayList<>();
        int idx = 0;
        for (int num = 1; num <= n; num++) {
            while (idx < n && nums[idx] < num) {
                idx++;
            }
            if (idx == n || nums[idx] > num) {
                res.add(num);
            }
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[]}
   */
  findDisappearedNumbers(nums: number[]): number[] {
    nums.sort((a, b) => a - b);

    const res: number[] = [];
    let idx = 0;
    for (let num = 1; num <= nums.length; num++) {
      while (idx < nums.length && nums[idx] < num) {
        idx++;
      }
      if (idx === nums.length || nums[idx] > num) {
        res.push(num);
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(1)$ or $O(n)$ depending on the sorting algorithm.

## 4. Negative Marking

### Intuition

Since values are in range `[1, n]`, we can use the input array itself as a marker. For each value `v`, we mark the position `v-1` as visited by making it negative. After processing all values, any position that remains positive corresponds to a missing number.

### Algorithm

1. For each number in the array:
   - Compute the index as `abs(num) - 1`.
   - Make `nums[idx]` negative (use absolute value to handle already-negated elements).
2. Iterate through the array:
   - If `nums[i] > 0`, the number `i + 1` is missing; add it to the result.
3. Return the result list.

::tabs-start

```python
class Solution:
    def findDisappearedNumbers(self, nums: List[int]) -> List[int]:
        for num in nums:
            i = abs(num) - 1
            nums[i] = -1 * abs(nums[i])

        res = []
        for i, num in enumerate(nums):
            if num > 0:
                res.append(i + 1)
        return res
```

```java
public class Solution {
    public List<Integer> findDisappearedNumbers(int[] nums) {
        for (int num : nums) {
            int i = Math.abs(num) - 1;
            nums[i] = -Math.abs(nums[i]);
        }

        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < nums.length; i++) {
            if (nums[i] > 0) {
                res.add(i + 1);
            }
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[]}
   */
  findDisappearedNumbers(nums: number[]): number[] {
    for (let num of nums) {
      let i = Math.abs(num) - 1;
      nums[i] = -Math.abs(nums[i]);
    }

    const res: number[] = [];
    for (let i = 0; i < nums.length; i++) {
      if (nums[i] > 0) {
        res.push(i + 1);
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$ since we modified the input array without using extra space.

## Common Pitfalls

### Confusing Indices and Values

Since values are in the range `[1, n]` but indices are `[0, n-1]`, it is easy to mix them up. When marking position `i` as visited, remember that value `v` maps to index `v-1`. Similarly, when checking which numbers are missing, index `i` corresponds to the number `i+1`.

### Double-Negating Already Marked Values

When using negative marking, if you negate a value that is already negative, it becomes positive again and appears as if that position was never visited. Always use `abs()` before negating to ensure the value becomes negative regardless of its current sign.
