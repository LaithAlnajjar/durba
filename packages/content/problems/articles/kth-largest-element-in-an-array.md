## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting Algorithms** - Understanding how sorting works and its O(n log n) time complexity
- **Heap Data Structure** - Using min-heaps to efficiently track the k largest elements
- **QuickSelect Algorithm** - Partitioning arrays around a pivot to find the k-th element in average O(n) time
- **Two Pointers / Partitioning** - Rearranging elements based on comparison with a pivot value

## 1. Sorting

### Intuition

If you sort the entire array, all elements will be arranged from smallest to largest.  
Once sorted:

- The **largest element** is at the last position.
- The **2nd largest** is one position before that.
- The **k-th largest** is simply at index `n - k`.

So the problem becomes:  
→ _Sort the array and pick the element that is k steps from the end._

This is simple but not the most efficient, because sorting takes `O(n log n)`.

### Algorithm

1. Sort the array in non-decreasing order.
2. Compute the index of the k-th largest element: `index = n - k`.
3. Return the element at that position.

::tabs-start

```python
class Solution:
    def findKthLargest(self, nums: List[int], k: int) -> int:
        nums.sort()
        return nums[len(nums) - k]
```

```java
public class Solution {
    public int findKthLargest(int[] nums, int k) {
        Arrays.sort(nums);
        return nums[nums.length - k];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number}
   */
  findKthLargest(nums: number[], k: number): number {
    nums.sort((a, b) => a - b);
    return nums[nums.length - k];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(1)$ or $O(n)$ depending on the sorting algorithm.

## 2. Min-Heap

### Intuition

Instead of sorting the whole array, we only need to keep track of the **k largest elements** seen so far.

A **min-heap** is perfect for this:

- A min-heap always keeps the _smallest_ element at the top.
- If we maintain a heap of size `k`, then:
  - the heap will always contain the `k` largest elements seen so far.
  - the root of the heap (the smallest among these `k`) will be the **k-th largest** element.

Process:

- Add elements into the heap.
- If the heap grows larger than `k`, remove the smallest element.
- At the end, the root of the heap is exactly the k-th largest element.

This avoids sorting the entire array and keeps memory small.

### Algorithm

1. Create an empty min-heap.
2. Iterate through each number:
   - Push the number into the min-heap.
   - If the heap size exceeds `k`, pop the smallest element.
3. After processing all numbers, the top of the heap is the **k-th largest element**.
4. Return that value.

::tabs-start

```python
class Solution:
    def findKthLargest(self, nums, k):
        return heapq.nlargest(k, nums)[-1]
```

```java
public class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int num : nums) {
            minHeap.offer(num);
            if (minHeap.size() > k) {
                minHeap.poll();
            }
        }
        return minHeap.peek();
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number}
   */
  findKthLargest(nums: number[], k: number): number {
    const minHeap = new MinPriorityQueue();
    for (let num of nums) {
      minHeap.push(num);
      if (minHeap.size() > k) {
        minHeap.pop();
      }
    }
    return minHeap.front();
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log k)$
- Space complexity: $O(k)$

> Where $n$ is the length of the array $nums$.

## 3. Quick Select

### Intuition

Quick Select is a selection algorithm that works like QuickSort but only explores the side of the array that contains the answer.

Key idea:

- Pick a pivot.
- Rearrange elements so that:
  - all numbers **smaller than or equal to** the pivot go to the left,
  - all numbers **greater** go to the right.
- After partitioning, the pivot ends up in its correct sorted position.
- Instead of sorting the whole array, we check:
  - If the pivot’s final position is the index we want → answer found.
  - Otherwise, recurse only into the side where the target index lies.

Because we eliminate half the array each time, this approach is much faster on average than full sorting.

For the k-th largest:

- Convert it to the corresponding index in sorted order:
  - index = n − k
- Then use Quick Select to find the value that would appear at that index.

### Algorithm

1. Convert k-th largest to its zero-based sorted index: `target = n - k`.
2. Use Quick Select between indices `l` and `r`:
   - Choose a pivot (commonly the rightmost element).
   - Partition the array around the pivot.
   - Let the pivot's final index be `p`.
3. If `p == target`, return the pivot value.
4. If `p > target`, repeat Quick Select on the **left** half.
5. If `p < target`, repeat on the **right** half.
6. Continue until the target index is found.

::tabs-start

