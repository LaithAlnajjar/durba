## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Recursion and Divide & Conquer** - Most efficient sorting algorithms (Quick Sort, Merge Sort) recursively divide the problem into subproblems
- **Arrays and In-Place Manipulation** - Understanding how to swap elements and modify arrays without extra space
- **Binary Heap Data Structure** - Required for understanding Heap Sort and the heapify operation
- **Hash Maps** - Used in Counting Sort to track frequency of elements

## 1. Quick Sort

### Intuition

Quick sort works by selecting a `pivot` element and partitioning the array so that elements smaller than the `pivot` go to its left and larger elements go to its right. This implementation uses median-of-three pivot selection (comparing `left`, `middle`, and `right` elements) to avoid worst-case performance on already sorted arrays. After partitioning, we recursively sort the two halves.

### Algorithm

1. Base case: if the subarray has 0 or 1 elements, handle directly with a simple swap if needed.
2. Select `pivot` using median-of-three: compare elements at `left`, `middle`, and `right` positions.
3. Partition the array:
   - Move elements smaller than `pivot` to the left side.
   - Move elements larger than `pivot` to the right side.
   - Place the `pivot` in its final sorted position.
4. Recursively apply quick sort to the `left` and `right` partitions.
5. Return the sorted array.

::tabs-start

```python
class Solution:
    def partition(self, nums: List[int], left: int, right: int) -> int:
        mid = (left + right) >> 1
        nums[mid], nums[left + 1] = nums[left + 1], nums[mid]

        if nums[left] > nums[right]:
            nums[left], nums[right] = nums[right], nums[left]
        if nums[left + 1] > nums[right]:
            nums[left + 1], nums[right] = nums[right], nums[left + 1]
        if nums[left] > nums[left + 1]:
            nums[left], nums[left + 1] = nums[left + 1], nums[left]

        pivot = nums[left + 1]
        i = left + 1
        j = right

        while True:
            while True:
                i += 1
                if not nums[i] < pivot:
                    break
            while True:
                j -= 1
                if not nums[j] > pivot:
                    break
            if i > j:
                break
            nums[i], nums[j] = nums[j], nums[i]

        nums[left + 1], nums[j] = nums[j], nums[left + 1]
        return j

    def quickSort(self, nums: List[int], left: int, right: int) -> None:
        if right <= left + 1:
            if right == left + 1 and nums[right] < nums[left]:
                nums[left], nums[right] = nums[right], nums[left]
            return

        j = self.partition(nums, left, right)
        self.quickSort(nums, left, j - 1)
        self.quickSort(nums, j + 1, right)

    def sortArray(self, nums: List[int]) -> List[int]:
        self.quickSort(nums, 0, len(nums) - 1)
        return nums
```

