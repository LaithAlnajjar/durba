## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting with Custom Comparators** - Sorting elements based on a computed value (distance) rather than the elements themselves
- **Euclidean Distance** - Understanding that distance from origin is sqrt(x^2 + y^2), and that squared distance preserves ordering
- **Heap Data Structure** - Using min-heaps and max-heaps to efficiently track smallest/largest elements
- **QuickSelect Algorithm** - Partitioning arrays to find the k-th element in average O(n) time without full sorting

## 1. Sorting

### Intuition

To find the **k closest points to the origin `(0, 0)`**, we compare points by their distance from the origin.
Since the actual distance uses a square root, and **square root preserves ordering**, we can instead compare using **squared distance**:

\[
d^2 = x^2 + y^2
\]

This avoids unnecessary computation and is sufficient for sorting.

If we sort all points by this squared distance, then the **first `k` points** in sorted order must be the `k` closest ones.

### Algorithm

1. For every point `(x, y)`, compute its squared distance: `dist = x^2 + y^2`
2. Sort all points based on this `dist` value.
3. Return the first `k` points from the sorted list.

::tabs-start

```python
class Solution:
    def kClosest(self, points: List[List[int]], k: int) -> List[List[int]]:
        points.sort(key=lambda p: p[0]**2 + p[1]**2)
        return points[:k]
```

```java
public class Solution {
    public int[][] kClosest(int[][] points, int k) {
        Arrays.sort(points, (a, b) -> (a[0] * a[0] + a[1] * a[1]) -
                                      (b[0] * b[0] + b[1] * b[1]));
        return Arrays.copyOfRange(points, 0, k);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} points
   * @param {number} k
   * @return {number[][]}
   */
  kClosest(points: number[][], k: number): number[][] {
    points.sort((a, b) => a[0] ** 2 + a[1] ** 2 - (b[0] ** 2 + b[1] ** 2));
    return points.slice(0, k);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(1)$ or $O(n)$ depending on the sorting algorithm.

## 2. Min-Heap

### Intuition

A min-heap always gives you the **smallest element first**.
If we insert every point into a min-heap, using its squared distance from the origin as the priority, then:

- The closest point will be at the top.
- The next closest will be removed next, and so on.

So if we remove from the heap **`k` times**, we get exactly the **`k` closest points**.

This works because the heap always keeps the smallest distances at the front.

### Algorithm

1. For each point `(x, y)`:
   - Compute squared distance `x^2 + y^2`.
   - Store `(distance, x, y)` as a heap entry.
2. Build a min-heap from all entries.
   - This can be done with one `heapify` operation, or by pushing entries one at a time.
3. Repeat `k` times:
   - Remove the smallest element from the heap.
   - Add its `(x, y)` coordinates to the result.
4. Return the result list of `k` closest points.

::tabs-start

```python
class Solution:
    def kClosest(self, points: List[List[int]], k: int) -> List[List[int]]:
        minHeap = []
        for x, y in points:
            dist = (x ** 2) + (y ** 2)
            minHeap.append([dist, x, y])

        heapq.heapify(minHeap)
        res = []
        while k > 0:
            dist, x, y = heapq.heappop(minHeap)
            res.append([x, y])
            k -= 1

        return res
