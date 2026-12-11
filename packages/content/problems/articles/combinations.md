## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Recursion** - Understanding how to break problems into smaller subproblems with base cases
- **Backtracking** - Making choices (include/exclude), exploring paths, and undoing choices
- **Bit Manipulation** - Using bitmasks to represent subsets (for the bit manipulation approach)
- **Combinatorics Basics** - Understanding what combinations are and how they differ from permutations

## 1. Backtracking - I

### Intuition

To generate all combinations of `k` numbers from `1` to `n`, we make a binary choice for each number: include it or exclude it. This forms a decision tree where each path represents a subset. We only keep subsets of exactly size `k`.

### Algorithm

1. Start with an empty combination and index `i = 1`.
2. At each step, we have two choices: include the current number `i` in the combination, or skip it.
3. Recursively process both choices by incrementing `i`.
4. When `i` exceeds `n`, check if the combination has exactly `k` elements. If so, add a copy to the result.
5. Backtrack by removing the added element before exploring the skip branch.

::tabs-start

```python
class Solution:
    def combine(self, n: int, k: int) -> List[List[int]]:
        res = []

        def backtrack(i, comb):
            if i > n:
                if len(comb) == k:
                    res.append(comb.copy())
                return

            comb.append(i)
            backtrack(i + 1, comb)
            comb.pop()
            backtrack(i + 1, comb)

        backtrack(1, [])
        return res
```

```java
public class Solution {
    private List<List<Integer>> res;

    public List<List<Integer>> combine(int n, int k) {
        res = new ArrayList<>();
        backtrack(1, n, k, new ArrayList<>());
        return res;
    }

    private void backtrack(int i, int n, int k, List<Integer> comb) {
        if (i > n) {
            if (comb.size() == k) {
                res.add(new ArrayList<>(comb));
            }
            return;
        }

        comb.add(i);
        backtrack(i + 1, n, k, comb);
        comb.remove(comb.size() - 1);
        backtrack(i + 1, n, k, comb);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number} k
   * @return {number[][]}
   */
  combine(n: number, k: number): number[][] {
    const res: number[][] = [];

    const backtrack = (i: number, comb: number[]): void => {
      if (i > n) {
        if (comb.length === k) {
          res.push([...comb]);
        }
        return;
      }

      comb.push(i);
      backtrack(i + 1, comb);
      comb.pop();
      backtrack(i + 1, comb);
    };

    backtrack(1, []);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(k * \frac {n!}{(n - k)! * k!})$
- Space complexity: $O(k * \frac {n!}{(n - k)! * k!})$ for the output array.

> Where $n$ is the number of elements and $k$ is the number of elements to be picked.

## 2. Backtracking - II

### Intuition

Instead of making include/exclude decisions, we iterate through available numbers and always include one. Starting from a given position ensures we never revisit smaller numbers, avoiding duplicates. We stop when the combination reaches size `k`.

### Algorithm

1. Start with an empty combination and a starting index of `1`.
2. If the combination size equals `k`, save a copy to the result and return.
3. Iterate from the start index to `n`. For each number, add it to the combination.
4. Recursively call with `start = i + 1` to only consider larger numbers.
5. Remove the last element (backtrack) before trying the next number.

::tabs-start

```python
class Solution:
    def combine(self, n: int, k: int) -> List[List[int]]:
        res = []

        def backtrack(start, comb):
            if len(comb) == k:
                res.append(comb.copy())
                return

            for i in range(start, n + 1):
                comb.append(i)
                backtrack(i + 1, comb)
                comb.pop()

        backtrack(1, [])
        return res
```

```java
public class Solution {
    private List<List<Integer>> res;

    public List<List<Integer>> combine(int n, int k) {
        res = new ArrayList<>();
        backtrack(1, n, k, new ArrayList<>());
        return res;
    }