```java
public class Solution {
    private int partition(int[] nums, int left, int right) {
        int mid = (left + right) >> 1;
        swap(nums, mid, left + 1);

        if (nums[left] > nums[right])
            swap(nums, left, right);
        if (nums[left + 1] > nums[right])
            swap(nums, left + 1, right);
        if (nums[left] > nums[left + 1])
            swap(nums, left, left + 1);

        int pivot = nums[left + 1];
        int i = left + 1;
        int j = right;

        while (true) {
            while (nums[++i] < pivot);
            while (nums[--j] > pivot);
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

    private void quickSort(int[] nums, int left, int right) {
        if (right <= left + 1) {
            if (right == left + 1 && nums[right] < nums[left])
                swap(nums, left, right);
            return;
        }

        int j = partition(nums, left, right);
        quickSort(nums, left, j - 1);
        quickSort(nums, j + 1, right);
    }

    public int[] sortArray(int[] nums) {
        quickSort(nums, 0, nums.length - 1);
        return nums;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[]}
   */
  sortArray(nums: number[]): number[] {
    function partition(left: number, right: number): number {
      const mid = (left + right) >> 1;
      [nums[mid], nums[left + 1]] = [nums[left + 1], nums[mid]];

      if (nums[left] > nums[right]) [nums[left], nums[right]] = [nums[right], nums[left]];
      if (nums[left + 1] > nums[right])
        [nums[left + 1], nums[right]] = [nums[right], nums[left + 1]];
      if (nums[left] > nums[left + 1]) [nums[left], nums[left + 1]] = [nums[left + 1], nums[left]];

      const pivot = nums[left + 1];
      let i = left + 1;
      let j = right;

      while (true) {
        while (nums[++i] < pivot);
        while (nums[--j] > pivot);
        if (i > j) break;
        [nums[i], nums[j]] = [nums[j], nums[i]];
      }

      nums[left + 1] = nums[j];
      nums[j] = pivot;
      return j;
    }

    function quickSort(left: number, right: number): void {
      if (right <= left + 1) {
        if (right == left + 1 && nums[right] < nums[left])
          [nums[left], nums[right]] = [nums[right], nums[left]];
        return;
      }

      const j = partition(left, right);
      quickSort(left, j - 1);
      quickSort(j + 1, right);
    }

    quickSort(0, nums.length - 1);
    return nums;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$ in average case, $O(n ^ 2)$ in worst case.
- Space complexity: $O(\log n)$ for recursive stack.

## 2. Merge Sort

### Intuition

Merge sort divides the array into two halves, recursively sorts each half, and then merges the sorted halves. The merge step combines two sorted arrays into one by repeatedly picking the smaller element from the front of each array. This divide-and-conquer approach guarantees O(n log n) time regardless of input order.

### Algorithm

1. Base case: if the subarray has one or zero elements, it is already sorted.
2. Find the middle index and recursively sort the left half (`l` to `mid`) and right half (`mid + 1` to `r`).
3. Merge the two sorted halves:
   - Create temporary arrays for `left` and `right` portions.
   - Compare elements from both arrays and place the smaller one into the result.
   - Copy any remaining elements from either array.
4. Return the sorted array.

::tabs-start

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        def merge(arr, L, M, R):
            left, right = arr[L:M+1], arr[M+1:R+1]
            i, j, k = L, 0, 0

            while j < len(left) and k < len(right):
                if left[j] <= right[k]:
                    arr[i] = left[j]
                    j += 1
                else:
                    arr[i] = right[k]
                    k += 1
                i += 1

            while j < len(left):
                arr[i] = left[j]
                j += 1
                i += 1

            while k < len(right):
                arr[i] = right[k]
                k += 1
                i += 1

        def mergeSort(arr, l, r):
            if l >= r:
                return
            m = (l + r) // 2
            mergeSort(arr, l, m)
            mergeSort(arr, m + 1, r)
            merge(arr, l, m, r)

        mergeSort(nums, 0, len(nums) - 1)
        return nums
```

