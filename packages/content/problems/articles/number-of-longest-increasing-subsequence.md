## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Dynamic Programming** - Both top-down (memoization) and bottom-up approaches for counting subproblems
- **Longest Increasing Subsequence (LIS)** - Understanding the classic LIS problem and its O(n^2) DP solution
- **Recursion with Backtracking** - Exploring all possible subsequences by making choices at each position
- **Binary Search** - Used in the optimized O(n log n) solution for efficient lookups
- **Prefix Sums** - Accumulating counts to efficiently query ranges in the optimized approach

## 1. Recursion

### Intuition

The brute force approach explores every possible increasing subsequence by trying each element as a potential starting point. From each position, we recursively extend the subsequence by considering all future elements that are strictly greater than the current one. As we explore, we track the longest length found so far and count how many subsequences achieve that length. If we find a longer subsequence, we reset the count. If we find another subsequence of the same maximum length, we increment the count.

### Algorithm

1. Initialize `LIS` to track the maximum length found and `res` to count subsequences of that length.
2. For each index `i`, start a `dfs` that treats element `i` as the beginning of a subsequence.
3. In the `dfs`:
   - If the current length exceeds `LIS`, update `LIS` and reset `res` to `1`.
   - If the current length equals `LIS`, increment `res`.
   - Try extending the subsequence with any element `j > i` where `nums[j] > nums[i]`.
4. Return `res` after exploring all starting positions.

::tabs-start

```python
class Solution:
    def findNumberOfLIS(self, nums: List[int]) -> int:
        LIS = 0
        res = 0

        def dfs(i, length):
            nonlocal LIS, res
            if LIS < length:
                LIS = length
                res = 1
            elif LIS == length:
                res += 1

            for j in range(i + 1, len(nums)):
                if nums[j] <= nums[i]:
                    continue
                dfs(j, length + 1)

        for i in range(len(nums)):
            dfs(i, 1)
        return res
```

```java
public class Solution {
    private int LIS = 0;
    private int res = 0;

    public int findNumberOfLIS(int[] nums) {
        for (int i = 0; i < nums.length; i++) {
            dfs(nums, i, 1);
        }
        return res;
    }

    private void dfs(int[] nums, int i, int length) {
        if (LIS < length) {
            LIS = length;
            res = 1;
        } else if (LIS == length) {
            res++;
        }

        for (int j = i + 1; j < nums.length; j++) {
            if (nums[j] <= nums[i]) {
                continue;
            }
            dfs(nums, j, length + 1);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  findNumberOfLIS(nums: number[]): number {
    let LIS = 0;
    let res = 0;

    const dfs = (i: number, length: number): void => {
      if (LIS < length) {
        LIS = length;
        res = 1;
      } else if (LIS === length) {
        res++;
      }

      for (let j = i + 1; j < nums.length; j++) {
        if (nums[j] <= nums[i]) continue;
        dfs(j, length + 1);
      }
    };

    for (let i = 0; i < nums.length; i++) {
      dfs(i, 1);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ n)$
- Space complexity: $O(n)$

## 2. Dynamic Programming (Top-Down)

### Intuition

The recursive solution has overlapping subproblems since we repeatedly compute the longest increasing subsequence starting from the same index. By using memoization, we can store the result for each starting position after computing it once. For each index, we store both the length of the longest increasing subsequence starting there and the count of such subsequences. When we revisit an index, we simply return the cached result instead of recomputing.

### Algorithm

1. Create a memoization structure `dp` to store `(maxLen, maxCnt)` for each index.
2. For each index `i`, call `dfs(i)` which:
   - Returns immediately if the result is already cached.
   - Initializes `maxLen = 1` and `maxCnt = 1` (the element itself forms a subsequence of length `1`).
   - For each `j > i` where `nums[j] > nums[i]`, recursively compute the result for `j`.
   - If `1 + length[j]` exceeds `maxLen`, update `maxLen` and set `maxCnt` to `count[j]`.
   - If `1 + length[j]` equals `maxLen`, add `count[j]` to `maxCnt`.
   - Cache and return `(maxLen, maxCnt)`.
3. Aggregate results from all starting positions and return the count for the global maximum length.

::tabs-start

```python
class Solution:
    def findNumberOfLIS(self, nums: List[int]) -> int:
        dp = {}

        def dfs(i):
            if i in dp:
                return

            maxLen = maxCnt = 1
            for j in range(i + 1, len(nums)):
                if nums[j] > nums[i]:
                    dfs(j)
                    length, count = dp[j]
                    if 1 + length > maxLen:
                        maxLen = length + 1
                        maxCnt = count
                    elif 1 + length == maxLen:
                        maxCnt += count
            dp[i] = (maxLen, maxCnt)

        lenLIS = res = 0
        for i in range(len(nums)):
            dfs(i)
            maxLen, maxCnt = dp[i]
            if maxLen > lenLIS:
                lenLIS = maxLen
                res = maxCnt
            elif maxLen == lenLIS:
                res += maxCnt

        return res
