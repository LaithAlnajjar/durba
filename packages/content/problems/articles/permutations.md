## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Recursion** - Building permutations by reducing to smaller subproblems
- **Backtracking** - Exploring choices, then undoing them to try alternatives
- **Arrays and List Operations** - Inserting elements at various positions and swapping
- **Bit Manipulation (Optional)** - Using bitmasks to efficiently track used elements

## 1. Recursion

### Intuition

The idea is to generate permutations by **building them from smaller permutations**.

- If the list is empty → the only permutation is `[]`.
- Otherwise:
  1. Take the first number of the list.
  2. Recursively get all permutations of the remaining numbers.
  3. For each smaller permutation, insert the first number into **every possible position**.
     - Example:
       If smaller permutation = `[2,3]` and new number = `1`,
       we create: `[1,2,3]`, `[2,1,3]`, `[2,3,1]`.

This works because inserting the new number in all positions ensures we build all unique permutations.

### Algorithm

1. If `nums` is empty → return `[[]]`.
2. Recursively call `permute(nums[1:])` to get permutations of the smaller list.
3. For each permutation:
   - Insert `nums[0]` at every position:
     - From index `0` to `len(permutation)`
   - Add each new list to the result.
4. Return the final result containing all permutations.

::tabs-start

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        if len(nums) == 0:
            return [[]]

        perms = self.permute(nums[1:])
        res = []
        for p in perms:
            for i in range(len(p) + 1):
                p_copy = p.copy()
                p_copy.insert(i, nums[0])
                res.append(p_copy)
        return res