```java
public class Solution {
    public int[] sortArray(int[] nums) {
        mergeSort(nums, 0, nums.length - 1);
        return nums;
    }

    private void mergeSort(int[] arr, int l, int r) {
        if (l >= r) return;
        int m = (l + r) / 2;
        mergeSort(arr, l, m);
        mergeSort(arr, m + 1, r);
        merge(arr, l, m, r);
    }

    private void merge(int[] arr, int l, int m, int r) {
        ArrayList<Integer> temp = new ArrayList<>();
        int i = l;
        int j = m + 1;

        while (i <= m && j <= r) {
            if (arr[i] <= arr[j]) {
                temp.add(arr[i]);
                i++;
            } else {
                temp.add(arr[j]);
                j++;
            }
        }

        while (i <= m) {
            temp.add(arr[i]);
            i++;
        }

        while (j <= r) {
            temp.add(arr[j]);
            j++;
        }

        for (i = l; i <= r; i++) {
            arr[i] = temp.get(i - l);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[]}
   */
  sortArray(nums: number[]): number[] {
    this.mergeSort(nums, 0, nums.length - 1);
    return nums;
  }

  /**
   * @param {number[]} arr
   * @param {number} l
   * @param {number} r
   * @return {void}
   */
  mergeSort(arr: number[], l: number, r: number): void {
    if (l >= r) return;
    let m = Math.floor((l + r) / 2);
    this.mergeSort(arr, l, m);
    this.mergeSort(arr, m + 1, r);
    this.merge(arr, l, m, r);
  }

  /**
   * @param {number[]} arr
   * @param {number} l
   * @param {number} m
   * @param {number} r
   * @return {void}
   */
  merge(arr: number[], l: number, m: number, r: number): void {
    let temp: number[] = [];
    let i = l,
      j = m + 1;

    while (i <= m && j <= r) {
      if (arr[i] <= arr[j]) {
        temp.push(arr[i++]);
      } else {
        temp.push(arr[j++]);
      }
    }

    while (i <= m) temp.push(arr[i++]);
    while (j <= r) temp.push(arr[j++]);

    for (let i = l; i <= r; i++) {
      arr[i] = temp[i - l];
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 3. Heap Sort

### Intuition

Heap sort uses a binary heap data structure to sort elements. First, we build a max-heap from the array, which places the largest element at the root. Then we repeatedly extract the maximum (swap it to the end) and restore the heap property. This process naturally sorts the array from smallest to largest.

### Algorithm

1. Build a max-heap by calling `heapify` on all non-leaf nodes from bottom to top.
2. The largest element is now at index `0`.
3. Swap the root (maximum) with the last unsorted element.
4. Reduce the heap size by one and `heapify` the root to restore the max-heap property.
5. Repeat steps 3 and 4 until the heap size is `1`.
6. Return the sorted array.

::tabs-start

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        self.heapSort(nums)
        return nums

    def heapify(self, arr, n, i):
        l = (i << 1) + 1
        r = (i << 1) + 2
        largestNode = i

        if l < n and arr[l] > arr[largestNode]:
            largestNode = l

        if r < n and arr[r] > arr[largestNode]:
            largestNode = r

        if largestNode != i:
            arr[i], arr[largestNode] = arr[largestNode], arr[i]
            self.heapify(arr, n, largestNode)

    def heapSort(self, arr):
        n = len(arr)
        for i in range(n // 2 - 1, -1, -1):
            self.heapify(arr, n, i)

        for i in range(n - 1, 0, -1):
            arr[0], arr[i] = arr[i], arr[0]
            self.heapify(arr, i, 0)
```

