## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sliding Window Technique** - Dynamically adjusting a window of elements by moving left and right pointers to find optimal subarrays
- **Prefix Sum Arrays** - Precomputing cumulative sums to enable O(1) range sum queries
- **Binary Search** - Efficiently finding target values or boundaries in sorted data in O(log n) time

## 1. Brute Force

### Intuition

The most straightforward approach is to check every possible subarray. For each starting index, we expand the subarray until the sum reaches or exceeds the target, then record the length. Since all numbers are positive, once we hit the target we can stop expanding from that starting point.

### Algorithm

1. Initialize `res` to infinity.
2. For each starting index `i` from `0` to `n-1`:
   - Initialize `curSum = 0`.
   - Expand `j` from `i` to `n-1`, adding `nums[j]` to `curSum`.
   - When `curSum >= target`, update `res` with `j - i + 1` and break.
3. Return `0` if `res` is still infinity, otherwise return `res`.

::tabs-start

```python
class Solution:
    def minSubArrayLen(self, target: int, nums: List[int]) -> int:
        n = len(nums)
        res = float("inf")

        for i in range(n):
            curSum = 0
            for j in range(i, n):
                curSum += nums[j]
                if curSum >= target:
                    res = min(res, j - i + 1)
                    break

        return 0 if  res == float("inf") else res
```

```java
public class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int n = nums.length;
        int res =  Integer.MAX_VALUE;

        for (int i = 0; i < n; i++) {
            int curSum = 0, j = i;
            while (j < n) {
                curSum += nums[j];
                if (curSum >= target) {
                    res = Math.min(res, j - i + 1);
                    break;
                }
                j++;
            }
        }

        return res == Integer.MAX_VALUE ? 0 : res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} target
   * @param {number[]} nums
   * @return {number}
   */
  minSubArrayLen(target: number, nums: number[]): number {
    let n = nums.length;
    let res = Infinity;

    for (let i = 0; i < n; i++) {
      let curSum = 0,
        j = i;
      while (j < n) {
        curSum += nums[j];
        if (curSum >= target) {
          res = Math.min(res, j - i + 1);
          break;
        }
        j++;
      }
    }

    return res == Infinity ? 0 : res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(1)$ extra space.

## 2. Sliding Window

### Intuition

Since all elements are positive, we can use a sliding window approach. We expand the window by moving the right pointer to increase the sum. Once the sum meets or exceeds the target, we try to shrink the window from the left to find the minimum length. This works because removing elements from the left will only decrease the sum, and we want the smallest window that still satisfies the condition.

### Algorithm

1. Initialize `l = 0`, `total = 0`, and `res = infinity`.
2. Iterate `r` from `0` to `n-1`:
   - Add `nums[r]` to `total`.
   - While `total >= target`:
     - Update `res` with the minimum of `res` and `r - l + 1`.
     - Subtract `nums[l]` from `total` and increment `l`.
3. Return `0` if `res` is infinity, otherwise return `res`.

::tabs-start

```python
class Solution:
    def minSubArrayLen(self, target: int, nums: List[int]) -> int:
        l, total = 0, 0
        res = float("inf")

        for r in range(len(nums)):
            total += nums[r]
            while total >= target:
                res = min(r - l + 1, res)
                total -= nums[l]
                l += 1

        return 0 if res == float("inf") else res
