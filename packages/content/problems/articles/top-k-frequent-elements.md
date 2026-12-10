## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Maps** - Using dictionaries to count element frequencies efficiently
- **Sorting** - Sorting elements by custom criteria (frequency in this case)
- **Heap/Priority Queue** - Using min-heaps to maintain the top k elements efficiently
- **Bucket Sort** - Understanding how to use array indices as buckets for counting-based sorting

## 1. Sorting

### Intuition

To find the `k` most frequent elements, we first need to know how often each number appears.
Once we count the frequencies, we can sort the unique numbers based on how many times they occur.
After sorting, the numbers with the highest frequencies will naturally appear at the end of the list.
By taking the last `k` entries, we get the `k` most frequent elements.

This approach is easy to reason about:
**count the frequencies → sort by frequency → take the top `k`.**

### Algorithm

1. Create a hash map to store the frequency of each number.
2. Build a list of `[frequency, number]` pairs from the map.
3. Sort this list in ascending order based on frequency.
4. Create an empty result list.
5. Repeatedly pop from the end of the sorted list (highest frequency) and append the number to the result.
6. Stop when the result contains `k` elements.
7. Return the result list.

::tabs-start

```python
class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        count = {}
        for num in nums:
            count[num] = 1 + count.get(num, 0)

        arr = []
        for num, cnt in count.items():
            arr.append([cnt, num])
        arr.sort()

        res = []
        while len(res) < k:
            res.append(arr.pop()[1])
        return res
```

```java
public class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int num : nums) {
            count.put(num, count.getOrDefault(num, 0) + 1);
        }

        List<int[]> arr = new ArrayList<>();
        for (Map.Entry<Integer, Integer> entry : count.entrySet()) {
            arr.add(new int[] {entry.getValue(), entry.getKey()});
        }
        arr.sort((a, b) -> b[0] - a[0]);

        int[] res = new int[k];
        for (int i = 0; i < k; i++) {
            res[i] = arr.get(i)[1];
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number[]}
   */
  topKFrequent(nums: number[], k: number): number[] {
    const count: { [key: number]: number } = {};
    for (const num of nums) {
      count[num] = (count[num] || 0) + 1;
    }

    const arr = Object.entries(count).map(([num, freq]) => [freq, parseInt(num)]);
    arr.sort((a, b) => b[0] - a[0]);

    return arr.slice(0, k).map((pair) => pair[1]);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 2. Min-Heap

### Intuition

After counting how often each number appears, we want to efficiently keep track of only the `k` most frequent elements.
A **min-heap** is perfect for this because it always keeps the smallest element at the top.
By pushing `(frequency, value)` pairs into the heap and removing the smallest whenever the heap grows beyond size `k`, we ensure that the heap always contains the top `k` most frequent elements.
In the end, the heap holds exactly the `k` values with the highest frequencies.

### Algorithm

1. Build a frequency map that counts how many times each number appears.
2. Create an empty min-heap.
3. For each number in the frequency map:
   - Push `(frequency, number)` into the heap.
   - If the heap size becomes greater than `k`, pop once to remove the smallest frequency.
4. After processing all numbers, the heap contains the `k` most frequent elements.
5. Pop all elements from the heap and collect their numbers into the result list.
6. Return the result.

::tabs-start

```python
class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        count = {}
        for num in nums:
            count[num] = 1 + count.get(num, 0)

        heap = []
        for num in count.keys():
            heapq.heappush(heap, (count[num], num))
            if len(heap) > k:
                heapq.heappop(heap)

        res = []
        for i in range(k):
            res.append(heapq.heappop(heap)[1])
        return res
