---
number: 373
title: Find K Pairs with Smallest Sums
difficulty: Medium
pattern: Heap
summary: 'Given two sorted lists and a number `k`, make pairs with one number from each list. Return the `k` pairs with the smallest sums.'
example: { input: 'nums1 = [1, 7, 11], nums2 = [2, 4, 6], k = 4', output: '[[1, 2], [1, 4], [1, 6], [7, 2]]' }
complexity: 'Aim for `O(k log k)` time, without looking at all pairs.'
hints:
  - 'Fix one number of the first list and pair it with each number of the second. What do you notice about these sums?'
  - 'Every number of the first list starts a sorted list of sums. Which pairs can be the smallest of all?'
  - 'Keep one pair per list in a heap. When you take a pair out, add the next one from the same list.'
---
## 1. Sort All Pairs

### Intuition

Build every pair, sort by sum, and return the first `k`. It's correct and easy to check, but it looks at all `m * n` pairs even for `k = 1`.

### Algorithm

1. Build all pairs.
2. Sort them by their sum.
3. Return the first `k`.

::tabs-start

```python
class Solution:
    def kSmallestPairs(self, nums1: list[int], nums2: list[int], k: int) -> list[list[int]]:
        pairs = [[a, b] for a in nums1 for b in nums2]
        pairs.sort(key=sum)
        return pairs[:k]
```

```python check
assert Solution().kSmallestPairs([1, 7, 11], [2, 4, 6], 4) == [[1, 2], [1, 4], [1, 6], [7, 2]]
```

```typescript
function kSmallestPairs(nums1: number[], nums2: number[], k: number): number[][] {
    const pairs = nums1.flatMap((a) => nums2.map((b) => [a, b]));
    return pairs.sort((p, q) => p[0] + p[1] - q[0] - q[1]).slice(0, k);
}
```

```typescript check
assert.deepEqual(kSmallestPairs([1, 7, 11], [2, 4, 6], 4), [[1, 2], [1, 4], [1, 6], [7, 2]]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(mn \log(mn))$
- Space complexity: $O(mn)$

## 2. Merge Sorted Lists of Sums

### Intuition

Take the number at position `i` of the first list. Its sums with the second list, in order, only grow. So each `i` stands for a sorted list of pairs, and the task is to merge these lists and stop after `k`.

The next smallest pair is always the front of one of them. Keep the fronts in a heap.

Only the first `k` positions of the first list can matter. The pair of position `k` with the first number of the second list already has `k` pairs before it that are no larger.

### Algorithm

1. Put the pair `(i, 0)` into a heap for each of the first `k` positions `i`, ordered by sum.
2. Take out the smallest pair `(i, j)` and add it to the answer.
3. If there is one, push `(i, j + 1)`.
4. Stop after `k` pairs, or when the heap is empty.

::tabs-start

```python
import heapq

class Solution:
    def kSmallestPairs(self, nums1: list[int], nums2: list[int], k: int) -> list[list[int]]:
        fronts = [(a + nums2[0], i, 0) for i, a in enumerate(nums1[:k])]
        pairs = []
        while fronts and len(pairs) < k:
            _, i, j = heapq.heappop(fronts)
            pairs.append([nums1[i], nums2[j]])
            if j + 1 < len(nums2):
                heapq.heappush(fronts, (nums1[i] + nums2[j + 1], i, j + 1))
        return pairs
```

```python check
assert Solution().kSmallestPairs([1, 7, 11], [2, 4, 6], 4) == [[1, 2], [1, 4], [1, 6], [7, 2]]
assert Solution().kSmallestPairs([1, 1, 2], [1, 2, 3], 2) == [[1, 1], [1, 1]]
assert len(Solution().kSmallestPairs([1, 2], [3], 9)) == 2
```

```typescript
function kSmallestPairs(nums1: number[], nums2: number[], k: number): number[][] {
    const fronts = new Heap<[i: number, j: number]>(
        ([i, j], [p, q]) => nums1[i] + nums2[j] < nums1[p] + nums2[q],
    );
    for (let i = 0; i < Math.min(k, nums1.length); i++) fronts.push([i, 0]);
    const pairs: number[][] = [];
    while (fronts.size > 0 && pairs.length < k) {
        const [i, j] = fronts.pop()!;
        pairs.push([nums1[i], nums2[j]]);
        if (j + 1 < nums2.length) fronts.push([i, j + 1]);
    }
    return pairs;
}
```

```typescript check
assert.deepEqual(kSmallestPairs([1, 7, 11], [2, 4, 6], 4), [[1, 2], [1, 4], [1, 6], [7, 2]]);
assert.equal(kSmallestPairs([1, 2], [3], 9).length, 2);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(k \log k)$
- Space complexity: $O(k)$

## Common Pitfalls

### Moving two pointers like in a merge

After `(0, 0)`, the next pair is `(0, 1)` or `(1, 0)`, but moving only one pointer forgets the other for good. There are many open candidates at once, which is why a heap is needed.

### Adding the same pair twice

If you push both `(i + 1, j)` and `(i, j + 1)` for each pair you take, most pairs arrive from two sides. Then you need a set of seen pairs. Starting with all `(i, 0)` avoids it.

### The heap in TypeScript

`Heap` stands for a small class of your own, which is told which of two items goes first. LeetCode provides `PriorityQueue`.
