## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Maps** - Using dictionaries to store values and their indices for O(1) lookup of complements
- **Two Pointers technique** - Understanding how sorting enables the two-pointer approach for finding pairs
- **Array traversal** - Iterating through arrays while tracking indices and values

## 1. Brute Force

### Intuition

We can check every pair of different elements in the array and return the first pair that sums up to the target. This is the most intuitive approach but it's not the most efficient.

### Algorithm

1. Iterate through the array with two nested loops using indices `i` and `j` to check every pair of different elements.
2. If the sum of the pair equals the target, return the indices of the pair.
3. If no such pair is found, return an empty array.
4. There is guaranteed to be exactly one solution, so we will never return an empty array.

::tabs-start

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        for i in range(len(nums)):
            for j in range(i + 1, len(nums)):
                if nums[i] + nums[j] == target:
                    return [i, j]
        return []
```

```java
public class Solution {
    public int[] twoSum(int[] nums, int target) {
        for (int i = 0; i < nums.length; i++) {
            for (int j = i + 1; j < nums.length; j++) {
                if (nums[i] + nums[j] == target) {
                    return new int[]{i, j};
                }
            }
        }
        return new int[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} target
   * @return {number[]}
   */
  twoSum(nums: number[], target: number): number[] {
    for (let i = 0; i < nums.length; i++) {
      for (let j = i + 1; j < nums.length; j++) {
        if (nums[i] + nums[j] === target) {
          return [i, j];
        }
      }
    }
    return [];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(1)$

## 2. Sorting

### Intuition

We can sort the array and use two pointers to find the two numbers that sum up to the target. This is more efficient than the brute force approach. This approach is similar to the one used in <a href="https://neetcode.io/problems/two-integer-sum-ii" target="_blank">Two Sum II</a>.

### Algorithm

1. Create a copy of the array and sort it in ascending order.
2. Initialize two pointers, one at the beginning (`i`) and one at the end (`j`) of the array.
3. Iterate through the array with the two pointers and check if the sum of the two numbers is equal to the target.
4. If the sum is equal to the target, return the indices of the two numbers.
5. If the sum is less than the target, move the left pointer `i` to the right, which will increase the sum.
6. If the sum is greater than the target, move the right pointer `j` to the left, which will decrease the sum.
7. There is guaranteed to be exactly one solution, so we will never return an empty array.

::tabs-start

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        A = []
        for i, num in enumerate(nums):
            A.append([num, i])

        A.sort()
        i, j = 0, len(nums) - 1
        while i < j:
            cur = A[i][0] + A[j][0]
            if cur == target:
                return [min(A[i][1], A[j][1]),
                        max(A[i][1], A[j][1])]
            elif cur < target:
                i += 1
            else:
                j -= 1
        return []
```

```java
public class Solution {
    public int[] twoSum(int[] nums, int target) {
        int[][] A = new int[nums.length][2];
        for (int i = 0; i < nums.length; i++) {
            A[i][0] = nums[i];
            A[i][1] = i;
        }

        Arrays.sort(A, Comparator.comparingInt(a -> a[0]));

        int i = 0, j = nums.length - 1;
        while (i < j) {
            int cur = A[i][0] + A[j][0];
            if (cur == target) {
                return new int[]{Math.min(A[i][1], A[j][1]),
                                 Math.max(A[i][1], A[j][1])};
            } else if (cur < target) {
                i++;
            } else {
                j--;
            }
        }
        return new int[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} target
   * @return {number[]}
   */
  twoSum(nums: number[], target: number): number[] {
    let A: number[][] = [];
    for (let i = 0; i < nums.length; i++) {
      A.push([nums[i], i]);
    }

    A.sort((a, b) => a[0] - b[0]);

    let i = 0,
      j = nums.length - 1;
    while (i < j) {
      let cur = A[i][0] + A[j][0];
      if (cur === target) {
        return [Math.min(A[i][1], A[j][1]), Math.max(A[i][1], A[j][1])];
      } else if (cur < target) {
        i++;
      } else {
        j--;
      }
    }
    return [];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 3. Hash Map (Two Pass)

### Intuition

We can use a hash map to store the value and index of each element in the array. Then, we can iterate through the array and check if the complement of the current element exists in the hash map. The complement must be at a different index, because we can't use the same element twice.

By using a hashmap, we can achieve a time complexity of `O(n)` because the insertion and lookup time of a hashmap is `O(1)`.

### Algorithm

1. Create a hash map to store the value and index of each element in the array.
2. Iterate through the array and compute the complement of the current element, which is `target - nums[i]`.
3. Check if the complement exists in the hash map.
4. If it does, return the indices of the current element and its complement.
5. If no such pair is found, return an empty array.

::tabs-start

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        indices = {}  # val -> index

        for i, n in enumerate(nums):
            indices[n] = i

        for i, n in enumerate(nums):
            diff = target - n
            if diff in indices and indices[diff] != i:
                return [i, indices[diff]]
        return []
```

```java
public class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> indices = new HashMap<>();  // val -> index

        for (int i = 0; i < nums.length; i++) {
            indices.put(nums[i], i);
        }

        for (int i = 0; i < nums.length; i++) {
            int diff = target - nums[i];
            if (indices.containsKey(diff) && indices.get(diff) != i) {
                return new int[]{i, indices.get(diff)};
            }
        }

        return new int[0];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} target
   * @return {number[]}
   */
  twoSum(nums: number[], target: number): number[] {
    const indices: { [key: number]: number } = {}; // val -> index

    for (let i = 0; i < nums.length; i++) {
      indices[nums[i]] = i;
    }

    for (let i = 0; i < nums.length; i++) {
      let diff = target - nums[i];
      if (indices[diff] !== undefined && indices[diff] !== i) {
        return [i, indices[diff]];
      }
    }

    return [];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Hash Map (One Pass)

### Intuition

We can solve the problem in a single pass by iterating through the array and checking if the complement of the current element exists in the hash map.

If it does, we return the indices of the current element and its complement. If not, we store the current element in the hash map. This guarantees that we will never use the same element twice, but we still check every element in the array.

### Algorithm

1. Create a hash map to store the value and index of each element in the array.
2. Iterate through the array using index `i` and compute the complement of the current element, which is `target - nums[i]`.
3. Check if the complement exists in the hash map.
4. If it does, return the indices of the current element and its complement.
5. If no such pair is found, return an empty array.

::tabs-start

```python
class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        prevMap = {}  # val -> index

        for i, n in enumerate(nums):
            diff = target - n
            if diff in prevMap:
                return [prevMap[diff], i]
            prevMap[n] = i
```

```java
public class Solution {
    public int[] twoSum(int[] nums, int target) {
        HashMap<Integer, Integer> prevMap = new HashMap<>();

        for (int i = 0; i < nums.length; i++) {
            int num = nums[i];
            int diff = target - num;

            if (prevMap.containsKey(diff)) {
                return new int[] { prevMap.get(diff), i };
            }

            prevMap.put(num, i);
        }

        return new int[] {};
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} target
   * @return {number[]}
   */
  twoSum(nums: number[], target: number): number[] {
    const prevMap = new Map<number, number>();

    for (let i = 0; i < nums.length; i++) {
      const diff = target - nums[i];
      if (prevMap.has(diff)) {
        return [prevMap.get(diff)!, i];
      }

      prevMap.set(nums[i], i);
    }

    return [];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Using the Same Element Twice

You cannot use the same element twice to form a pair. When using a hash map, ensure you check that the found index differs from the current index, or use one-pass where you only look at previously seen elements.

```python
# Wrong: might return [i, i] when nums[i] * 2 == target
if diff in indices:
    return [i, indices[diff]]
# Correct: ensure different indices
if diff in indices and indices[diff] != i:
    return [i, indices[diff]]
```

### Returning Values Instead of Indices

The problem asks for indices, not the values themselves. A common mistake is returning the two numbers that sum to the target rather than their positions in the array.

### Handling Duplicate Values

When building a hash map with values as keys, duplicate values overwrite earlier indices. In the two-pass approach, this still works because you check `indices[diff] != i`. In the one-pass approach, you check for the complement before inserting the current element.

### Wrong Complement Calculation

The complement should be `target - nums[i]`, not `nums[i] - target`. Getting this backwards will search for the wrong value.