```

```java
public class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int l = 0, total = 0;
        int res = Integer.MAX_VALUE;

        for (int r = 0; r < nums.length; r++) {
            total += nums[r];
            while (total >= target) {
                res = Math.min(r - l + 1, res);
                total -= nums[l];
                l++;
            }
        }

        return res == Integer.MAX_VALUE ? 0 : res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} target
   * @param {number[]} nums
   * @return {number}
   */
  minSubArrayLen(target: number, nums: number[]): number {
    let l = 0,
      total = 0;
    let res = Infinity;

    for (let r = 0; r < nums.length; r++) {
      total += nums[r];
      while (total >= target) {
        res = Math.min(r - l + 1, res);
        total -= nums[l];
        l++;
      }
    }

    return res === Infinity ? 0 : res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$ extra space.

## 3. Prefix Sum + Binary Search

### Intuition

We can precompute prefix sums so that the sum of any subarray from index `i` to `j` is `prefixSum[j+1] - prefixSum[i]`. Since all numbers are positive, the prefix sum array is strictly increasing. For each starting index `i`, we can binary search for the smallest ending index `j` where the subarray sum is at least `target`.

### Algorithm

1. Build a prefix sum array where `prefixSum[i]` represents the sum of the first `i` elements.
2. For each starting index `i`:
   - Binary search in range `[i, n]` to find the smallest `j` where `prefixSum[j+1] - prefixSum[i] >= target`.
   - If found, update `res` with `j - i + 1`.
3. Return `res % (n + 1)` to handle the case where no valid subarray exists (returns `0`).

::tabs-start

```python
class Solution:
    def minSubArrayLen(self, target: int, nums: List[int]) -> int:
        n = len(nums)
        prefixSum = [0] * (n + 1)
        for i in range(n):
            prefixSum[i + 1] = prefixSum[i] + nums[i]

        res = n + 1
        for i in range(n):
            l, r = i, n
            while l < r:
                mid = (l + r) // 2
                curSum = prefixSum[mid + 1] - prefixSum[i]
                if curSum >= target:
                    r = mid
                else:
                    l = mid + 1
            if l != n:
                res = min(res, l - i + 1)

        return res % (n + 1)
```

```java
public class Solution {
    public int minSubArrayLen(int target, int[] nums) {
        int n = nums.length;
        int[] prefixSum = new int[n + 1];
        for (int i = 0; i < n; i++) {
            prefixSum[i + 1] = prefixSum[i] + nums[i];
        }

        int res = n + 1;
        for (int i = 0; i < n; i++) {
            int l = i, r = n;
            while (l < r) {
                int mid = (l + r) / 2;
                int curSum = prefixSum[mid + 1] - prefixSum[i];
                if (curSum >= target) {
                    r = mid;
                } else {
                    l = mid + 1;
                }
            }
            if (l != n) {
                res = Math.min(res, l - i + 1);
            }
        }

        return res % (n + 1);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} target
   * @param {number[]} nums
   * @return {number}
   */
  minSubArrayLen(target: number, nums: number[]): number {
    const n = nums.length;
    const prefixSum: number[] = new Array(n + 1).fill(0);
    for (let i = 0; i < n; i++) {
      prefixSum[i + 1] = prefixSum[i] + nums[i];
    }

    let res = n + 1;
    for (let i = 0; i < n; i++) {
      let l = i,
        r = n;
      while (l < r) {
        const mid = Math.floor((l + r) / 2);
        const curSum = prefixSum[mid + 1] - prefixSum[i];
        if (curSum >= target) {
          r = mid;
        } else {
          l = mid + 1;
        }
      }
      if (l !== n) {
        res = Math.min(res, l - i + 1);
      }
    }

    return res % (n + 1);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Using Strict Equality Instead of Greater-Than-or-Equal

The problem asks for sum greater than or equal to `target`, not exactly equal. A common bug is checking `if (sum == target)` instead of `if (sum >= target)`. This causes the algorithm to miss valid subarrays where the sum exceeds the target, often returning 0 when a valid answer exists.

### Not Handling the No-Solution Case

When no subarray sums to at least `target`, you must return 0. Initializing `res` to `n + 1` or infinity and forgetting to check this at the end leads to returning invalid values. Always verify whether `res` was ever updated before returning it.

### Shrinking the Window Too Aggressively

In the sliding window approach, some implementations shrink the window by moving the left pointer multiple times in a single iteration without rechecking the sum condition. The correct approach uses a while loop that continues shrinking only as long as `sum >= target`, updating the minimum length at each valid position.
