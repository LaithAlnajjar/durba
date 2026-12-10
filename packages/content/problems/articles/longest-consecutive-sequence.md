## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Sets** - O(1) average lookup time and membership testing for efficient sequence detection
- **Hash Maps** - Storing and updating sequence boundary lengths for the union-find-like approach
- **Sorting** - Understanding how sorting groups consecutive numbers together

## 1. Brute Force (May Exceed Time Limit)

### Intuition

A consecutive sequence grows by checking whether the next number (`num + 1`, `num + 2`, …) exists in the set.
The brute-force approach simply starts from every number in the list and tries to extend a consecutive streak as far as possible.
For each number, we repeatedly check if the next number exists, increasing the streak length until the sequence breaks.
Even though this method works, it does unnecessary repeated work because many sequences get recomputed multiple times.

### Algorithm

1. Convert the input list to a set for **O(1)** lookups.
2. Initialize `res` to store the maximum streak length.
3. For each number `num` in the original list:
   - Start a new streak count at 0.
   - Set `curr = num`.
   - While `curr` exists in the set:
     - Increase the streak count.
     - Move to the next number (`curr += 1`).
   - Update `res` with the longest streak found so far.
4. Return `res` after checking all numbers.

::tabs-start

```python
class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        res = 0
        store = set(nums)

        for num in nums:
            streak, curr = 0, num
            while curr in store:
                streak += 1
                curr += 1
            res = max(res, streak)
        return res
```

```java
public class Solution {
    public int longestConsecutive(int[] nums) {
        int res = 0;
        Set<Integer> store = new HashSet<>();
        for (int num : nums) {
            store.add(num);
        }

        for (int num : nums) {
            int streak = 0, curr = num;
            while (store.contains(curr)) {
                streak++;
                curr++;
            }
            res = Math.max(res, streak);
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  longestConsecutive(nums: number[]): number {
    let res = 0;
    const store = new Set<number>(nums);

    for (let num of nums) {
      let streak = 0,
        curr = num;
      while (store.has(curr)) {
        streak++;
        curr++;
      }
      res = Math.max(res, streak);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 2. Sorting

### Intuition

If we sort the numbers first, then all consecutive values will appear next to each other.  
This makes it easy to walk through the sorted list and count how long each consecutive sequence is.  
We simply move forward while the current number matches the expected next value in the sequence.  
Duplicates don’t affect the result—they are just skipped—while gaps reset the streak count.  
This approach is simpler and more organized than the brute force method because sorting places all potential sequences in order.

### Algorithm

1. If the input list is empty, return `0`.
2. Sort the array in non-decreasing order.
3. Initialize:
   - `res` to track the longest streak,
   - `curr` as the first number,
   - `streak` as `0`,
   - index `i = 0`.
4. While `i` is within bounds:
   - If `nums[i]` does not match `curr`, reset:
     - `curr = nums[i]`
     - `streak = 0`
   - Skip over all duplicates of `curr` by advancing `i` while `nums[i] == curr`.
   - Increase `streak` by `1` since we found the expected number.
   - Increase `curr` by `1` to expect the next number in the sequence.
   - Update `res` with the maximum streak found so far.
5. Return `res` after scanning the entire list.

::tabs-start

```python
class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        if not nums:
            return 0
        res = 0
        nums.sort()

        curr, streak = nums[0], 0
        i = 0
        while i < len(nums):
            if curr != nums[i]:
                curr = nums[i]
                streak = 0
            while i < len(nums) and nums[i] == curr:
                i += 1
            streak += 1
            curr += 1
            res = max(res, streak)
        return res
