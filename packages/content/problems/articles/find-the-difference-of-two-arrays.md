## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Sets** - The optimal solution uses sets for O(1) lookup and set difference operations
- **Set Operations** - Understanding union, intersection, and difference of sets
- **Two Pointers** - Used in the sorting-based approach to efficiently compare sorted arrays

## 1. Brute Force

### Intuition

The most straightforward approach is to check each element in one array against every element in the other array. For each number in `nums1`, we scan through all of `nums2` to see if it exists there. If not found, it belongs in our result. We repeat the same process for `nums2`. Using sets ensures we only include each distinct value once.

### Algorithm

1. Initialize two empty sets to store unique elements that don't appear in the other array.
2. For each element in `nums1`, iterate through `nums2` to check if it exists. If not found, add it to the first result set.
3. For each element in `nums2`, iterate through `nums1` to check if it exists. If not found, add it to the second result set.
4. Convert both sets to lists and return them.

::tabs-start

```python
class Solution:
    def findDifference(self, nums1: list[int], nums2: list[int]) -> list[list[int]]:
        res = [set(), set()]

        for num1 in nums1:
            found = False
            for num2 in nums2:
                if num1 == num2:
                    found = True
                    break
            if not found:
                res[0].add(num1)

        for num2 in nums2:
            found = False
            for num1 in nums1:
                if num1 == num2:
                    found = True
                    break
            if not found:
                res[1].add(num2)

        return [list(res[0]), list(res[1])]
```

```java
public class Solution {
    public List<List<Integer>> findDifference(int[] nums1, int[] nums2) {
        Set<Integer> res1 = new HashSet<>();
        Set<Integer> res2 = new HashSet<>();

        for (int num1 : nums1) {
            boolean found = false;
            for (int num2 : nums2) {
                if (num1 == num2) {
                    found = true;
                    break;
                }
            }
            if (!found) {
                res1.add(num1);
            }
        }

        for (int num2 : nums2) {
            boolean found = false;
            for (int num1 : nums1) {
                if (num1 == num2) {
                    found = true;
                    break;
                }
            }
            if (!found) {
                res2.add(num2);
            }
        }

        List<List<Integer>> result = new ArrayList<>();
        result.add(new ArrayList<>(res1));
        result.add(new ArrayList<>(res2));
        return result;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums1
   * @param {number[]} nums2
   * @return {number[][]}
   */
  findDifference(nums1: number[], nums2: number[]): number[][] {
    const res1 = new Set<number>();
    const res2 = new Set<number>();

    for (const num1 of nums1) {
      let found = false;
      for (const num2 of nums2) {
        if (num1 === num2) {
          found = true;
          break;
        }
      }
      if (!found) {
        res1.add(num1);
      }
    }

    for (const num2 of nums2) {
      let found = false;
      for (const num1 of nums1) {
        if (num1 === num2) {
          found = true;
          break;
        }
      }
      if (!found) {
        res2.add(num2);
      }
    }

    return [Array.from(res1), Array.from(res2)];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m)$
- Space complexity: $O(n + m)$

> Where $n$ is the size of the array $nums1$ and $m$ is the size of the array $nums2$.

## 2. Sorting

### Intuition

By sorting both arrays, we can efficiently compare elements using a two-pointer technique. After sorting, elements are ordered, so we can walk through both arrays simultaneously. When we find an element in one array that doesn't have a match at the current position in the other, we know it's unique without needing to scan the entire array.

### Algorithm

1. Sort both input arrays.
2. Define a helper function that finds elements in array `A` that don't exist in array `B`:
   - Use a pointer `j` to track position in `B`.
   - For each unique element in `A`, advance `j` in `B` until we reach an element greater than or equal to the current element.
   - If `B` is exhausted or `B[j]` doesn't match, the element is unique to `A`.
3. Call the helper function twice: once to find elements unique to `nums1`, and once for `nums2`.
4. Return both result lists.

::tabs-start

```python
class Solution:
    def findDifference(self, nums1: list[int], nums2: list[int]) -> list[list[int]]:
        nums1.sort()
        nums2.sort()

        def helper(A, B):
            n, m = len(A), len(B)
            res = []

            j = 0
            prev = float('-inf')
            for num in A:
                if prev == num:
                    continue
                while j < m and B[j] < num:
                    j += 1
                if j == m or B[j] != num:
                    res.append(num)
                prev = num
            return res

        return [helper(nums1, nums2), helper(nums2, nums1)]
```

```java
public class Solution {
    public List<List<Integer>> findDifference(int[] nums1, int[] nums2) {
        Arrays.sort(nums1);
        Arrays.sort(nums2);

        List<Integer> diff1 = helper(nums1, nums2);
        List<Integer> diff2 = helper(nums2, nums1);

        List<List<Integer>> result = new ArrayList<>();
        result.add(diff1);
        result.add(diff2);

        return result;
    }

