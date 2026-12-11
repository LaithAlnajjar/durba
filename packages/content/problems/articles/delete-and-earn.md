## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Dynamic Programming** - Understanding how to build solutions from subproblems, similar to House Robber pattern
- **Hash Maps** - Grouping and summing values by key to precompute totals for each unique number
- **Sorting** - Ordering elements to process consecutive values together

## 1. Recursion

### Intuition

When you pick a number `x`, you earn all points from every occurrence of `x`, but you must delete all instances of `x - 1` and `x + 1`. This creates a choice at each distinct value: either take it (and skip the next consecutive value) or skip it. Sorting helps group identical values together, making it easy to sum all occurrences. We recursively explore both choices at each group of identical numbers.

### Algorithm

1. Sort the array to group identical numbers together.
2. Define a recursive function `dfs(i)` starting at index `i`:
   - If `i` is out of bounds, return `0`.
   - Sum all occurrences of `nums[i]` and move `i` past this group.
   - Compute the result of skipping this group: `dfs(new_i)`.
   - Skip any numbers equal to `nums[i] + 1` (they would be deleted if we pick).
   - Compute the result of picking this group: `pick + dfs(after_skipping)`.
   - Return the maximum of picking vs skipping.
3. Call `dfs(0)` and return the result.

::tabs-start

```python
class Solution:
    def deleteAndEarn(self, nums: List[int]) -> int:
        nums.sort()

        def dfs(i):
            if i >= len(nums):
                return 0

            cur = nums[i]
            pick = 0
            while i < len(nums) and nums[i] == cur:
                pick += nums[i]
                i += 1

            res = dfs(i)
            while i < len(nums) and nums[i] == 1 + cur:
                i += 1

            res = max(res, pick + dfs(i))
            return res

        return dfs(0)
```

```java
public class Solution {
    public int deleteAndEarn(int[] nums) {
        Arrays.sort(nums);
        return dfs(nums, 0);
    }

    private int dfs(int[] nums, int i) {
        if (i >= nums.length) return 0;

        int cur = nums[i], pick = 0;
        while (i < nums.length && nums[i] == cur) {
            pick += nums[i];
            i++;
        }

        int res = dfs(nums, i);
        while (i < nums.length && nums[i] == cur + 1) {
            i++;
        }

        res = Math.max(res, pick + dfs(nums, i));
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
  deleteAndEarn(nums: number[]): number {
    nums.sort((a, b) => a - b);

    const dfs = (i: number): number => {
      if (i >= nums.length) return 0;

      let cur = nums[i],
        pick = 0;
      while (i < nums.length && nums[i] === cur) {
        pick += nums[i];
        i++;
      }

      let res = dfs(i);
      while (i < nums.length && nums[i] === cur + 1) {
        i++;
      }

      res = Math.max(res, pick + dfs(i));
      return res;
    };

    return dfs(0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2 ^ n)$
- Space complexity: $O(n)$

## 2. Dynamic Programming (Top-Down)

### Intuition

The recursive solution has overlapping subproblems since we may revisit the same index multiple times. By precomputing the total value for each unique number (sum of all occurrences) and using memoization, we avoid redundant calculations. The problem reduces to: for each unique number, decide whether to take it (earning its total value but skipping the next consecutive number) or skip it.

### Algorithm

1. Build a map where each unique number maps to the sum of all its occurrences.
2. Extract and sort the unique numbers.
3. Create a memo array initialized to `-1`.
4. Define `dfs(i)`:
   - If `i` is out of bounds, return `0`.
   - If `memo[i]` is set, return it.
   - Compute the value of taking `nums[i]`: its total value plus `dfs(i + 2)` if the next number is consecutive, else `dfs(i + 1)`.
   - The result is `max(take, dfs(i + 1))`.
   - Store in memo and return.
5. Return `dfs(0)`.

::tabs-start

```python
class Solution:
    def deleteAndEarn(self, nums: List[int]) -> int:
        val = defaultdict(int)
        for num in nums:
            val[num] += num
        nums = sorted(list(set(nums)))
        memo = [-1] * len(nums)

        def dfs(i):
            if i >= len(nums):
                return 0
            if memo[i] != -1:
                return memo[i]

            res = val[nums[i]]
            if i + 1 < len(nums) and nums[i] + 1 == nums[i + 1]:
                res += dfs(i + 2)
            else:
                res += dfs(i + 1)

            res = max(res, dfs(i + 1))
            memo[i] = res
            return res

        return dfs(0)