```java
public class Solution {
    public int[] sortArray(int[] nums) {
        heapSort(nums);
        return nums;
    }

    private void heapify(int[] arr, int n, int i) {
        int l = (i << 1) + 1;
        int r = (i << 1) + 2;
        int largestNode = i;

        if (l < n && arr[l] > arr[largestNode]) {
            largestNode = l;
        }

        if (r < n && arr[r] > arr[largestNode]) {
            largestNode = r;
        }

        if (largestNode != i) {
            int temp = arr[i];
            arr[i] = arr[largestNode];
            arr[largestNode] = temp;
            heapify(arr, n, largestNode);
        }
    }

    private void heapSort(int[] arr) {
        int n = arr.length;
        for (int i = n / 2 - 1; i >= 0; i--) {
            heapify(arr, n, i);
        }

        for (int i = n - 1; i > 0; i--) {
            int temp = arr[0];
            arr[0] = arr[i];
            arr[i] = temp;
            heapify(arr, i, 0);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[]}
   */
  sortArray(nums: number[]): number[] {
    this.heapSort(nums);
    return nums;
  }

  /**
   * @param {number[]} arr
   * @param {number} n
   * @param {number} i
   * @return {void}
   */
  heapify(arr: number[], n: number, i: number): void {
    let l = (i << 1) + 1;
    let r = (i << 1) + 2;
    let largestNode = i;

    if (l < n && arr[l] > arr[largestNode]) {
      largestNode = l;
    }

    if (r < n && arr[r] > arr[largestNode]) {
      largestNode = r;
    }

    if (largestNode !== i) {
      [arr[i], arr[largestNode]] = [arr[largestNode], arr[i]];
      this.heapify(arr, n, largestNode);
    }
  }

  /**
   * @param {number[]} arr
   * @return {void}
   */
  heapSort(arr: number[]): void {
    let n = arr.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      this.heapify(arr, n, i);
    }

    for (let i = n - 1; i > 0; i--) {
      [arr[0], arr[i]] = [arr[i], arr[0]];
      this.heapify(arr, i, 0);
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(\log n)$ for recursive stack.

## 4. Counting Sort

### Intuition

Counting sort works by counting the frequency of each distinct value, then reconstructing the sorted array by outputting each value the appropriate number of times. This is efficient when the range of values (max - min) is not significantly larger than the number of elements. It avoids comparisons entirely.

### Algorithm

1. Find the `min` and `max` values in the array.
2. Create a `count` map to store the frequency of each value.
3. Iterate through the array, incrementing the count for each value.
4. Iterate from `min` to `max` value:
   - For each value with a positive count, place it into the array the appropriate number of times.
   - Decrement the count as values are placed.
5. Return the sorted array.

::tabs-start

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        def counting_sort():
            count = defaultdict(int)
            minVal, maxVal = min(nums), max(nums)
            for val in nums:
                count[val] += 1

            index = 0
            for val in range(minVal, maxVal + 1):
                while count[val] > 0:
                    nums[index] = val
                    index += 1
                    count[val] -= 1

        counting_sort()
        return nums
```

```java
public class Solution {
    private void countingSort(int[] arr) {
        HashMap<Integer,Integer> count = new HashMap<>();
        int minVal = arr[0], maxVal = arr[0];

        for (int i = 0; i < arr.length; i++) {
            minVal = Math.min(minVal, arr[i]);
            maxVal = Math.max(maxVal, arr[i]);
            count.put(arr[i], count.getOrDefault(arr[i], 0) + 1);
        }

        int index = 0;
        for (int val = minVal; val <= maxVal; ++val) {
            while (count.getOrDefault(val, 0) > 0) {
                arr[index] = val;
                index += 1;
                count.put(val, count.get(val) - 1);
            }
        }
    }

    public int[] sortArray(int[] nums) {
        countingSort(nums);
        return nums;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[]}
   */
  sortArray(nums: number[]): number[] {
    this.countingSort(nums);
    return nums;
  }

  /**
   * @param {number[]} arr
   * @return {void}
   */
  countingSort(arr: number[]): void {
    let count = new Map<number, number>();
    let minVal = Math.min(...arr);
    let maxVal = Math.max(...arr);

    arr.forEach((val) => {
      if (!count.has(val)) {
        count.set(val, 0);
      }
      count.set(val, count.get(val)! + 1);
    });

    let index = 0;
    for (let val = minVal; val <= maxVal; val += 1) {
      while (count.get(val)! > 0) {
        arr[index] = val;
        index += 1;
        count.set(val, count.get(val)! - 1);
      }
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + k)$
- Space complexity: $O(n)$

> Where $n$ is the size of the array $nums$ and $k$ is the range between the minimum and maximum values in the array.

## 5. Radix Sort

### Intuition

Radix sort processes integers digit by digit, from least significant to most significant. For each digit position, we use counting sort as a stable subroutine. Since counting sort is stable, the relative order from previous digit sorts is preserved. To handle negative numbers, we separate them, sort their absolute values in reverse, and concatenate.

### Algorithm

1. Separate numbers into `negatives` (converted to positive) and `positives`.
2. For each group, apply radix sort:
   - Determine the maximum element to know how many digit passes are needed.
   - For each digit position (units, tens, hundreds, etc.):
     - Use counting sort based on the current digit.
     - Maintain stability by processing from right to left.
3. Reverse the sorted `negatives` and negate them back.
4. Concatenate `negatives` and `positives` to form the final sorted array.

::tabs-start

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        def countSort(arr, n, d):
            count = [0] * 10
            for num in arr:
                count[(num // d) % 10] += 1
            for i in range(1, 10):
                count[i] += count[i - 1]

            res = [0] * n
            for i in range(n - 1, -1, -1):
                idx = (arr[i] // d) % 10
                res[count[idx] - 1] = arr[i]
                count[idx] -= 1

            for i in range(n):
                arr[i] = res[i]

        def radixSort(arr):
            n = len(arr)
            max_element = max(arr)
            d = 1
            while max_element // d > 0:
                countSort(arr, n, d)
                d *= 10

        negatives = [-num for num in nums if num < 0]
        positives = [num for num in nums if num >= 0]

        if negatives:
            radixSort(negatives)
            negatives = [-num for num in reversed(negatives)]

        if positives:
            radixSort(positives)

        return negatives + positives
```

