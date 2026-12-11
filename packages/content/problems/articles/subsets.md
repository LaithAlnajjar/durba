## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Recursion** - Used to explore the decision tree where each element is either included or excluded
- **Backtracking** - Needed to undo choices (remove elements) after exploring one branch of the decision tree
- **Bit Manipulation** - Alternative approach uses bitmasks to represent subset membership

## 1. Backtracking

### Intuition

The idea is to build all possible subsets by making a choice at each step:
for every number, we have two options — **include it** or **exclude it**.
This naturally forms a decision tree.

Backtracking helps us explore both choices:

- Add the current number → explore further
- Remove it (undo) → explore without it

Whenever we reach the end of the array, the current list represents one
complete subset, so we store it.

This systematically generates all 2ⁿ subsets.

### Algorithm

1. Maintain:
   - `res` → final list of all subsets
   - `subset` → current subset being built
2. Define a recursive function `dfs(i)`:
   - If `i` equals the length of the input:
     - Add a copy of `subset` to `res`
     - Return
   - **Choice 1: include `nums[i]`**
     - Append number to `subset`
     - Recurse to next index
     - Remove the number (backtrack)
   - **Choice 2: skip `nums[i]`**
     - Recurse to next index
3. Start recursion with `dfs(0)`
4. Return `res`

::tabs-start

```python
class Solution:
    def subsets(self, nums: List[int]) -> List[List[int]]:
        res = []
        subset = []

        def dfs(i):
            if i >= len(nums):
                res.append(subset.copy())
                return
            subset.append(nums[i])
            dfs(i + 1)
            subset.pop()
            dfs(i + 1)

        dfs(0)
        return res
```

```java
public class Solution {

    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        List<Integer> subset = new ArrayList<>();
        dfs(nums, 0, subset, res);
        return res;
    }

    private void dfs(int[] nums, int i, List<Integer> subset, List<List<Integer>> res) {
        if (i >= nums.length) {
            res.add(new ArrayList<>(subset));
            return;
        }
        subset.add(nums[i]);
        dfs(nums, i + 1, subset, res);
        subset.remove(subset.size() - 1);
        dfs(nums, i + 1, subset, res);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[][]}
   */
  subsets(nums: number[]): number[][] {
    const res: number[][] = [];
    const subset: number[] = [];
    this.dfs(nums, 0, subset, res);
    return res;
  }

  /**
   * @param {number[]} nums
   * @param {number} i
   * @param {number[]} subset
   * @param {number[][]} res
   * @return {void}
   */
  dfs(nums: number[], i: number, subset: number[], res: number[][]): void {
    if (i >= nums.length) {
      res.push([...subset]);
      return;
    }
    subset.push(nums[i]);
    this.dfs(nums, i + 1, subset, res);
    subset.pop();
    this.dfs(nums, i + 1, subset, res);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * 2 ^ n)$
- Space complexity:
  - $O(n)$ extra space.
  - $O(2 ^ n)$ for the output list.

## 2. Iteration

### Intuition

Start with just one subset: the empty set `[]`.

For every number in the array, we take all the subsets we have so far and
create **new subsets by adding the current number to each of them**.

Example:

- Start: `[[]]`
- Add `1` → `[[], [1]]`
- Add `2` → `[[], [1], [2], [1,2]]`
- Add `3` → `[[], [1], [2], [1,2], [3], [1,3], [2,3], [1,2,3]]`

Each step doubles the number of subsets.

### Algorithm

1. Initialize `res = [[]]` (start with empty subset).
2. For each number `num` in the input array:
   - For every subset already in `res`:
     - Create a new subset that includes `num`
   - Append all these newly created subsets to `res`.
3. Return `res` after processing all numbers.

::tabs-start

```python
class Solution:
    def subsets(self, nums: List[int]) -> List[List[int]]:
        res = [[]]

        for num in nums:
            res += [subset + [num] for subset in res]

        return res