    private List<Integer> helper(int[] A, int[] B) {
        int n = A.length, m = B.length, j = 0;
        List<Integer> res = new ArrayList<>();
        int prev = Integer.MIN_VALUE;

        for (int num : A) {
            if (num == prev) continue;
            while (j < m && B[j] < num) j++;
            if (j == m || B[j] != num) res.add(num);
            prev = num;
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums1
   * @param {number[]} nums2
   * @return {number[][]}
   */
  findDifference(nums1: number[], nums2: number[]): number[][] {
    nums1.sort((a, b) => a - b);
    nums2.sort((a, b) => a - b);

    const helper = (A: number[], B: number[]): number[] => {
      const res: number[] = [];
      let j = 0;
      let prev = -Infinity;

      for (const num of A) {
        if (num === prev) continue;
        while (j < B.length && B[j] < num) j++;
        if (j === B.length || B[j] !== num) res.push(num);
        prev = num;
      }

      return res;
    };

    return [helper(nums1, nums2), helper(nums2, nums1)];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n + m \log m)$
- Space complexity: $O(1)$ or $O(n + m)$ depending on the sorting algorithm.

> Where $n$ is the size of the array $nums1$ and $m$ is the size of the array $nums2$.

## 3. Hash Set

### Intuition

Hash sets provide O(1) average lookup time, making them ideal for membership testing. By converting both arrays to sets, we eliminate duplicates and can quickly check whether any element exists in the other array. This avoids the nested loops of the brute force approach.

### Algorithm

1. Convert `nums1` and `nums2` into hash sets to remove duplicates and enable fast lookups.
2. Create an empty list for elements in `nums1` that aren't in `nums2`.
3. Iterate through the first set and add elements not found in the second set.
4. Repeat for elements in the second set that aren't in the first set.
5. Return both result lists.

::tabs-start

```python
class Solution:
    def findDifference(self, nums1: List[int], nums2: List[int]) -> List[List[int]]:
        num1Set, num2Set = set(nums1), set(nums2)
        res1, res2 = [], []

        for num in num1Set:
            if num not in num2Set:
                res1.append(num)

        for num in num2Set:
            if num not in num1Set:
                res2.append(num)

        return [res1, res2]
```

```java
public class Solution {
    public List<List<Integer>> findDifference(int[] nums1, int[] nums2) {
        Set<Integer> num1Set = new HashSet<>();
        Set<Integer> num2Set = new HashSet<>();
        for (int num : nums1) num1Set.add(num);
        for (int num : nums2) num2Set.add(num);

        List<Integer> res1 = new ArrayList<>();
        List<Integer> res2 = new ArrayList<>();

        for (int num : num1Set) {
            if (!num2Set.contains(num)) res1.add(num);
        }

        for (int num : num2Set) {
            if (!num1Set.contains(num)) res2.add(num);
        }

        return Arrays.asList(res1, res2);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums1
   * @param {number[]} nums2
   * @return {number[][]}
   */
  findDifference(nums1: number[], nums2: number[]): number[][] {
    const num1Set = new Set<number>(nums1);
    const num2Set = new Set<number>(nums2);
    const res1: number[] = [];
    const res2: number[] = [];

    for (const num of num1Set) {
      if (!num2Set.has(num)) res1.push(num);
    }

    for (const num of num2Set) {
      if (!num1Set.has(num)) res2.push(num);
    }

    return [res1, res2];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(n + m)$

> Where $n$ is the size of the array $nums1$ and $m$ is the size of the array $nums2$.

## 4. Hash Set Difference

### Intuition

Many programming languages provide built-in set difference operations. The set difference A - B returns all elements in A that are not in B. This is exactly what the problem asks for, so we can leverage these optimized library functions for a clean, concise solution.

### Algorithm

1. Convert both arrays to sets.
2. Compute the set difference of set1 minus set2 to get elements unique to `nums1`.
3. Compute the set difference of set2 minus set1 to get elements unique to `nums2`.
4. Convert both results to lists and return them.

::tabs-start

```python
class Solution:
    def findDifference(self, nums1: List[int], nums2: List[int]) -> List[List[int]]:
        numSet1, numSet2 = set(nums1), set(nums2)
        return [list(numSet1 - numSet2), list(numSet2 - numSet1)]
```

```java
public class Solution {
    public List<List<Integer>> findDifference(int[] nums1, int[] nums2) {
        Set<Integer> numSet1 = new HashSet<>();
        Set<Integer> numSet2 = new HashSet<>();
        for (int num : nums1) numSet1.add(num);
        for (int num : nums2) numSet2.add(num);

        List<Integer> res1 = new ArrayList<>(numSet1);
        res1.removeAll(numSet2);

        List<Integer> res2 = new ArrayList<>(numSet2);
        res2.removeAll(numSet1);

        return Arrays.asList(res1, res2);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums1
   * @param {number[]} nums2
   * @return {number[][]}
   */
  findDifference(nums1: number[], nums2: number[]): number[][] {
    const numSet1 = new Set<number>(nums1);
    const numSet2 = new Set<number>(nums2);

    const res1 = Array.from(numSet1).filter((num) => !numSet2.has(num));
    const res2 = Array.from(numSet2).filter((num) => !numSet1.has(num));

    return [res1, res2];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(n + m)$

> Where $n$ is the size of the array $nums1$ and $m$ is the size of the array $nums2$.

## Common Pitfalls

### Returning Duplicate Values in the Result

The problem asks for distinct integers. If you iterate through the original arrays instead of sets, you might add the same value multiple times to your result. Always use sets or track seen values to ensure each element appears only once in the output.

### Confusing Which Array Each Result Belongs To

The output is a list of two lists: the first contains elements in `nums1` but not in `nums2`, and the second contains elements in `nums2` but not in `nums1`. Swapping these leads to incorrect results. Double-check which difference operation corresponds to which result list.
