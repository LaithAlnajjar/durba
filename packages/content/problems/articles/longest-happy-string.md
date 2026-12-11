## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Greedy Algorithms** - Making locally optimal choices (using the most frequent valid character) to build a global solution
- **Heaps (Priority Queues)** - Using a max-heap to efficiently retrieve the character with the highest remaining count
- **Recursion** - Breaking down the problem into smaller subproblems with reduced character counts

## 1. Greedy

### Intuition

A "happy" string has no three consecutive identical characters. To maximize length, we should greedily use the most abundant character whenever possible. However, if we just used the same character twice in a row, we must switch to a different one to avoid three in a row. By always picking the character with the highest remaining count (that we're allowed to use), we maximize our chances of using all characters.

### Algorithm

1. Track the remaining count of each character (`a`, `b`, `c`).
2. Track which character was just repeated (to avoid using it a third time).
3. In each iteration, find the character with the maximum count that is not the repeated one.
4. Append that character to the result and decrement its count.
5. If the last two characters are the same, mark that character as repeated; otherwise, reset.
6. Stop when no valid character can be added.

::tabs-start

```python
class Solution:
    def longestDiverseString(self, a: int, b: int, c: int) -> str:
        count = [a, b, c]
        res = []

        def getMax(repeated):
            idx = -1
            maxCnt = 0
            for i in range(3):
                if i == repeated or count[i] == 0:
                    continue
                if maxCnt < count[i]:
                    maxCnt = count[i]
                    idx = i
            return idx

        repeated = -1
        while True:
            maxChar = getMax(repeated)
            if maxChar == -1:
                break
            res.append(chr(maxChar + ord('a')))
            count[maxChar] -= 1
            if len(res) > 1 and res[-1] == res[-2]:
                repeated = maxChar
            else:
                repeated = -1

        return ''.join(res)
```

```java
public class Solution {
    public String longestDiverseString(int a, int b, int c) {
        int[] count = {a, b, c};
        StringBuilder res = new StringBuilder();

        int repeated = -1;
        while (true) {
            int maxChar = getMax(count, repeated);
            if (maxChar == -1) {
                break;
            }
            res.append((char) (maxChar + 'a'));
            count[maxChar]--;

            if (res.length() > 1 && res.charAt(res.length() - 1) == res.charAt(res.length() - 2)) {
                repeated = maxChar;
            } else {
                repeated = -1;
            }
        }

        return res.toString();
    }

    private int getMax(int[] count, int repeated) {
        int idx = -1, maxCnt = 0;
        for (int i = 0; i < 3; i++) {
            if (i == repeated || count[i] == 0) {
                continue;
            }
            if (maxCnt < count[i]) {
                maxCnt = count[i];
                idx = i;
            }
        }
        return idx;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} a
   * @param {number} b
   * @param {number} c
   * @return {string}
   */
  longestDiverseString(a: number, b: number, c: number): string {
    const count = [a, b, c];
    const res: string[] = [];

    const getMax = (repeated: number): number => {
      let idx = -1;
      let maxCnt = 0;
      for (let i = 0; i < 3; i++) {
        if (i === repeated || count[i] === 0) {
          continue;
        }
        if (maxCnt < count[i]) {
          maxCnt = count[i];
          idx = i;
        }
      }
      return idx;
    };

    let repeated = -1;
    while (true) {
      const maxChar = getMax(repeated);
      if (maxChar === -1) {
        break;
      }
      res.push(String.fromCharCode(maxChar + 97));
      count[maxChar]--;

      if (res.length > 1 && res[res.length - 1] === res[res.length - 2]) {
        repeated = maxChar;
      } else {
        repeated = -1;
      }
    }

    return res.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity:
  - $O(1)$ extra space.
  - $O(n)$ space for the output string.

## 2. Greedy (Max-Heap)

### Intuition

Using a max-heap streamlines finding the character with the highest count. We pop the top character and try to use it. If doing so would create three in a row, we instead use the second-highest character (if available), then push the first one back. This ensures we always make progress while respecting the constraint.

### Algorithm

1. Push all characters with non-zero counts into a max-heap as `(count, char)` pairs.
2. While the heap is not empty:
   - Pop the character with the highest count.
   - If the last two characters in the result match this character, try using the second-highest instead.
   - If no second option exists, stop.
   - Append the chosen character, decrement its count, and push it back if count remains positive.
3. Return the constructed string.

::tabs-start

```python
class Solution:
    def longestDiverseString(self, a: int, b: int, c: int) -> str:
        res = ""
        maxHeap = []
        for count, char in [(-a, "a"), (-b, "b"), (-c, "c")]:
            if count != 0:
                heapq.heappush(maxHeap, (count, char))

        while maxHeap:
            count, char = heapq.heappop(maxHeap)
            if len(res) > 1 and res[-1] == res[-2] == char:
                if not maxHeap:
                    break
                count2, char2 = heapq.heappop(maxHeap)
                res += char2
                count2 += 1
                if count2:
                    heapq.heappush(maxHeap, (count2, char2))
                heapq.heappush(maxHeap, (count, char))
            else:
                res += char
                count += 1
                if count:
                    heapq.heappush(maxHeap, (count, char))

        return res
```

```java
public class Solution {
    public String longestDiverseString(int a, int b, int c) {
        StringBuilder res = new StringBuilder();
        PriorityQueue<int[]> maxHeap = new PriorityQueue<>((x, y) -> y[0] - x[0]);

        if (a > 0) maxHeap.offer(new int[]{a, 'a'});
        if (b > 0) maxHeap.offer(new int[]{b, 'b'});
        if (c > 0) maxHeap.offer(new int[]{c, 'c'});

        while (!maxHeap.isEmpty()) {
            int[] first = maxHeap.poll();
            if (res.length() > 1 && res.charAt(res.length() - 1) == first[1] && res.charAt(res.length() - 2) == first[1]) {
                if (maxHeap.isEmpty()) break;
                int[] second = maxHeap.poll();
                res.append((char) second[1]);
                second[0]--;
                if (second[0] > 0) maxHeap.offer(second);
                maxHeap.offer(first);
            } else {
                res.append((char) first[1]);
                first[0]--;
                if (first[0] > 0) maxHeap.offer(first);
            }
        }

        return res.toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} a
   * @param {number} b
   * @param {number} c
   * @return {string}
   */
  longestDiverseString(a: number, b: number, c: number): string {
    const res: string[] = [];
    const maxHeap = new MaxPriorityQueue((x: [number, string]) => x[0]);

    if (a > 0) maxHeap.enqueue([a, 'a']);
    if (b > 0) maxHeap.enqueue([b, 'b']);
    if (c > 0) maxHeap.enqueue([c, 'c']);

    while (!maxHeap.isEmpty()) {
      const [count, char]: [number, string] = maxHeap.dequeue();

      if (res.length > 1 && res[res.length - 1] === char && res[res.length - 2] === char) {
        if (maxHeap.isEmpty()) break;
        const [count2, char2]: [number, string] = maxHeap.dequeue();
        res.push(char2);
        if (count2 - 1 > 0) maxHeap.enqueue([count2 - 1, char2]);
        maxHeap.enqueue([count, char]);
      } else {
        res.push(char);
        if (count - 1 > 0) maxHeap.enqueue([count - 1, char]);
      }
    }

    return res.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity:
  - $O(1)$ extra space.
  - $O(n)$ space for the output string.

## 3. Greedy (Recursion)

### Intuition

We can express the greedy logic recursively. At each step, we sort the characters by count (keeping the largest first) and decide how many of the most frequent character to use. If the most frequent character still dominates after using two of it, we insert one of the second character to break it up. Then we recurse on the reduced counts.

### Algorithm

1. Define a recursive function that takes counts and characters for all three options.
2. Reorder parameters so the first character has the highest count.
3. Base case: If the second count is zero, return up to two of the first character.
4. Use up to two of the first character. If the remaining count still exceeds the second, use one of the second character.
5. Recurse with updated counts and concatenate the results.

::tabs-start

```python
class Solution:
    def longestDiverseString(self, a: int, b: int, c: int) -> str:
        def rec(max1, max2, max3, char1, char2, char3):
            if max1 < max2:
                return rec(max2, max1, max3, char2, char1, char3)
            if max2 < max3:
                return rec(max1, max3, max2, char1, char3, char2)
            if max2 == 0:
                return [char1] * min(2, max1)

            use1 = min(2, max1)
            use2 = 1 if max1 - use1 >= max2 else 0
            res = [char1] * use1 + [char2] * use2
            return res + rec(max1 - use1, max2 - use2, max3, char1, char2, char3)

        return ''.join(rec(a, b, c, 'a', 'b', 'c'))
```

```java
public class Solution {
    public String longestDiverseString(int a, int b, int c) {
        return String.join("", rec(a, b, c, 'a', 'b', 'c'));
    }

    private List<String> rec(int max1, int max2, int max3, char char1, char char2, char char3) {
        if (max1 < max2) {
            return rec(max2, max1, max3, char2, char1, char3);
        }
        if (max2 < max3) {
            return rec(max1, max3, max2, char1, char3, char2);
        }
        if (max2 == 0) {
            List<String> result = new ArrayList<>();
            for (int i = 0; i < Math.min(2, max1); i++) {
                result.add(String.valueOf(char1));
            }
            return result;
        }

        int use1 = Math.min(2, max1);
        int use2 = (max1 - use1 >= max2) ? 1 : 0;

        List<String> res = new ArrayList<>();
        for (int i = 0; i < use1; i++) {
            res.add(String.valueOf(char1));
        }
        for (int i = 0; i < use2; i++) {
            res.add(String.valueOf(char2));
        }

        res.addAll(rec(max1 - use1, max2 - use2, max3, char1, char2, char3));
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} a
   * @param {number} b
   * @param {number} c
   * @return {string}
   */
  longestDiverseString(a: number, b: number, c: number): string {
    const rec = (
      max1: number,
      max2: number,
      max3: number,
      char1: string,
      char2: string,
      char3: string,
    ): string[] => {
      if (max1 < max2) {
        return rec(max2, max1, max3, char2, char1, char3);
      }
      if (max2 < max3) {
        return rec(max1, max3, max2, char1, char3, char2);
      }
      if (max2 === 0) {
        return Array(Math.min(2, max1)).fill(char1);
      }

      const use1 = Math.min(2, max1);
      const use2 = max1 - use1 >= max2 ? 1 : 0;

      const res: string[] = Array(use1).fill(char1).concat(Array(use2).fill(char2));
      return res.concat(rec(max1 - use1, max2 - use2, max3, char1, char2, char3));
    };

    return rec(a, b, c, 'a', 'b', 'c').join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity:
  - $O(n)$ for recursion stack.
  - $O(n)$ space for the output string.

## Common Pitfalls

### Forgetting to Track Consecutive Characters

A common mistake is only checking whether the last character matches the current one. The problem requires preventing three consecutive identical characters, not just two. You must track whether the last two characters are the same before deciding if you can add another of the same character.

### Greedily Using the Same Character Without Switching

Always picking the most frequent character without considering when to switch leads to suboptimal or invalid results. When you have used the most frequent character twice in a row, you must use a different character next, even if the most frequent one still has remaining count. Failing to switch results in either an invalid string or a shorter result than possible.

### Not Handling the Case When No Valid Character Exists

The algorithm must correctly terminate when no valid character can be added. This happens when all remaining characters would create three consecutive identical characters. Forgetting to handle this edge case can lead to infinite loops or incorrect outputs.