```

```java
public class Solution {
    private int[][] dp;

    public int findNumberOfLIS(int[] nums) {
        int n = nums.length;
        dp = new int[n][2]; // dp[i][0] = maxLen, dp[i][1] = maxCnt

        for (int i = 0; i < n; i++) {
            dp[i][0] = dp[i][1] = -1;
        }

        int lenLIS = 0, res = 0;
        for (int i = 0; i < n; i++) {
            dfs(nums, i);
            int[] result = dp[i];
            if (result[0] > lenLIS) {
                lenLIS = result[0];
                res = result[1];
            } else if (result[0] == lenLIS) {
                res += result[1];
            }
        }
        return res;
    }

    private void dfs(int[] nums, int i) {
        if (dp[i][0] != -1) return;

        int maxLen = 1, maxCnt = 1;
        for (int j = i + 1; j < nums.length; j++) {
            if (nums[j] > nums[i]) {
                dfs(nums, j);
                int[] next = dp[j];
                if (1 + next[0] > maxLen) {
                    maxLen = 1 + next[0];
                    maxCnt = next[1];
                } else if (1 + next[0] == maxLen) {
                    maxCnt += next[1];
                }
            }
        }

        dp[i] = new int[]{maxLen, maxCnt};
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  findNumberOfLIS(nums: number[]): number {
    const dp = new Map<number, number[]>();

    const dfs = (i: number): void => {
      if (dp.has(i)) return;

      let maxLen = 1,
        maxCnt = 1;
      for (let j = i + 1; j < nums.length; j++) {
        if (nums[j] > nums[i]) {
          dfs(j);
          const [length, count] = dp.get(j)!;
          if (1 + length > maxLen) {
            maxLen = 1 + length;
            maxCnt = count;
          } else if (1 + length === maxLen) {
            maxCnt += count;
          }
        }
      }
      dp.set(i, [maxLen, maxCnt]);
    };

    let lenLIS = 0,
      res = 0;
    for (let i = 0; i < nums.length; i++) {
      dfs(i);
      const [maxLen, maxCnt] = dp.get(i)!;
      if (maxLen > lenLIS) {
        lenLIS = maxLen;
        res = maxCnt;
      } else if (maxLen === lenLIS) {
        res += maxCnt;
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 3. Dynamic Programming (Bottom-Up)

### Intuition

Instead of using recursion with memoization, we can iterate through the array in reverse order and build up the solution. For each position, we look at all positions to its right and determine the longest increasing subsequence that can be formed starting from the current position. This approach naturally ensures that when we process position `i`, all positions `j > i` have already been computed, giving us the information we need.

### Algorithm

1. Create a DP array where `dp[i] = [maxLen, maxCnt]` represents the longest increasing subsequence starting at index `i` and the count of such subsequences.
2. Iterate from right to left (from `n-1` to `0`).
3. For each index `i`:
   - Initialize `maxLen = 1` and `maxCnt = 1`.
   - For each `j > i` where `nums[j] > nums[i]`:
     - If `dp[j][0] + 1 > maxLen`, update `maxLen` and set `maxCnt = dp[j][1]`.
     - If `dp[j][0] + 1 == maxLen`, add `dp[j][1]` to `maxCnt`.
   - Store `dp[i] = [maxLen, maxCnt]`.
   - Update the global maximum length and result count accordingly.
4. Return the count of subsequences with the maximum length.

::tabs-start

```python
class Solution:
    def findNumberOfLIS(self, nums: List[int]) -> int:
        n = len(nums)
        dp = [[0, 0] for _ in range(n)]
        lenLIS, res = 0, 0

        for i in range(n - 1, -1, -1):
            maxLen, maxCnt = 1, 1
            for j in range(i + 1, n):
                if nums[j] > nums[i]:
                    length, count = dp[j]
                    if length + 1 > maxLen:
                        maxLen, maxCnt = length + 1, count
                    elif length + 1 == maxLen:
                        maxCnt += count

            if maxLen > lenLIS:
                lenLIS, res = maxLen, maxCnt
            elif maxLen == lenLIS:
                res += maxCnt
            dp[i] = [maxLen, maxCnt]

        return res
```

```java
public class Solution {
    public int findNumberOfLIS(int[] nums) {
        int n = nums.length;
        int[][] dp = new int[n][2];
        int lenLIS = 0, res = 0;

        for (int i = n - 1; i >= 0; i--) {
            int maxLen = 1, maxCnt = 1;
            for (int j = i + 1; j < n; j++) {
                if (nums[j] > nums[i]) {
                    int length = dp[j][0];
                    int count = dp[j][1];
                    if (length + 1 > maxLen) {
                        maxLen = length + 1;
                        maxCnt = count;
                    } else if (length + 1 == maxLen) {
                        maxCnt += count;
                    }
                }
            }

            if (maxLen > lenLIS) {
                lenLIS = maxLen;
                res = maxCnt;
            } else if (maxLen == lenLIS) {
                res += maxCnt;
            }
            dp[i][0] = maxLen;
            dp[i][1] = maxCnt;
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
  findNumberOfLIS(nums: number[]): number {
    const n = nums.length;
    const dp: number[][] = Array.from({ length: n }, () => [0, 0]);
    let lenLIS = 0,
      res = 0;

    for (let i = n - 1; i >= 0; i--) {
      let maxLen = 1,
        maxCnt = 1;
      for (let j = i + 1; j < n; j++) {
        if (nums[j] > nums[i]) {
          const [length, count] = dp[j];
          if (length + 1 > maxLen) {
            maxLen = length + 1;
            maxCnt = count;
          } else if (length + 1 === maxLen) {
            maxCnt += count;
          }
        }
      }

      if (maxLen > lenLIS) {
        lenLIS = maxLen;
        res = maxCnt;
      } else if (maxLen === lenLIS) {
        res += maxCnt;
      }
      dp[i] = [maxLen, maxCnt];
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 4. Dynamic Programming (Binary Search + Prefix Sum)

### Intuition

The `O(n^2)` DP solution can be optimized by using binary search and prefix sums. The key insight is to organize elements by the length of the longest increasing subsequence ending at them. For each length, we maintain a list of elements sorted in decreasing order along with cumulative counts. When processing a new element, we use binary search to find where it fits and to count how many subsequences of the previous length can be extended by this element.

### Algorithm

1. Initialize `dp` as a list of lists, where `dp[len]` contains pairs `(value, cumulative_count)` representing elements that end an increasing subsequence of length `len+1`.
2. For each element in the array:
   - Use binary search (`bs1`) to find the longest subsequence length this element can extend.
   - Use binary search (`bs2`) on the previous length's list to count how many subsequences can be extended (those with values less than the current element).
   - If this element extends the maximum length, create a new entry in `dp`.
   - Otherwise, append the element to the appropriate length bucket with updated cumulative count.
3. The answer is the cumulative count in the last entry of the longest length bucket.

::tabs-start

```python
class Solution:
    def findNumberOfLIS(self, nums: List[int]) -> int:
        n = len(nums)
        dp = [[[0, 0], [nums[0], 1]]]

        def bs1(num):
            l, r = 0, len(dp) - 1
            j = len(dp) - 1
            while l <= r:
                mid = (l + r) // 2
                if dp[mid][-1][0] < num:
                    l = mid + 1
                else:
                    j = mid
                    r = mid - 1
            return j

        def bs2(i, num):
            if i < 0:
                return 1
            l, r = 1, len(dp[i]) - 1
            j = 0
            while l <= r:
                mid = (l + r) // 2
                if dp[i][mid][0] >= num:
                    j = mid
                    l = mid + 1
                else:
                    r = mid - 1
            return dp[i][-1][1] - dp[i][j][1]

        LIS = 1
        for i in range(1, n):
            num = nums[i]
            if num > dp[-1][-1][0]:
                count = bs2(LIS - 1, num)
                dp.append([[0, 0], [num, count]])
                LIS += 1
            else:
                j = bs1(num)
                count = bs2(j - 1, num)
                dp[j].append([num, dp[j][-1][1] + count])

        return dp[-1][-1][1]
```

```java
public class Solution {
    public int findNumberOfLIS(int[] nums) {
        int n = nums.length;
        List<List<int[]>> dp = new ArrayList<>();
        List<int[]> first = new ArrayList<>();
        first.add(new int[]{0, 0});
        first.add(new int[]{nums[0], 1});
        dp.add(first);

        int LIS = 1;

        for (int i = 1; i < n; i++) {
            int num = nums[i];
            if (num > dp.get(dp.size() - 1).get(dp.get(dp.size() - 1).size() - 1)[0]) {
                int count = bs2(dp, LIS - 1, num);
                List<int[]> newList = new ArrayList<>();
                newList.add(new int[]{0, 0});
                newList.add(new int[]{num, count});
                dp.add(newList);
                LIS++;
            } else {
                int j = bs1(dp, num);
                int count = bs2(dp, j - 1, num);
                List<int[]> list = dp.get(j);
                int[] last = list.get(list.size() - 1);
                list.add(new int[]{num, last[1] + count});
            }
        }

        return dp.get(dp.size() - 1).get(dp.get(dp.size() - 1).size() - 1)[1];
    }

    private int bs1(List<List<int[]>> dp, int num) {
        int l = 0, r = dp.size() - 1, j = dp.size() - 1;
        while (l <= r) {
            int mid = (l + r) / 2;
            if (dp.get(mid).get(dp.get(mid).size() - 1)[0] < num) {
                l = mid + 1;
            } else {
                j = mid;
                r = mid - 1;
            }
        }
        return j;
    }

    private int bs2(List<List<int[]>> dp, int i, int num) {
        if (i < 0) return 1;
        int l = 1, r = dp.get(i).size() - 1, j = 0;
        while (l <= r) {
            int mid = (l + r) / 2;
            if (dp.get(i).get(mid)[0] >= num) {
                j = mid;
                l = mid + 1;
            } else {
                r = mid - 1;
            }
        }
        return dp.get(i).get(dp.get(i).size() - 1)[1] - dp.get(i).get(j)[1];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  findNumberOfLIS(nums: number[]): number {
    const dp: number[][][] = [
      [
        [0, 0],
        [nums[0], 1],
      ],
    ];
    let LIS = 1;

    const bs1 = (num: number): number => {
      let l = 0,
        r = dp.length - 1,
        j = dp.length - 1;
      while (l <= r) {
        const mid = Math.floor((l + r) / 2);
        if (dp[mid][dp[mid].length - 1][0] < num) {
          l = mid + 1;
        } else {
          j = mid;
          r = mid - 1;
        }
      }
      return j;
    };

    const bs2 = (i: number, num: number): number => {
      if (i < 0) return 1;
      let l = 1,
        r = dp[i].length - 1,
        j = 0;
      while (l <= r) {
        const mid = Math.floor((l + r) / 2);
        if (dp[i][mid][0] >= num) {
          j = mid;
          l = mid + 1;
        } else {
          r = mid - 1;
        }
      }
      return (dp[i][dp[i].length - 1][1] - dp[i][j][1]) | 0;
    };

    for (let i = 1; i < nums.length; i++) {
      const num = nums[i];
      if (num > dp[dp.length - 1][dp[dp.length - 1].length - 1][0]) {
        const count = bs2(LIS - 1, num);
        dp.push([
          [0, 0],
          [num, count],
        ]);
        LIS++;
      } else {
        const j = bs1(num);
        const count = bs2(j - 1, num);
        dp[j].push([num, (dp[j][dp[j].length - 1][1] + count) | 0]);
      }
    }

    return dp[dp.length - 1][dp[dp.length - 1].length - 1][1];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n\log n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Only Counting LIS Length Without Tracking Count

This problem requires counting how many subsequences achieve the maximum length, not just finding the length itself. A common mistake is to reuse standard LIS code that only tracks length. You must maintain both the length and the count of subsequences reaching that length at each position.

### Resetting Count Instead of Accumulating

When finding a subsequence of the same maximum length, you should add to the count, not reset it. Only reset the count when you find a strictly longer subsequence. Confusing these cases leads to undercounting valid subsequences.

### Using Non-Strict Inequality for Increasing Check

The problem asks for strictly increasing subsequences. Using `nums[j] >= nums[i]` instead of `nums[j] > nums[i]` will incorrectly include equal elements, leading to wrong answers on inputs with duplicate values.