```

```java
public class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        for (int num : nums) {
            count.put(num, count.getOrDefault(num, 0) + 1);
        }

        PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> a[0] - b[0]);
        for (Map.Entry<Integer, Integer> entry : count.entrySet()) {
            heap.offer(new int[]{entry.getValue(), entry.getKey()});
            if (heap.size() > k) {
                heap.poll();
            }
        }

        int[] res = new int[k];
        for (int i = 0; i < k; i++) {
            res[i] = heap.poll()[1];
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @param {number} k
   * @return {number[]}
   */
  topKFrequent(nums: number[], k: number): number[] {
    const count: { [key: number]: number } = {};
    for (const num of nums) {
      count[num] = (count[num] || 0) + 1;
    }

    const heap = new MinPriorityQueue((x: [number, number]) => x[1]);
    for (const [num, cnt] of Object.entries(count)) {
      heap.enqueue([Number(num), cnt]);
      if (heap.size() > k) heap.dequeue();
    }

    const res: number[] = [];
    for (let i = 0; i < k; i++) {
      const [num, cnt]: [number, number] = heap.dequeue();
      res.push(num);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log k)$
- Space complexity: $O(n + k)$

> Where $n$ is the length of the array and $k$ is the number of top frequent elements.

## 3. Bucket Sort

### Intuition

Each number in the array appears a certain number of times, and the maximum possible frequency is the length of the array.
We can use this idea by creating a list where the index represents a frequency, and at each index we store all numbers that appear exactly that many times.

For example:

- All numbers that appear `1` time go into group `freq[1]`.
- All numbers that appear `2` times go into group `freq[2]`.
- And so on.

After we build these groups, we look from the highest possible frequency down to the lowest and collect numbers from these groups until we have `k` of them.
This way, we directly jump to the most frequent numbers without sorting all the elements by frequency.

### Algorithm

1. Build a frequency map that counts how many times each number appears.
2. Create a list of groups `freq`, where `freq[i]` will store all numbers that appear exactly `i` times.
3. For each number and its frequency in the map, add the number to `freq[frequency]`.
4. Initialize an empty result list.
5. Loop from the largest possible frequency down to `1`:
   - For each number in `freq[i]`, add it to the result list.
   - Once the result contains `k` numbers, return it.

::tabs-start

```python
class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        count = {}
        freq = [[] for i in range(len(nums) + 1)]

        for num in nums:
            count[num] = 1 + count.get(num, 0)
        for num, cnt in count.items():
            freq[cnt].append(num)

        res = []
        for i in range(len(freq) - 1, 0, -1):
            for num in freq[i]:
                res.append(num)
                if len(res) == k:
                    return res
```

```java
public class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> count = new HashMap<>();
        List<Integer>[] freq = new List[nums.length + 1];

        for (int i = 0; i < freq.length; i++) {
            freq[i] = new ArrayList<>();
        }

        for (int n : nums) {
            count.put(n, count.getOrDefault(n, 0) + 1);
        }
        for (Map.Entry<Integer, Integer> entry : count.entrySet()) {
            freq[entry.getValue()].add(entry.getKey());
        }

        int[] res = new int[k];
        int index = 0;
        for (int i = freq.length - 1; i > 0 && index < k; i--) {
            for (int n : freq[i]) {
                res[index++] = n;
                if (index == k) {
                    return res;
                }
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
   * @param {number} k
   * @return {number[]}
   */
  topKFrequent(nums: number[], k: number): number[] {
    const count: { [key: number]: number } = {};
    const freq: number[][] = Array.from({ length: nums.length + 1 }, () => []);

    for (const n of nums) {
      count[n] = (count[n] || 0) + 1;
    }
    for (const n in count) {
      freq[count[n]].push(parseInt(n));
    }

    const res: number[] = [];
    for (let i = freq.length - 1; i > 0; i--) {
      for (const n of freq[i]) {
        res.push(n);
        if (res.length === k) {
          return res;
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Using a Max-Heap Instead of Min-Heap

When keeping track of the top `k` elements, a min-heap of size `k` is needed so you can efficiently remove the smallest frequency when the heap exceeds size `k`. Using a max-heap requires storing all elements and then extracting `k` times, which is less efficient. The min-heap approach maintains only the `k` largest frequencies at any time.

### Forgetting to Handle Ties in Frequency

When multiple numbers have the same frequency, the order in which they appear in the result may vary. Most problem statements accept any valid ordering, but some solutions incorrectly assume a specific order or break when frequencies are equal. Ensure your comparison function handles equal frequencies gracefully.

### Off-By-One in Bucket Sort Index

In bucket sort, frequencies range from `1` to `n` (the array length), so you need `n + 1` buckets indexed `0` to `n`. A common mistake is creating only `n` buckets, causing an index out of bounds error when an element appears `n` times. Always allocate `len(nums) + 1` buckets to accommodate all possible frequencies.