```java
public class Solution {
    public int[] sortArray(int[] nums) {
        ArrayList<Integer> negatives = new ArrayList<>();
        ArrayList<Integer> positives = new ArrayList<>();

        for (int num : nums) {
            if (num < 0) {
                negatives.add(-num);
            } else {
                positives.add(num);
            }
        }

        if (!negatives.isEmpty()) {
            radixSort(negatives);
            Collections.reverse(negatives);
            for (int i = 0; i < negatives.size(); i++) {
                negatives.set(i, -negatives.get(i));
            }
        }

        if (!positives.isEmpty()) {
            radixSort(positives);
        }

        int index = 0;
        for (int num : negatives) {
            nums[index++] = num;
        }
        for (int num : positives) {
            nums[index++] = num;
        }
        return nums;
    }

    private void countSort(ArrayList<Integer> arr, int n, int d) {
        int[] count = new int[10];
        for (int num : arr) {
            count[(num / d) % 10]++;
        }
        for (int i = 1; i < 10; i++) {
            count[i] += count[i - 1];
        }

        ArrayList<Integer> res = new ArrayList<>(Collections.nCopies(n, 0));
        for (int i = n - 1; i >= 0; i--) {
            int idx = (arr.get(i) / d) % 10;
            res.set(count[idx] - 1, arr.get(i));
            count[idx]--;
        }

        for (int i = 0; i < n; i++) {
            arr.set(i, res.get(i));
        }
    }

    private void radixSort(ArrayList<Integer> arr) {
        int n = arr.size();
        int maxElement = Collections.max(arr);
        int d = 1;

        while (maxElement / d > 0) {
            countSort(arr, n, d);
            d *= 10;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[]}
   */
  sortArray(nums: number[]): number[] {
    const negatives = nums.filter((num) => num < 0).map((num) => -num);
    const positives = nums.filter((num) => num >= 0);

    if (negatives.length > 0) {
      this.radixSort(negatives);
      negatives.reverse();
      for (let i = 0; i < negatives.length; i++) {
        negatives[i] = -negatives[i];
      }
    }

    if (positives.length > 0) {
      this.radixSort(positives);
    }

    return [...negatives, ...positives];
  }

  /**
   * @param {number[]} arr
   * @return {void}
   */
  radixSort(arr: number[]): void {
    const maxElement = Math.max(...arr);
    let d = 1;

    while (Math.floor(maxElement / d) > 0) {
      this.countSort(arr, d);
      d *= 10;
    }
  }

  /**
   * @param {number[]} arr
   * @param {number} d
   * @return {void}
   */
  countSort(arr: number[], d: number): void {
    const count: number[] = Array(10).fill(0);
    for (const num of arr) {
      count[Math.floor(num / d) % 10]++;
    }
    for (let i = 1; i < 10; i++) {
      count[i] += count[i - 1];
    }

    const res: number[] = Array(arr.length);
    for (let i = arr.length - 1; i >= 0; i--) {
      const idx = Math.floor(arr[i] / d) % 10;
      res[count[idx] - 1] = arr[i];
      count[idx]--;
    }

    for (let i = 0; i < arr.length; i++) {
      arr[i] = res[i];
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(d * n)$
- Space complexity: $O(n)$

> Where $n$ is the size of the array $nums$ and $d$ is the number of digits in the maximum element of the array.

## 6. Shell Sort

### Intuition

Shell sort is a generalization of insertion sort that allows exchanges of elements far apart. It starts by sorting elements at a large gap, then progressively reduces the gap. This allows elements to move quickly toward their final positions. When the gap becomes 1, it performs a standard insertion sort on an already nearly-sorted array.

### Algorithm

1. Start with a `gap` of `n / 2`.
2. For each `gap` value:
   - Perform a gapped insertion sort: for each element, compare with elements `gap` positions behind.
   - Shift elements forward by `gap` until the correct position is found.
   - Insert the element.
3. Reduce the `gap` by half and repeat until `gap` is `0`.
4. Return the sorted array.

::tabs-start

```python
class Solution:
    def sortArray(self, nums: List[int]) -> List[int]:
        def shell_sort(nums, n):
            gap = n // 2
            while gap >= 1:
                for i in range(gap, n):
                    tmp = nums[i]
                    j = i - gap
                    while j >= 0 and nums[j] > tmp:
                        nums[j + gap] = nums[j]
                        j -= gap
                    nums[j + gap] = tmp
                gap //= 2

        n = len(nums)
        if n == 1:
            return nums
        shell_sort(nums, n)
        return nums