```python
class Solution:

    def findKthLargest(self, nums: List[int], k: int) -> int:
        k = len(nums) - k

        def quickSelect(l, r):
            pivot, p = nums[r], l
            for i in range(l, r):
                if nums[i] <= pivot:
                    nums[p], nums[i] = nums[i], nums[p]
                    p += 1
            nums[p], nums[r] = nums[r], nums[p]

            if p > k:
                return quickSelect(l, p - 1)
            elif p < k:
                return quickSelect(p + 1, r)
            else:
                return nums[p]

        return quickSelect(0, len(nums) - 1)
```

```java
public class Solution {
    public int findKthLargest(int[] nums, int k) {
        k = nums.length - k;

        return quickSelect(nums, 0, nums.length - 1, k);
    }

    private int quickSelect(int[] nums, int left, int right, int k) {
        int pivot = nums[right];
        int p = left;

        for (int i = left; i < right; i++) {
            if (nums[i] <= pivot) {
                int temp = nums[p];
                nums[p] = nums[i];
                nums[i] = temp;
                p++;
            }
        }

        int temp = nums[p];
        nums[p] = nums[right];
        nums[right] = temp;

        if (p > k) {
            return quickSelect(nums, left, p - 1, k);
        } else if (p < k) {
            return quickSelect(nums, p + 1, right, k);
        } else {
            return nums[p];
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number}
   */
  findKthLargest(nums: number[], k: number): number {
    k = nums.length - k;

    const quickSelect = (left: number, right: number): number => {
      let pivot = nums[right];
      let p = left;

      for (let i = left; i < right; i++) {
        if (nums[i] <= pivot) {
          [nums[p], nums[i]] = [nums[i], nums[p]];
          p++;
        }
      }
      [nums[p], nums[right]] = [nums[right], nums[p]];

      if (p > k) {
        return quickSelect(left, p - 1);
      } else if (p < k) {
        return quickSelect(p + 1, right);
      } else {
        return nums[p];
      }
    };

    return quickSelect(0, nums.length - 1);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ in average case, $O(n ^ 2)$ in worst case.
- Space complexity: $O(n)$

## 4. Quick Select (Optimal)

### Intuition

Quick Select finds the k-th largest (or smallest) element without sorting the whole array.

This **optimal version** improves the classic Quick Select by:

- choosing a pivot more intelligently (using a 3-element median-like technique),
- reducing worst-case behavior,
- partitioning the array efficiently so that large elements move left and small elements move right.

The key idea is still the same:

- After partitioning, the pivot ends up exactly where it belongs in sorted order.
- If the pivot’s final index is the one we need, we’re done.
- Otherwise, we only search the half of the array where the answer lies.

This drastically reduces unnecessary work and leads to **O(n)** average time.

### Algorithm

1. Convert k-th largest to zero-based index:
   - `targetIndex = k - 1` (because array is arranged in descending order in this variant).
2. Maintain two pointers: `left = 0` and `right = n - 1`.
3. While searching:
   - Choose a pivot using a more stable technique (swapping elements from `left`, `left+1`, `right`, `mid`).
   - Partition the array so:
     - All **elements > pivot** move to the left.
     - All **elements < pivot** move to the right.
   - The pivot ends at index `j`.
4. Compare:
   - If `j == targetIndex`: return the pivot value.
   - If `j > targetIndex`: search only in the **left** part (`right = j - 1`).
   - If `j < targetIndex`: search only in the **right** part (`left = j + 1`).
5. Continue until the correct index is isolated.

::tabs-start

```python
class Solution:
    def partition(self, nums: List[int], left: int, right: int) -> int:
        mid = (left + right) >> 1
        nums[mid], nums[left + 1] = nums[left + 1], nums[mid]

        if nums[left] < nums[right]:
            nums[left], nums[right] = nums[right], nums[left]
        if nums[left + 1] < nums[right]:
            nums[left + 1], nums[right] = nums[right], nums[left + 1]
        if nums[left] < nums[left + 1]:
            nums[left], nums[left + 1] = nums[left + 1], nums[left]

        pivot = nums[left + 1]
        i = left + 1
        j = right

        while True:
            while True:
                i += 1
                if not nums[i] > pivot:
                    break
            while True:
                j -= 1
                if not nums[j] < pivot:
                    break
            if i > j:
                break
            nums[i], nums[j] = nums[j], nums[i]

        nums[left + 1], nums[j] = nums[j], nums[left + 1]
        return j

    def quickSelect(self, nums: List[int], k: int) -> int:
        left = 0
        right = len(nums) - 1

        while True:
            if right <= left + 1:
                if right == left + 1 and nums[right] > nums[left]:
                    nums[left], nums[right] = nums[right], nums[left]
                return nums[k]

            j = self.partition(nums, left, right)

            if j >= k:
                right = j - 1
            if j <= k:
                left = j + 1

    def findKthLargest(self, nums: List[int], k: int) -> int:
        return self.quickSelect(nums, k - 1)