```

```java
public class Solution {
    public List<List<Integer>> permute(int[] nums) {
        if (nums.length == 0) {
            return Arrays.asList(new ArrayList<>());
        }

        List<List<Integer>> perms = permute(Arrays.copyOfRange(nums, 1, nums.length));
        List<List<Integer>> res = new ArrayList<>();
        for (List<Integer> p : perms) {
            for (int i = 0; i <= p.size(); i++) {
                List<Integer> p_copy = new ArrayList<>(p);
                p_copy.add(i, nums[0]);
                res.add(p_copy);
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
  permute(nums: number[]): number[][] {
    if (nums.length === 0) {
      return [[]];
    }

    let perms = this.permute(nums.slice(1));
    let res: number[][] = [];
    for (let p of perms) {
      for (let i = 0; i <= p.length; i++) {
        let p_copy = p.slice();
        p_copy.splice(i, 0, nums[0]);
        res.push(p_copy);
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n! * n ^ 2)$
- Space complexity: $O(n! * n)$ for the output list.

## 2. Iteration

### Intuition

We build permutations step-by-step using **iteration instead of recursion**.

Start with one empty permutation: `[]`.

For each number in `nums`, we take all existing permutations and **insert the new number into every possible position**.

Example building process for `[1,2,3]`:

- Start: `[]`
- Insert `1` → `[1]`
- Insert `2` into every position of `[1]` → `[2,1]`, `[1,2]`
- Insert `3` into every position of each permutation:
  - For `[2,1]` → `[3,2,1]`, `[2,3,1]`, `[2,1,3]`
  - For `[1,2]` → `[3,1,2]`, `[1,3,2]`, `[1,2,3]`

By inserting each number in all positions of all existing permutations, we generate all possible permutations.

### Algorithm

1. Start with `perms = [[]]`.
2. For each number `num` in `nums`:
   - Create a new list `new_perms`.
   - For every permutation `p` in `perms`:
     - Insert `num` into every index `0..len(p)` to create new permutations.
     - Add each new permutation to `new_perms`.
   - Replace `perms` with `new_perms`.
3. Return `perms` as the final list of all permutations.

::tabs-start

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        perms = [[]]
        for num in nums:
            new_perms = []
            for p in perms:
                for i in range(len(p) + 1):
                    p_copy = p.copy()
                    p_copy.insert(i, num)
                    new_perms.append(p_copy)
            perms = new_perms
        return perms
```

```java
public class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> perms = new ArrayList<>();
        perms.add(new ArrayList<>());

        for (int num : nums) {
            List<List<Integer>> new_perms = new ArrayList<>();
            for (List<Integer> p : perms) {
                for (int i = 0; i <= p.size(); i++) {
                    List<Integer> p_copy = new ArrayList<>(p);
                    p_copy.add(i, num);
                    new_perms.add(p_copy);
                }
            }
            perms = new_perms;
        }
        return perms;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[][]}
   */
  permute(nums: number[]): number[][] {
    let perms: number[][] = [[]];
    for (let num of nums) {
      let new_perms: number[][] = [];
      for (let p of perms) {
        for (let i = 0; i <= p.length; i++) {
          let p_copy = p.slice();
          p_copy.splice(i, 0, num);
          new_perms.push(p_copy);
        }
      }
      perms = new_perms;
    }
    return perms;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n! * n ^ 2)$
- Space complexity: $O(n! * n)$ for the output list.

## 3. Backtracking

### Intuition

Backtracking builds permutations by **choosing numbers one-by-one** and exploring all possible orders.

At every step:

- We pick a number that has not been used yet.
- Add it to the current permutation.
- Recursively continue building.
- When we reach a full permutation (length == len(nums)), we save it.
- Then we **undo the last choice** (backtrack) and try a different number.

We use a `pick` array to mark which elements are already used, ensuring each number appears only once per permutation.

This method explores a decision tree where each level chooses the next number until all numbers are used.

### Algorithm

1. Maintain:
   - `perm`: the current permutation being built.
   - `pick[i]`: whether `nums[i]` is already used.
   - `res`: list of all completed permutations.
2. If `len(perm) == len(nums)`, add a copy to `res`.
3. Loop through all indices `i`:
   - If `pick[i]` is `false`:
     - Mark `pick[i]` as `true`.
     - Add `nums[i]` to `perm`.
     - Recurse to build further.
     - Backtrack: remove `nums[i]` and mark `pick[i]` as `false`.
4. Return `res`.

::tabs-start

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        self.res = []
        self.backtrack([], nums, [False] * len(nums))
        return self.res

    def backtrack(self, perm: List[int], nums: List[int], pick: List[bool]):
        if len(perm) == len(nums):
            self.res.append(perm[:])
            return
        for i in range(len(nums)):
            if not pick[i]:
                perm.append(nums[i])
                pick[i] = True
                self.backtrack(perm, nums, pick)
                perm.pop()
                pick[i] = False
```

```java
public class Solution {
    List<List<Integer>> res;
    public List<List<Integer>> permute(int[] nums) {
        res = new ArrayList<>();
        backtrack(new ArrayList<>(), nums, new boolean[nums.length]);
        return res;
    }

    public void backtrack(List<Integer> perm, int[] nums, boolean[] pick) {
        if (perm.size() == nums.length) {
            res.add(new ArrayList<>(perm));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if (!pick[i]) {
                perm.add(nums[i]);
                pick[i] = true;
                backtrack(perm, nums, pick);
                perm.remove(perm.size() - 1);
                pick[i] = false;
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[][]}
   */
  permute(nums: number[]): number[][] {
    let res: number[][] = [];
    backtrack([], nums, new Array(nums.length).fill(false));
    return res;

    function backtrack(perm: number[], nums: number[], pick: boolean[]): void {
      if (perm.length === nums.length) {
        res.push([...perm]);
        return;
      }
      for (let i = 0; i < nums.length; i++) {
        if (!pick[i]) {
          perm.push(nums[i]);
          pick[i] = true;
          backtrack(perm, nums, pick);
          perm.pop();
          pick[i] = false;
        }
      }
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n! * n)$
- Space complexity: $O(n! * n)$ for the output list.

## 4. Backtracking (Bit Mask)

### Intuition

We want to generate all permutations, but instead of using a boolean `pick` array,
we use a **bitmask** (`mask`) to track which elements in `nums` have been used.

- Each bit in `mask` represents whether an index `i` is used.
- Example with 4 numbers:
  - `mask = 0101` means indices 0 and 2 are already chosen.
- This makes checking usage extremely fast using:
  - `(mask & (1 << i))` → checks if index `i` is used.
  - `(mask | (1 << i))` → marks index `i` as used for the next recursive call.

We build permutations by trying every unused index at each step until we've chosen all numbers.

### Algorithm

1. Start with:
   - empty permutation `perm`
   - `mask = 0` meaning nothing is used yet
2. If `perm` has length equal to `nums`, add a copy to the result.
3. Loop through all indices `i` in `nums`:
   - If bit `i` in `mask` is `0` → number not used:
     - Append `nums[i]` to `perm`
     - Recurse with `mask` updated to mark `i` as used
     - Backtrack: remove the last element from `perm`
4. Continue until all permutations are generated.

::tabs-start

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        self.res = []
        self.backtrack([], nums, 0)
        return self.res

    def backtrack(self, perm: List[int], nums: List[int], mask: int):
        if len(perm) == len(nums):
            self.res.append(perm[:])
            return
        for i in range(len(nums)):
            if not (mask & (1 << i)):
                perm.append(nums[i])
                self.backtrack(perm, nums, mask | (1 << i))
                perm.pop()
```

```java
public class Solution {
    List<List<Integer>> res = new ArrayList<>();

    public List<List<Integer>> permute(int[] nums) {
        backtrack(new ArrayList<>(), nums, 0);
        return res;
    }

    private void backtrack(List<Integer> perm, int[] nums, int mask) {
        if (perm.size() == nums.length) {
            res.add(new ArrayList<>(perm));
            return;
        }
        for (int i = 0; i < nums.length; i++) {
            if ((mask & (1 << i)) == 0) {
                perm.add(nums[i]);
                backtrack(perm, nums, mask | (1 << i));
                perm.remove(perm.size() - 1);
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[][]}
   */
  permute(nums: number[]): number[][] {
    let res: number[][] = [];
    this.backtrack([], nums, 0, res);
    return res;
  }

  /**
   * @param {number[]} perm
   * @param {number[]} nums
   * @param {number} mask
   * @param {number[][]} res
   * @return {void}
   */
  backtrack(perm: number[], nums: number[], mask: number, res: number[][]): void {
    if (perm.length === nums.length) {
      res.push([...perm]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (!(mask & (1 << i))) {
        perm.push(nums[i]);
        this.backtrack(perm, nums, mask | (1 << i), res);
        perm.pop();
      }
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n! * n)$
- Space complexity: $O(n! * n)$ for the output list.

## 5. Backtracking (Optimal)

### Intuition

This approach generates permutations **in-place** by swapping elements.

Instead of creating new lists or tracking visited elements, we treat the array as divided into:

- **Fixed prefix** (positions `0` to `idx - 1`)
- **Free suffix** (positions `idx` to end)

At each step:

1. We choose which element should go into position `idx`.
2. We do this by swapping every element `i ≥ idx` with `idx`.
3. After placing a number at position `idx`, we recursively fill the next index.
4. When recursion returns, we **swap back** to restore the original list (backtracking).

This gives all permutations efficiently and uses **O(1) extra space** (besides recursion).

### Algorithm

1. Start backtracking from `idx = 0`.
2. If `idx == len(nums)`, we have a full permutation → append a copy to result.
3. For each index `i` from `idx` to end:
   - Swap `nums[idx]` and `nums[i]`
     (placing `nums[i]` in the current position)
   - Recurse with `idx + 1`
   - Swap back to restore original order (backtracking)
4. Continue until all permutations are generated.

::tabs-start

```python
class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        self.res = []
        self.backtrack(nums, 0)
        return self.res

    def backtrack(self, nums: List[int], idx: int):
        if idx == len(nums):
            self.res.append(nums[:])
            return
        for i in range(idx, len(nums)):
            nums[idx], nums[i] = nums[i], nums[idx]
            self.backtrack(nums, idx + 1)
            nums[idx], nums[i] = nums[i], nums[idx]
```

```java
public class Solution {
    List<List<Integer>> res;
    public List<List<Integer>> permute(int[] nums) {
        res = new ArrayList<>();
        backtrack(nums, 0);
        return res;
    }

    public void backtrack(int[] nums, int idx) {
        if (idx == nums.length) {
            List<Integer> perm = new ArrayList<>();
            for (int num : nums) perm.add(num);
            res.add(perm);
            return;
        }
        for (int i = idx; i < nums.length; i++) {
            swap(nums, idx, i);
            backtrack(nums, idx + 1);
            swap(nums, idx, i);
        }
    }

    private void swap(int[] nums, int i, int j) {
        int temp = nums[i];
        nums[i] = nums[j];
        nums[j] = temp;
    }
}
```

```typescript
class Solution {
  private res: number[][];

  constructor() {
    this.res = [];
  }

  /**
   * @param {number[]} nums
   * @return {number[][]}
   */
  permute(nums: number[]): number[][] {
    this.backtrack(nums, 0);
    return this.res;
  }

  /**
   * @param {number[]} nums
   * @param {number} idx
   * @return {void}
   */
  backtrack(nums: number[], idx: number): void {
    if (idx === nums.length) {
      this.res.push([...nums]);
      return;
    }
    for (let i = idx; i < nums.length; i++) {
      [nums[idx], nums[i]] = [nums[i], nums[idx]];
      this.backtrack(nums, idx + 1);
      [nums[idx], nums[i]] = [nums[i], nums[idx]];
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n! * n)$
- Space complexity: $O(n! * n)$ for the output list.

## Common Pitfalls

### Adding Reference Instead of Copy

When a complete permutation is found, you must add a copy of the current permutation list to the result. Adding the reference directly means all entries in the result will point to the same list, which gets modified during backtracking. Always use `perm.copy()`, `new ArrayList<>(perm)`, or equivalent.

### Forgetting to Backtrack

After recursively exploring with an element added to the permutation, you must remove it (backtrack) before trying the next element. Forgetting to pop the element or reset the visited flag results in incomplete exploration of the decision tree and missing permutations.

### Inefficient Element Tracking

Using linear search to check if an element is already in the permutation leads to O(n) overhead per check, resulting in O(n! _ n^2) time complexity. Using a boolean visited array or bitmask reduces this to O(1) per check, achieving the optimal O(n! _ n) complexity.
