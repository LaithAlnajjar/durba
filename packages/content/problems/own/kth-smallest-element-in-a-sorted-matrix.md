---
number: 378
title: Kth Smallest Element in a Sorted Matrix
difficulty: Medium
pattern: Binary Search
summary: 'In a square grid, every row and every column is sorted from small to large. Find the `k`-th smallest number. Equal numbers count separately.'
example: { input: 'matrix = [[1, 4, 8], [3, 5, 9], [6, 7, 12]], k = 5', output: '6', why: 'In order: 1, 3, 4, 5, 6.' }
complexity: 'Aim for less memory than `O(n²)`. Constant extra memory is possible.'
hints:
  - 'The rows are sorted lists. Which tool takes the smallest from several sorted lists? That gives a first solution.'
  - 'For a better one, guess a value and count how many numbers are at most that value. What does the count tell you about the guess?'
  - 'To count in one pass, start in the bottom left corner. Each step rules out a whole row or a whole column.'
---
## 1. A heap of row heads

### Intuition

Each row is a sorted list, so the smallest number not yet taken is at the front of some row. Put the front of every row into a heap. Take the smallest `k` times, and each time put in the next number of the same row.

### Algorithm

1. Fill a heap with the first number of each row, together with its place.
2. Take the smallest out `k - 1` times and add its right neighbour.
3. The smallest in the heap is now the answer.

::tabs-start

```python
import heapq


class Solution:
    def kthSmallest(self, matrix: list[list[int]], k: int) -> int:
        heap = [(row[0], r, 0) for r, row in enumerate(matrix)]
        heapq.heapify(heap)
        for _ in range(k - 1):
            _, r, c = heapq.heappop(heap)
            if c + 1 < len(matrix):
                heapq.heappush(heap, (matrix[r][c + 1], r, c + 1))
        return heap[0][0]
```

```python check
grid = [[1, 4, 8], [3, 5, 9], [6, 7, 12]]
for k, value in enumerate(sorted(sum(grid, [])), start=1):
    assert Solution().kthSmallest(grid, k) == value
assert Solution().kthSmallest([[1, 2], [1, 3]], 2) == 1
```

::tabs-end

### Complexity

- Time: $O(n + k \log n)$.
- Space: $O(n)$ for one entry per row.

## 2. Search for the value

### Intuition

Turn the question round. For a guess `x`, count how many numbers are at most `x`. If that is fewer than `k`, the answer is larger than `x`. If it is `k` or more, the answer is `x` or smaller. The count never falls when `x` grows, so you can halve the range of values.

We look for the **smallest** `x` whose count reaches `k`. Is that number really in the grid? Yes. If it were not, then `x - 1` would have the same count, and `x` would not be the smallest.

Counting takes one walk along a staircase. Start at the bottom left. If the number there is at most `x`, everything above it in its column is too, so count the column up to here and go right. Otherwise the rest of this row is too large as well, so go up.

### Algorithm

1. Search between the smallest and the largest number of the grid.
2. For the middle value, count the numbers that are at most that large.
3. Keep the lower part if the count reaches `k`, otherwise the upper part.

::tabs-start

```python
class Solution:
    def kthSmallest(self, matrix: list[list[int]], k: int) -> int:
        n = len(matrix)

        def count_up_to(x: int) -> int:
            count = 0
            row, col = n - 1, 0
            while row >= 0 and col < n:
                if matrix[row][col] <= x:
                    count += row + 1
                    col += 1
                else:
                    row -= 1
            return count

        low, high = matrix[0][0], matrix[-1][-1]
        while low < high:
            mid = (low + high) // 2
            if count_up_to(mid) >= k:
                high = mid
            else:
                low = mid + 1
        return low
```

```python check
grid = [[1, 4, 8], [3, 5, 9], [6, 7, 12]]
for k, value in enumerate(sorted(sum(grid, [])), start=1):
    assert Solution().kthSmallest(grid, k) == value
assert Solution().kthSmallest([[1, 2], [1, 3]], 2) == 1
assert Solution().kthSmallest([[-5, -4], [-5, -3]], 3) == -4
assert Solution().kthSmallest([[7]], 1) == 7
```

```typescript
function kthSmallest(matrix: number[][], k: number): number {
  const n = matrix.length;

  function countUpTo(x: number): number {
    let count = 0;
    let row = n - 1;
    let col = 0;
    while (row >= 0 && col < n) {
      if (matrix[row][col] <= x) {
        count += row + 1;
        col++;
      } else {
        row--;
      }
    }
    return count;
  }

  let low = matrix[0][0];
  let high = matrix[n - 1][n - 1];
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (countUpTo(mid) >= k) high = mid;
    else low = mid + 1;
  }
  return low;
}
```

```typescript check
const grid = [[1, 4, 8], [3, 5, 9], [6, 7, 12]];
const sorted = grid.flat().sort((a, b) => a - b);
sorted.forEach((value, i) => assert.equal(kthSmallest(grid, i + 1), value));
assert.equal(kthSmallest([[1, 2], [1, 3]], 2), 1);
assert.equal(kthSmallest([[-5, -4], [-5, -3]], 3), -4);
```

::tabs-end

### Complexity

- Time: $O(n \log r)$, where $r$ is the difference between the largest and the smallest number. Each count takes $2n$ steps at most.
- Space: $O(1)$.

## Common Pitfalls

### Treating the grid as one sorted list

A row may start with a smaller number than the one above it ends with. In the example, the first row ends with 8 and the second starts with 3. So you can't read off position `k` directly.

### Stopping at the first count that equals k

A guess that is not in the grid can have the right count as well. In the example, 10 is at least as large as 8 numbers, but the eighth number is 9. Keep searching for the smallest value with that count.