```

```java
public class Solution {
    public int[][] kClosest(int[][] points, int K) {
        PriorityQueue<int[]> minHeap = new PriorityQueue<>(Comparator.comparing(a -> a[0]));
        for (int[] point : points) {
            int dist = point[0] * point[0] + point[1] * point[1];
            minHeap.offer(new int[]{dist, point[0], point[1]});
        }

        int[][] result = new int[K][2];
        for (int i = 0; i < K; ++i) {
            int[] point = minHeap.poll();
            result[i] = new int[]{point[1], point[2]};
        }
        return result;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} points
   * @param {number} k
   * @return {number[][]}
   */
  kClosest(points: number[][], k: number): number[][] {
    const minHeap = new MinPriorityQueue((point: number[]) => point[0]);

    for (const [x, y] of points) {
      const dist = x ** 2 + y ** 2;
      minHeap.enqueue([dist, x, y]);
    }

    const res: number[][] = [];
    for (let i = 0; i < k; i++) {
      const [_, x, y]: number[] = minHeap.dequeue();
      res.push([x, y]);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + k * \log n)$ when building the heap with `heapify`, or $O(n * \log n + k * \log n)$ when inserting each point with a heap push.
- Space complexity: $O(n)$

> Where $n$ is the length of the array $points$.

## 3. Max Heap

### Intuition

We want the **`k` closest points**, not all points sorted.

Use a **max-heap of size `k`**:

- The heap always keeps the **`k` closest points found so far**.
- The point with the **largest distance** among these `k` sits at the top.
- When a new point is **closer than the farthest in the heap**, we remove the farthest and insert the new one.

This way, the heap never grows beyond size `k`, and it always contains the `k` best candidates.

### Algorithm

1. Create an empty max-heap.
2. For each point:
   - Compute its squared distance from origin: `d = x^2 + y^2`.
   - Insert `(d, point)` into the heap.
   - If heap size exceeds `k`:
     - Remove the element with the **maximum** distance.
3. After processing all points:
   - The heap contains exactly the **`k` closest points**.
4. Return all points stored in the heap.

::tabs-start

```python
class Solution:
    def kClosest(self, points: List[List[int]], k: int) -> List[List[int]]:
        maxHeap = []
        for x, y in points:
            dist = -(x ** 2 + y ** 2)
            heapq.heappush(maxHeap, [dist, x, y])
            if len(maxHeap) > k:
                heapq.heappop(maxHeap)

        res = []
        while maxHeap:
            dist, x, y = heapq.heappop(maxHeap)
            res.append([x, y])
        return res
```

```java
public class Solution {
    public int[][] kClosest(int[][] points, int k) {
        PriorityQueue<int[]> maxHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(b[0] * b[0] + b[1] * b[1],
                                      a[0] * a[0] + a[1] * a[1])
        );

        for (int[] point : points) {
            maxHeap.offer(point);
            if (maxHeap.size() > k) {
                maxHeap.poll();
            }
        }

        int[][] res = new int[k][2];
        int i = 0;
        while (!maxHeap.isEmpty()) {
            res[i++] = maxHeap.poll();
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} points
   * @param {number} k
   * @return {number[][]}
   */
  kClosest(points: number[][], k: number): number[][] {
    const maxHeap = new PriorityQueue((a: number[], b: number[]) => b[0] - a[0]);

    for (const [x, y] of points) {
      const dist = x ** 2 + y ** 2;
      maxHeap.push([dist, x, y]);
      if (maxHeap.size() > k) {
        maxHeap.pop();
      }
    }

    const res: number[][] = [];
    while (maxHeap.size() > 0) {
      let tmp: number[] = maxHeap.pop();
      res.push([tmp[1], tmp[2]]);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * \log k)$
- Space complexity: $O(k)$

> Where $n$ is the length of the array $points$.

## 4. Quick Select

### Intuition

We want the **`k` closest points**, but we do NOT need them sorted.

This is a perfect use-case for **QuickSelect**, the same idea used in QuickSort's partition step:

- Pick a **pivot point**.
- Partition all points into:
  - points **closer** than the pivot
  - points **farther** than the pivot
- After partitioning, the pivot ends at its **correct position** in the final sorted order.
- If the pivot ends up at index `p`:
  - If `p == k`, then the left side already contains the `k` closest points.
  - If `p < k`, search the **right half**.
  - If `p > k`, search the **left half**.

This avoids fully sorting the array and runs in **average O(N)** time.

### Algorithm

1. Define a function to compute squared distance: `dist = x^2 + y^2`.
2. Use a partition function:
   - Choose a pivot distance.
   - Rearrange points so all smaller distances go left, larger go right.
   - Return the pivot's final index.
3. Maintain two pointers: `L = 0`, `R = n - 1`.
4. Repeatedly partition:
   - If pivot index `p == k`, stop.
   - If `p < k`, move `L = p + 1`.
   - If `p > k`, move `R = p - 1`.
5. After partitioning ends, the first `k` points in the array are the `k` closest.
6. Return those `k` points.

::tabs-start

```python
class Solution:
    def kClosest(self, points, k):
        euclidean = lambda x: x[0] ** 2 + x[1] ** 2
        def partition(l, r):
            pivotIdx = r
            pivotDist = euclidean(points[pivotIdx])
            i = l
            for j in range(l, r):
                if euclidean(points[j]) <= pivotDist:
                    points[i], points[j] = points[j], points[i]
                    i += 1
            points[i], points[r] = points[r], points[i]
            return i

        L, R = 0, len(points) - 1
        pivot = len(points)

        while pivot != k:
            pivot = partition(L, R)
            if pivot < k:
                L = pivot + 1
            else:
                R = pivot - 1
        return points[:k]
```

```java
public class Solution {
    public int[][] kClosest(int[][] points, int k) {
        int L = 0, R = points.length - 1;
        int pivot = points.length;

        while (pivot != k) {
            pivot = partition(points, L, R);
            if (pivot < k) {
                L = pivot + 1;
            } else {
                R = pivot - 1;
            }
        }
        int[][] res = new int[k][2];
        System.arraycopy(points, 0, res, 0, k);
        return res;
    }

    private int partition(int[][] points, int l, int r) {
        int pivotIdx = r;
        int pivotDist = euclidean(points[pivotIdx]);
        int i = l;
        for (int j = l; j < r; j++) {
            if (euclidean(points[j]) <= pivotDist) {
                int[] temp = points[i];
                points[i] = points[j];
                points[j] = temp;
                i++;
            }
        }
        int[] temp = points[i];
        points[i] = points[r];
        points[r] = temp;
        return i;
    }

    private int euclidean(int[] point) {
        return point[0] * point[0] + point[1] * point[1];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[][]} points
   * @param {number} k
   * @return {number[][]}
   */
  kClosest(points: number[][], k: number): number[][] {
    let L = 0,
      R = points.length - 1,
      pivot = points.length;

    while (pivot !== k) {
      pivot = this.partition(points, L, R);
      if (pivot < k) {
        L = pivot + 1;
      } else {
        R = pivot - 1;
      }
    }
    return points.slice(0, k);
  }

  /**
   * @param {number[][]} points
   * @param {number} l
   * @param {number} r
   * @return {number}
   */
  partition(points: number[][], l: number, r: number): number {
    const pivotIdx = r;
    const pivotDist = this.euclidean(points[pivotIdx]);
    let i = l;
    for (let j = l; j < r; j++) {
      if (this.euclidean(points[j]) <= pivotDist) {
        [points[i], points[j]] = [points[j], points[i]];
        i++;
      }
    }
    [points[i], points[r]] = [points[r], points[i]];
    return i;
  }

  /**
   * @param {number[]} point
   * @return {number}
   */
  euclidean(point: number[]): number {
    return point[0] ** 2 + point[1] ** 2;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ in average case, $O(n ^ 2)$ in worst case.
- Space complexity: $O(1)$

## Common Pitfalls

### Computing Actual Distance with Square Root

Using `sqrt(x^2 + y^2)` is unnecessary and introduces floating-point precision issues. Since we only compare relative distances, squared distance `x^2 + y^2` preserves ordering and avoids costly square root operations.

### Using the Wrong Heap Type

For the heap approach, using a min-heap requires extracting `k` elements at the end, while a max-heap of size `k` naturally keeps the `k` closest. Mixing these up leads to incorrect results or inefficient solutions that maintain more elements than needed.

### Integer Overflow in Distance Calculation

When coordinates can be large (up to 10^4), squaring them produces values up to 10^8. While this fits in a 32-bit integer, summing two such values approaches the limit. In languages with overflow concerns, ensure your distance calculation uses appropriate integer types.