```

```java
public class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        res.add(new ArrayList<>());

        for (int num : nums) {
            int size = res.size();
            for (int i = 0; i < size; i++) {
                List<Integer> subset = new ArrayList<>(res.get(i));
                subset.add(num);
                res.add(subset);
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
   * @return {number[][]}
   */
  subsets(nums: number[]): number[][] {
    let res: number[][] = [[]];

    for (let num of nums) {
      let size = res.length;
      for (let i = 0; i < size; i++) {
        let subset = res[i].slice();
        subset.push(num);
        res.push(subset);
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * 2 ^ n)$
- Space complexity:
  - $O(n)$ extra space.
  - $O(2 ^ n)$ for the output list.

## 3. Bit Manipulation

## Intuition

Every subset can be represented using bits.

For an array of length `n`, there are `2^n` possible subsets.
Each subset corresponds to a number from `0` to `2^n - 1`.

Example for `nums = [a, b, c]`:

- `000` → choose nothing → `[]`
- `001` → choose `c`
- `010` → choose `b`
- `011` → choose `b, c`
- `100` → choose `a`
- ...and so on.

Each bit tells us whether to _include_ the corresponding element.

So for every integer `i` from `0` to `(1 << n) - 1`:

- Check each bit `j` of `i`
- If bit `j` is `1`, include `nums[j]` in the current subset.

## Algorithm

1. Let `n` be the length of `nums`.
2. Loop `i` from `0` to `(1 << n) - 1` (this generates all bitmasks).
3. For each `i`, build a subset:
   - For each position `j` from `0` to `n - 1`:
     - If the `j`-th bit of `i` is set, include `nums[j]` in the subset.
4. Add the subset to the result list.
5. Return all subsets.

::tabs-start

```python
class Solution:
    def subsets(self, nums: List[int]) -> List[List[int]]:
        n = len(nums)
        res = []
        for i in range(1 << n):
            subset = [nums[j] for j in range(n) if (i & (1 << j))]
            res.append(subset)
        return res
```

```java
public class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        int n = nums.length;
        List<List<Integer>> res = new ArrayList<>();
        for (int i = 0; i < (1 << n); i++) {
            List<Integer> subset = new ArrayList<>();
            for (int j = 0; j < n; j++) {
                if ((i & (1 << j)) != 0) {
                    subset.add(nums[j]);
                }
            }
            res.add(subset);
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[][]}
   */
  subsets(nums: number[]): number[][] {
    let res: number[][] = [];
    let n = nums.length;
    for (let i = 0; i < 1 << n; i++) {
      let subset: number[] = [];
      for (let j = 0; j < n; j++) {
        if (i & (1 << j)) {
          subset.push(nums[j]);
        }
      }
      res.push(subset);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * 2 ^ n)$
- Space complexity:
  - $O(n)$ extra space.
  - $O(2 ^ n)$ for the output list.

## Common Pitfalls

### Modifying the Subset After Adding to Result

When adding a subset to the result list, you must add a copy of the current subset. Otherwise, backtracking modifications will alter subsets already in the result.

```python
# Wrong: adds reference that gets modified later
res.append(subset)
# Correct: add a copy
res.append(subset[:])  # or list(subset)
```

### Forgetting the Empty Subset

The power set always includes the empty subset `[]`. Forgetting to initialize with an empty subset or starting the iteration incorrectly will miss this case.

### Incorrect Index Handling in Backtracking

When recursing, start from `i + 1` to avoid reusing the same element and to prevent duplicate subsets. Starting from `0` or `i` generates incorrect results.

```python
# Wrong: includes current element again
for j in range(i, len(nums)):
# Correct: start from next element
for j in range(i + 1, len(nums)):
```

### Integer Overflow in Bitmask Approach

For the bitmask solution, `1 << n` can overflow for large `n`. In most languages, this limits the approach to around 30 elements, though problem constraints usually keep `n` small.