```

```java
public class Solution {
    private int partition(int[] nums, int left, int right) {
        int mid = (left + right) >> 1;
        swap(nums, mid, left + 1);

        if (nums[left] < nums[right])
            swap(nums, left, right);
        if (nums[left + 1] < nums[right])
            swap(nums, left + 1, right);
        if (nums[left] < nums[left + 1])
            swap(nums, left, left + 1);

        int pivot = nums[left + 1];
        int i = left + 1;
        int j = right;

        while (true) {
            while (nums[++i] > pivot);
            while (nums[--j] < pivot);
            if (i > j) break;
            swap(nums, i, j);
        }

        nums[left + 1] = nums[j];
        nums[j] = pivot;
        return j;
    }

    private void swap(int[] nums, int i, int j) {
        int temp = nums[i];
        nums[i] = nums[j];
        nums[j] = temp;
    }

    private int quickSelect(int[] nums, int k) {
        int left = 0;
        int right = nums.length - 1;

        while (true) {
            if (right <= left + 1) {
                if (right == left + 1 && nums[right] > nums[left])
                    swap(nums, left, right);
                return nums[k];
            }

            int j = partition(nums, left, right);

            if (j >= k) right = j - 1;
            if (j <= k) left = j + 1;
        }
    }

    public int findKthLargest(int[] nums, int k) {
        return quickSelect(nums, k - 1);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number}
   */
  findKthLargest(nums: number[], k: number): number {
    function partition(left: number, right: number): number {
      const mid = (left + right) >> 1;
      [nums[mid], nums[left + 1]] = [nums[left + 1], nums[mid]];

      if (nums[left] < nums[right]) [nums[left], nums[right]] = [nums[right], nums[left]];
      if (nums[left + 1] < nums[right])
        [nums[left + 1], nums[right]] = [nums[right], nums[left + 1]];
      if (nums[left] < nums[left + 1]) [nums[left], nums[left + 1]] = [nums[left + 1], nums[left]];

      const pivot = nums[left + 1];
      let i = left + 1;
      let j = right;

      while (true) {
        while (nums[++i] > pivot);
        while (nums[--j] < pivot);
        if (i > j) break;
        [nums[i], nums[j]] = [nums[j], nums[i]];
      }

      nums[left + 1] = nums[j];
      nums[j] = pivot;
      return j;
    }

    function quickSelect(k: number): number {
      let left = 0;
      let right = nums.length - 1;

      while (true) {
        if (right <= left + 1) {
          if (right == left + 1 && nums[right] > nums[left])
            [nums[left], nums[right]] = [nums[right], nums[left]];
          return nums[k];
        }

        const j = partition(left, right);

        if (j >= k) right = j - 1;
        if (j <= k) left = j + 1;
      }
    }

    return quickSelect(k - 1);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ in average case, $O(n ^ 2)$ in worst case.
- Space complexity: $O(1)$

## Common Pitfalls

### Confusing K-th Largest With K-th Smallest

The problem asks for the k-th largest element, not the k-th smallest. When using sorting, the k-th largest is at index `n - k`, not at index `k - 1`. Similarly, in QuickSelect, you must convert to the correct target index. Mixing up these indices is a very common source of off-by-one errors.

### Using a Max-Heap Instead of a Min-Heap

For the heap approach, a min-heap of size k is the correct choice because it keeps the smallest of the k largest elements at the top. Using a max-heap would require storing all n elements and extracting k times, which is less efficient. The min-heap approach maintains O(k) space and O(n log k) time.

### QuickSelect Worst Case on Sorted Arrays

QuickSelect degrades to O(n^2) time when the pivot choice is consistently poor, such as always picking the last element on an already sorted or reverse-sorted array. This can cause time limit exceeded errors. Using randomized pivot selection or median-of-three pivot selection helps avoid this worst case and keeps the average complexity at O(n).