```

```java
public class Solution {
    private Map<Integer, Integer> val;
    private int[] memo;

    public int deleteAndEarn(int[] nums) {
        val = new HashMap<>();
        for (int num : nums) {
            val.put(num, val.getOrDefault(num, 0) + num);
        }

        List<Integer> uniqueNums = new ArrayList<>(val.keySet());
        Collections.sort(uniqueNums);
        memo = new int[uniqueNums.size()];
        Arrays.fill(memo, -1);

        return dfs(uniqueNums, 0);
    }

    private int dfs(List<Integer> nums, int i) {
        if (i >= nums.size()) return 0;
        if (memo[i] != -1) return memo[i];

        int res = val.get(nums.get(i));
        if (i + 1 < nums.size() && nums.get(i) + 1 == nums.get(i + 1)) {
            res += dfs(nums, i + 2);
        } else {
            res += dfs(nums, i + 1);
        }

        res = Math.max(res, dfs(nums, i + 1));
        memo[i] = res;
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
  deleteAndEarn(nums: number[]): number {
    const val = new Map<number, number>();
    nums.forEach((num) => {
      val.set(num, (val.get(num) || 0) + num);
    });
    const uniqueNums = Array.from(new Set(nums)).sort((a, b) => a - b);
    const memo: number[] = Array(uniqueNums.length).fill(-1);

    const dfs = (nums: number[], i: number): number => {
      if (i >= nums.length) return 0;
      if (memo[i] !== -1) return memo[i];

      let res = val.get(nums[i])!;
      if (i + 1 < nums.length && nums[i] + 1 === nums[i + 1]) {
        res += dfs(nums, i + 2);
      } else {
        res += dfs(nums, i + 1);
      }

      res = Math.max(res, dfs(nums, i + 1));
      memo[i] = res;
      return res;
    };

    return dfs(uniqueNums, 0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 3. Dynamic Programming (Bottom-Up) - I

### Intuition

We can convert the top-down solution to bottom-up by processing unique numbers from right to left. At each position, we compute the maximum points achievable from that position onward. If the current and next numbers are consecutive, taking the current means skipping the next; otherwise, we can take the current and continue from the next.

### Algorithm

1. Build a map of each unique number to the sum of all its occurrences.
2. Extract and sort the unique numbers.
3. Create a DP array of size `n + 1` initialized to `0`.
4. Iterate from the last unique number to the first:
   - Compute `take` as the value of the current number plus `dp[i + 2]` if the next is consecutive, else `dp[i + 1]`.
   - Set `dp[i] = max(dp[i + 1], take)`.
5. Return `dp[0]`.

::tabs-start

```python
class Solution:
    def deleteAndEarn(self, nums: List[int]) -> int:
        val = defaultdict(int)
        for num in nums:
            val[num] += num
        nums = sorted(list(set(nums)))

        dp = [0] * (len(nums) + 1)
        for i in range(len(nums) - 1, -1, -1):
            take = val[nums[i]]
            if i + 1 < len(nums) and nums[i + 1] == nums[i] + 1:
                take += dp[i + 2]
            else:
                take += dp[i + 1]
            dp[i] = max(dp[i + 1], take)

        return dp[0]
```

```java
public class Solution {
    public int deleteAndEarn(int[] nums) {
        Map<Integer, Integer> val = new HashMap<>();
        for (int num : nums) val.put(num, val.getOrDefault(num, 0) + num);
        List<Integer> sortedNums = new ArrayList<>(val.keySet());
        Collections.sort(sortedNums);

        int[] dp = new int[sortedNums.size() + 1];
        for (int i = sortedNums.size() - 1; i >= 0; i--) {
            int take = val.get(sortedNums.get(i));
            if (i + 1 < sortedNums.size() && sortedNums.get(i + 1) == sortedNums.get(i) + 1) {
                take += dp[i + 2];
            } else {
                take += dp[i + 1];
            }
            dp[i] = Math.max(dp[i + 1], take);
        }

        return dp[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  deleteAndEarn(nums: number[]): number {
    const val = new Map<number, number>();
    nums.forEach((num) => val.set(num, (val.get(num) || 0) + num));
    const sortedNums = Array.from(val.keys()).sort((a, b) => a - b);

    const dp: number[] = Array(sortedNums.length + 1).fill(0);
    for (let i = sortedNums.length - 1; i >= 0; i--) {
      let take = val.get(sortedNums[i])!;
      if (i + 1 < sortedNums.length && sortedNums[i + 1] === sortedNums[i] + 1) {
        take += dp[i + 2];
      } else {
        take += dp[i + 1];
      }
      dp[i] = Math.max(dp[i + 1], take);
    }

    return dp[0];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 4. Dynamic Programming (Bottom-Up) - II

### Intuition

Instead of working with unique sorted numbers, we can use an array indexed by the numbers themselves (`0` to max). Each index stores the total points for that number. This transforms the problem into the classic House Robber problem: you cannot take adjacent indices. We iterate backward, and at each position, choose the maximum of skipping it or taking it plus the result two positions ahead.

### Algorithm

1. Find the maximum value `m` in the array.
2. Create a DP array of size `m + 2` initialized to `0`.
3. For each number in the input, add it to `dp[num]` (accumulating total points per number).
4. Iterate from `m - 1` down to `1`:
   - Set `dp[i] = max(dp[i + 1], dp[i + 2] + dp[i])`.
5. Return `dp[1]`.

::tabs-start

```python
class Solution:
    def deleteAndEarn(self, nums: List[int]) -> int:
        m = max(nums)
        dp = [0] * (m + 2)

        for num in nums:
            dp[num] += num
        for i in range(m - 1, 0, -1):
            dp[i] = max(dp[i + 1], dp[i + 2] + dp[i])

        return dp[1]
```

```java
public class Solution {
    public int deleteAndEarn(int[] nums) {
        int m = 0;
        for (int num : nums) m = Math.max(m, num);

        int[] dp = new int[m + 2];
        for (int num : nums) dp[num] += num;
        for (int i = m - 1; i > 0; i--) {
            dp[i] = Math.max(dp[i + 1], dp[i + 2] + dp[i]);
        }
        return dp[1];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  deleteAndEarn(nums: number[]): number {
    const m = Math.max(...nums);
    const dp = new Int32Array(m + 2);
    for (let num of nums) {
      dp[num] += num;
    }

    for (let i = m - 1; i > 0; i--) {
      dp[i] = Math.max(dp[i + 1], dp[i + 2] + dp[i]);
    }
    return dp[1];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n)$
- Space complexity: $O(m)$

> Where $m$ is the maximum element in the array and $n$ is the size of the array.

## 5. Dynamic Programming (Space Optimized)

### Intuition

We only need to track the maximum earnings for the previous two positions, similar to the space-optimized House Robber solution. By iterating through sorted unique numbers and maintaining two variables, we can reduce space complexity. When consecutive numbers differ by more than `1`, there is no conflict, so we can add the current earnings directly.

### Algorithm

1. Build a map of each unique number to the sum of all its occurrences.
2. Sort the unique numbers.
3. Initialize `earn1 = 0` and `earn2 = 0` to track the max earnings at the previous two positions.
4. Iterate through the sorted unique numbers:
   - If the current number is consecutive to the previous, we have a choice: `earn2 = max(curEarn + earn1, earn2)`.
   - If not consecutive, we can freely take the current: `earn2 = curEarn + earn2`.
   - Update `earn1` to the old `earn2` before modifying.
5. Return `earn2`.

::tabs-start

```python
class Solution:
    def deleteAndEarn(self, nums: List[int]) -> int:
        count = Counter(nums)
        nums = sorted(list(set(nums)))

        earn1, earn2 = 0, 0
        for i in range(len(nums)):
            curEarn = nums[i] * count[nums[i]]
            if i > 0 and nums[i] == nums[i - 1] + 1:
                temp = earn2
                earn2 = max(curEarn + earn1, earn2)
                earn1 = temp
            else:
                temp = earn2
                earn2 = curEarn + earn2
                earn1 = temp
        return earn2
```

```java
public class Solution {
    public int deleteAndEarn(int[] nums) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int num : nums) count.put(num, count.getOrDefault(num, 0) + num);
        List<Integer> uniqueNums = new ArrayList<>(count.keySet());
        Collections.sort(uniqueNums);

        int earn1 = 0, earn2 = 0;
        for (int i = 0; i < uniqueNums.size(); i++) {
            int curEarn = count.get(uniqueNums.get(i));
            if (i > 0 && uniqueNums.get(i) == uniqueNums.get(i - 1) + 1) {
                int temp = earn2;
                earn2 = Math.max(curEarn + earn1, earn2);
                earn1 = temp;
            } else {
                int temp = earn2;
                earn2 = curEarn + earn2;
                earn1 = temp;
            }
        }
        return earn2;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number}
   */
  deleteAndEarn(nums: number[]): number {
    const count = new Map<number, number>();
    nums.forEach((num) => count.set(num, (count.get(num) || 0) + num));
    const uniqueNums = [...count.keys()].sort((a, b) => a - b);

    let earn1 = 0,
      earn2 = 0;
    for (let i = 0; i < uniqueNums.length; i++) {
      const curEarn = count.get(uniqueNums[i])!;
      if (i > 0 && uniqueNums[i] === uniqueNums[i - 1] + 1) {
        const temp = earn2;
        earn2 = Math.max(curEarn + earn1, earn2);
        earn1 = temp;
      } else {
        const temp = earn2;
        earn2 = curEarn + earn2;
        earn1 = temp;
      }
    }
    return earn2;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Not Summing All Occurrences

When you pick a number, you earn points from every occurrence of that number in the array. A common mistake is only counting it once instead of summing all instances.

```python
# Wrong: only counts one occurrence
val[num] = num

# Correct: sum all occurrences
val[num] += num
```

### Forgetting to Skip Adjacent Values

When you earn points for a number `x`, you must delete all instances of `x-1` and `x+1`. This means if you pick a value, you cannot pick the consecutive values. Missing this skip logic leads to incorrect results.

```python
# Wrong: doesn't skip consecutive numbers
res = val[nums[i]] + dfs(i + 1)

# Correct: skip next if consecutive
if nums[i] + 1 == nums[i + 1]:
    res = val[nums[i]] + dfs(i + 2)
else:
    res = val[nums[i]] + dfs(i + 1)
```

### Treating Non-Consecutive Numbers as Adjacent

In the House Robber transformation, only consecutive numbers conflict. If numbers have gaps (e.g., 2 and 5), both can be taken without any penalty. Treating all numbers as adjacent loses points.

```python
# Wrong: always treats as adjacent
earn2 = max(curEarn + earn1, earn2)

# Correct: check if actually consecutive
if i > 0 and nums[i] == nums[i - 1] + 1:
    earn2 = max(curEarn + earn1, earn2)
else:
    earn2 = curEarn + earn2  # No conflict, add freely
```