```

```java
public class Solution {
    public int longestConsecutive(int[] nums) {
        if (nums.length == 0) {
            return 0;
        }
        Arrays.sort(nums);
        int res = 0, curr = nums[0], streak = 0, i = 0;

        while (i < nums.length) {
            if (curr != nums[i]) {
                curr = nums[i];
                streak = 0;
            }
            while (i < nums.length && nums[i] == curr) {
                i++;
            }
            streak++;
            curr++;
            res = Math.max(res, streak);
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  longestConsecutive(nums: number[]): number {
    if (nums.length === 0) {
      return 0;
    }
    nums.sort((a, b) => a - b);

    let res = 0,
      curr = nums[0],
      streak = 0,
      i = 0;

    while (i < nums.length) {
      if (curr !== nums[i]) {
        curr = nums[i];
        streak = 0;
      }
      while (i < nums.length && nums[i] === curr) {
        i++;
      }
      streak++;
      curr++;
      res = Math.max(res, streak);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(1)$ or $O(n)$ depending on the sorting algorithm.

## 3. Hash Set

### Intuition

To avoid repeatedly recounting the same sequences, we only want to start counting when we find the **beginning** of a consecutive sequence.
A number is the start of a sequence if `num - 1` is **not** in the set.
This guarantees that each consecutive sequence is counted exactly once.

Once we identify such a starting number, we simply keep checking if `num + 1`, `num + 2`, … exist in the set and extend the streak as far as possible.
This makes the solution efficient and clean because each number contributes to the sequence only one time.

### Algorithm

1. Convert the list into a set `numSet` for O(1) lookups.
2. Initialize `longest` to track the length of the longest consecutive sequence.
3. For each number `num` in `numSet`:
   - Check if `num - 1` is **not** in the set:
     - If true, `num` is the start of a sequence.
     - Initialize `length = 1`.
     - While `num + length` exists in the set, increase `length`.
   - Update `longest` with the maximum length found.
4. Return `longest` after scanning all numbers.

::tabs-start

```python
class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        numSet = set(nums)
        longest = 0

        for num in numSet:
            if (num - 1) not in numSet:
                length = 1
                while (num + length) in numSet:
                    length += 1
                longest = max(length, longest)
        return longest
```

```java
public class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> numSet = new HashSet<>();
        for (int num : nums) {
            numSet.add(num);
        }
        int longest = 0;

        for (int num : numSet) {
            if (!numSet.contains(num - 1)) {
                int length = 1;
                while (numSet.contains(num + length)) {
                    length++;
                }
                longest = Math.max(longest, length);
            }
        }
        return longest;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  longestConsecutive(nums: number[]): number {
    const numSet = new Set<number>(nums);
    let longest = 0;

    for (let num of numSet) {
      if (!numSet.has(num - 1)) {
        let length = 1;
        while (numSet.has(num + length)) {
          length++;
        }
        longest = Math.max(longest, length);
      }
    }
    return longest;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Hash Map

### Intuition

When we place a new number into the map, it may connect two existing sequences or extend one of them.
Instead of scanning forward or backward, we only look at the lengths stored at the **neighbors**:

- `mp[num - 1]` gives the length of the sequence ending right before `num`
- `mp[num + 1]` gives the length of the sequence starting right after `num`

By adding these together and including the current number, we know the total length of the new merged sequence.
We then update the **left boundary** and **right boundary** of this sequence so the correct length can be retrieved later.
This keeps the whole operation very efficient and avoids repeated work.

### Algorithm

1. Create a hash map `mp` that stores sequence lengths at boundary positions.
2. Initialize `res = 0` to store the longest sequence found.
3. For each number `num` in the input:
   - If `num` is already in `mp`, skip it.
   - Compute the new sequence length:
     - `length = mp[num - 1] + mp[num + 1] + 1`
   - Store this length at `num`.
   - Update the boundaries:
     - Left boundary: `mp[num - mp[num - 1]] = length`
     - Right boundary: `mp[num + mp[num + 1]] = length`
   - Update `res` to keep track of the longest sequence.
4. Return `res` after processing all numbers.

::tabs-start

```python
class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        mp = defaultdict(int)
        res = 0

        for num in nums:
            if not mp[num]:
                mp[num] = mp[num - 1] + mp[num + 1] + 1
                mp[num - mp[num - 1]] = mp[num]
                mp[num + mp[num + 1]] = mp[num]
                res = max(res, mp[num])
        return res
```

```java
public class Solution {
    public int longestConsecutive(int[] nums) {
        Map<Integer, Integer> mp = new HashMap<>();
        int res = 0;

        for (int num : nums) {
            if (!mp.containsKey(num)) {
                mp.put(num, mp.getOrDefault(num - 1, 0) + mp.getOrDefault(num + 1, 0) + 1);
                mp.put(num - mp.getOrDefault(num - 1, 0), mp.get(num));
                mp.put(num + mp.getOrDefault(num + 1, 0), mp.get(num));
                res = Math.max(res, mp.get(num));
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
   * @return {number}
   */
  longestConsecutive(nums: number[]): number {
    const mp = new Map<number, number>();
    let res = 0;

    for (let num of nums) {
      if (!mp.has(num)) {
        mp.set(num, (mp.get(num - 1) || 0) + (mp.get(num + 1) || 0) + 1);
        mp.set(num - (mp.get(num - 1) || 0), mp.get(num)!);
        mp.set(num + (mp.get(num + 1) || 0), mp.get(num)!);
        res = Math.max(res, mp.get(num)!);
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

## Common Pitfalls

### Starting a Sequence from Every Number

A common inefficiency is to start counting a sequence from every number in the array, which leads to O(n^2) time complexity. The key optimization is to only start counting from numbers that are the beginning of a sequence (i.e., `num - 1` is not in the set).

### Not Handling Duplicates Properly

The input array may contain duplicate values. Using a set automatically handles this, but if you iterate over the original array instead of the set, you may process the same sequence multiple times, wasting computation.

### Forgetting to Handle Empty Input

When the input array is empty, the longest consecutive sequence has length `0`. Some implementations that assume at least one element exists may fail or return incorrect results for this edge case.