    private void backtrack(int start, int n, int k, List<Integer> comb) {
        if (comb.size() == k) {
            res.add(new ArrayList<>(comb));
            return;
        }

        for (int i = start; i <= n; i++) {
            comb.add(i);
            backtrack(i + 1, n, k, comb);
            comb.remove(comb.size() - 1);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number} k
   * @return {number[][]}
   */
  combine(n: number, k: number): number[][] {
    const res: number[][] = [];

    const backtrack = (start: number, comb: number[]): void => {
      if (comb.length === k) {
        res.push([...comb]);
        return;
      }

      for (let i = start; i <= n; i++) {
        comb.push(i);
        backtrack(i + 1, comb);
        comb.pop();
      }
    };

    backtrack(1, []);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(k * \frac {n!}{(n - k)! * k!})$
- Space complexity: $O(k * \frac {n!}{(n - k)! * k!})$ for the output array.

> Where $n$ is the number of elements and $k$ is the number of elements to be picked.

## 3. Iteration

### Intuition

We can simulate backtracking iteratively using an array of size `k` to track our current combination. An index pointer moves forward when we find valid numbers and backward when we need to backtrack. This eliminates recursion overhead.

### Algorithm

1. Initialize an array of size `k` with zeros and a pointer `i = 0`.
2. Increment `comb[i]` to try the next value at position `i`.
3. If `comb[i]` exceeds `n`, move the pointer back (`i -= 1`) to backtrack.
4. If `i` reaches `k - 1`, we have a complete combination; save it.
5. Otherwise, move forward (`i += 1`) and set `comb[i] = comb[i - 1]` so the next position starts just after the previous value.
6. Repeat until `i` becomes negative.

::tabs-start

```python
class Solution:
    def combine(self, n: int, k: int) -> List[List[int]]:
        res = []
        i = 0
        comb = [0] * k

        while i >= 0:
            comb[i] += 1
            if comb[i] > n:
                i -= 1
                continue

            if i == k - 1:
                res.append(comb.copy())
            else:
                i += 1
                comb[i] = comb[i - 1]

        return res
```

```java
public class Solution {
    public List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> res = new ArrayList<>();
        int[] comb = new int[k];
        int i = 0;

        while (i >= 0) {
            comb[i]++;
            if (comb[i] > n) {
                i--;
                continue;
            }

            if (i == k - 1) {
                List<Integer> current = new ArrayList<>();
                for (int num : comb) {
                    current.add(num);
                }
                res.add(current);
            } else {
                i++;
                comb[i] = comb[i - 1];
            }
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number} k
   * @return {number[][]}
   */
  combine(n: number, k: number): number[][] {
    const res: number[][] = [];
    const comb: number[] = Array(k).fill(0);
    let i = 0;

    while (i >= 0) {
      comb[i]++;
      if (comb[i] > n) {
        i--;
        continue;
      }

      if (i === k - 1) {
        res.push([...comb]);
      } else {
        i++;
        comb[i] = comb[i - 1];
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(k * \frac {n!}{(n - k)! * k!})$
- Space complexity: $O(k * \frac {n!}{(n - k)! * k!})$ for the output array.

> Where $n$ is the number of elements and $k$ is the number of elements to be picked.

## 4. Bit Manipulation

### Intuition

Each subset of numbers from `1` to `n` can be represented as an `n`-bit binary number, where bit `i` being set means number `(i+1)` is included. We iterate through all possible bitmasks and keep only those with exactly `k` bits set.

### Algorithm

1. Iterate through all integers from `0` to `2^n - 1`. Each integer represents a possible subset.
2. For each mask, extract the numbers corresponding to set bits (if bit `j` is set, include `j + 1`).
3. If the resulting subset has exactly `k` elements, add it to the result.
4. Return all valid combinations.

::tabs-start

```python
class Solution:
    def combine(self, n: int, k: int) -> List[List[int]]:
        res = []
        for mask in range(1 << n):
            comb = []
            for bit in range(n):
                if mask & (1 << bit):
                    comb.append(bit + 1)

            if len(comb) == k:
                res.append(comb)
        return res
```

```java
public class Solution {
    public List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> res = new ArrayList<>();
        for (int mask = 0; mask < (1 << n); mask++) {
            List<Integer> comb = new ArrayList<>();
            for (int bit = 0; bit < n; bit++) {
                if ((mask & (1 << bit)) != 0) {
                    comb.add(bit + 1);
                }
            }
            if (comb.size() == k) {
                res.add(comb);
            }
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number} k
   * @return {number[][]}
   */
  combine(n: number, k: number): number[][] {
    const res: number[][] = [];
    for (let mask = 0; mask < 1 << n; mask++) {
      if (mask.toString(2).split('1').length - 1 !== k) {
        continue;
      }

      const comb: number[] = [];
      for (let bit = 0; bit < n; bit++) {
        if (mask & (1 << bit)) {
          comb.push(bit + 1);
        }
      }
      res.push(comb);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * 2 ^ n)$
- Space complexity: $O(k * \frac {n!}{(n - k)! * k!})$ for the output array.

> Where $n$ is the number of elements and $k$ is the number of elements to be picked.

## Common Pitfalls

### Forgetting to Copy the Combination Before Adding to Results

When adding the current combination to the result list, you must create a copy. Otherwise, subsequent modifications during backtracking will alter the already-added result.

```python
# Wrong: adds reference that gets modified
res.append(comb)

# Correct: adds a copy
res.append(comb.copy())
```

### Missing the Backtrack Step

After exploring a branch with an element included, you must remove it before exploring the next branch. Forgetting to pop leads to combinations with too many elements.

```python
comb.append(i)
backtrack(i + 1, comb)
# Missing: comb.pop()
```

### Using Wrong Loop Bounds

Starting the loop at `0` instead of `start` causes duplicate combinations like `[1,2]` and `[2,1]`. The loop must start from the current position to ensure each combination is generated only once in sorted order.