```

```java
public class Solution {
    private void shellSort(int[] nums, int n) {
        int gap = n / 2;
        while (gap >= 1) {
            for (int i = gap; i < n; i++) {
                int tmp = nums[i];
                int j = i - gap;
                while (j >= 0 && nums[j] > tmp) {
                    nums[j + gap] = nums[j];
                    j -= gap;
                }
                nums[j + gap] = tmp;
            }
            gap /= 2;
        }
    }

    public int[] sortArray(int[] nums) {
        int n = nums.length;
        if (n == 1) return nums;

        shellSort(nums, n);
        return nums;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {number[]}
   */
  sortArray(nums: number[]): number[] {
    const n = nums.length;
    if (n === 1) return nums;

    const shellSort = (): void => {
      let gap = Math.floor(n / 2);
      while (gap >= 1) {
        for (let i = gap; i < n; i++) {
          let key = nums[i];
          let j = i - gap;
          while (j >= 0 && nums[j] > key) {
            nums[j + gap] = nums[j];
            j -= gap;
          }
          nums[j + gap] = key;
        }
        gap = Math.floor(gap / 2);
      }
    };

    shellSort();
    return nums;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$ in average case, $O(n ^ 2)$ in worst case.
- Space complexity: $O(1)$

## Common Pitfalls

### Using Naive Quick Sort Pivot Selection

Choosing the first or last element as the pivot without any randomization or median selection causes O(n^2) time complexity on sorted or nearly-sorted arrays. Always use randomized pivot selection or median-of-three to avoid worst-case performance on common input patterns.

### Forgetting to Handle Negative Numbers in Radix Sort

Radix sort only works directly on non-negative integers. If you apply radix sort to an array containing negative numbers without first separating them, the algorithm produces incorrect results. You must handle negatives separately by converting them to positive, sorting, reversing, and negating back.

### Stack Overflow in Recursive Implementations

Deep recursion in merge sort or quick sort can cause stack overflow on very large arrays. For production code, consider iterative implementations or ensure tail-call optimization where available. Some languages have strict stack limits that recursive sorting algorithms can exceed.
