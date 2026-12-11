## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Frequency Counting** - Using arrays or hash maps to count character occurrences in a string
- **Greedy Algorithms** - Making locally optimal choices (placing most frequent characters first) to achieve a global solution
- **Heap / Priority Queue** - Efficiently retrieving the maximum frequency element for character placement

## 1. Frequency Count

### Intuition

To avoid adjacent duplicates, we should always place the most frequent remaining character, then the second most frequent. This greedy approach works because alternating between the two most common characters maximizes our ability to separate identical characters. If any character appears more than `(n + 1) / 2`, reorganization is impossible.

### Algorithm

1. Count the frequency of each character in `freq` array.
2. If the max frequency exceeds `(n + 1) / 2`, return an empty string.
3. While building the `res`:
   - Find the character with the highest frequency at index `maxIdx` and append it.
   - If that character's `freq[maxIdx]` still has remaining count, temporarily hide it and find the next highest frequency character.
   - Append the second character and restore the first character's count.
4. Return the `res` string.

::tabs-start

```python
class Solution:
    def reorganizeString(self, s: str) -> str:
        freq = [0] * 26
        for char in s:
            freq[ord(char) - ord('a')] += 1

        max_freq = max(freq)
        if max_freq > (len(s) + 1) // 2:
            return ""

        res = []
        while len(res) < len(s):
            maxIdx = freq.index(max(freq))
            char = chr(maxIdx + ord('a'))
            res.append(char)
            freq[maxIdx] -= 1
            if freq[maxIdx] == 0:
                continue

            tmp = freq[maxIdx]
            freq[maxIdx] = float("-inf")
            nextMaxIdx = freq.index(max(freq))
            char = chr(nextMaxIdx + ord('a'))
            res.append(char)
            freq[maxIdx] = tmp
            freq[nextMaxIdx] -= 1

        return ''.join(res)
```

```java
public class Solution {
    public String reorganizeString(String s) {
        int[] freq = new int[26];
        for (char c : s.toCharArray()) {
            freq[c - 'a']++;
        }

        int maxFreq = Arrays.stream(freq).max().getAsInt();
        if (maxFreq > (s.length() + 1) / 2) {
            return "";
        }

        StringBuilder res = new StringBuilder();
        while (res.length() < s.length()) {
            int maxIdx = findMaxIndex(freq);
            char maxChar = (char) (maxIdx + 'a');
            res.append(maxChar);
            freq[maxIdx]--;

            if (freq[maxIdx] == 0) {
                continue;
            }

            int tmp = freq[maxIdx];
            freq[maxIdx] = Integer.MIN_VALUE;
            int nextMaxIdx = findMaxIndex(freq);
            char nextMaxChar = (char) (nextMaxIdx + 'a');
            res.append(nextMaxChar);
            freq[maxIdx] = tmp;
            freq[nextMaxIdx]--;
        }

        return res.toString();
    }

    private int findMaxIndex(int[] freq) {
        int maxIdx = 0;
        for (int i = 1; i < freq.length; i++) {
            if (freq[i] > freq[maxIdx]) {
                maxIdx = i;
            }
        }
        return maxIdx;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @return {string}
   */
  reorganizeString(s: string): string {
    const freq: number[] = new Array(26).fill(0);
    for (const char of s) {
      freq[char.charCodeAt(0) - 'a'.charCodeAt(0)]++;
    }

    const maxFreq = Math.max(...freq);
    if (maxFreq > Math.floor((s.length + 1) / 2)) {
      return '';
    }

    const findMaxIndex = (): number => {
      let maxIdx = 0;
      for (let i = 1; i < freq.length; i++) {
        if (freq[i] > freq[maxIdx]) {
          maxIdx = i;
        }
      }
      return maxIdx;
    };

    const res: string[] = [];
    while (res.length < s.length) {
      const maxIdx = findMaxIndex();
      const maxChar = String.fromCharCode(maxIdx + 'a'.charCodeAt(0));
      res.push(maxChar);
      freq[maxIdx]--;

      if (freq[maxIdx] === 0) {
        continue;
      }

      const tmp = freq[maxIdx];
      freq[maxIdx] = -Infinity;
      const nextMaxIdx = findMaxIndex();
      const nextMaxChar = String.fromCharCode(nextMaxIdx + 'a'.charCodeAt(0));
      res.push(nextMaxChar);
      freq[maxIdx] = tmp;
      freq[nextMaxIdx]--;
    }

    return res.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity:
  - $O(1)$ extra space, since we have at most $26$ different characters.
  - $O(n)$ space for the output string.

## 2. Frequency Count (Max-Heap)

### Intuition

A `maxHeap` efficiently gives us the most frequent character at any time. We pop the top character, add it to `res`, then push it back with decremented count after processing the next character. This delay ensures we never place the same character twice in a row. If the heap is empty but we still have a `prev` pending character, reorganization failed.

### Algorithm

1. Count frequencies and build a `maxHeap` of `(count, character)` pairs.
2. Track a `prev` element that was just used and cannot be immediately reused.
3. While the `maxHeap` is not empty or `prev` exists:
   - If `prev` exists but the `maxHeap` is empty, return an empty string.
   - Pop the top element `cnt`, append its character, and decrement `cnt`.
   - Push `prev` back to the `maxHeap` if it exists.
   - Set `prev` to the current element if its count is still positive.
4. Return the `res` string.

::tabs-start

```python
class Solution:
    def reorganizeString(self, s: str) -> str:
        count = Counter(s)
        maxHeap = [[-cnt, char] for char, cnt in count.items()]
        heapq.heapify(maxHeap)

        prev = None
        res = ""
        while maxHeap or prev:
            if prev and not maxHeap:
                return ""

            cnt, char = heapq.heappop(maxHeap)
            res += char
            cnt += 1

            if prev:
                heapq.heappush(maxHeap, prev)
                prev = None

            if cnt != 0:
                prev = [cnt, char]

        return res
```

```java
public class Solution {
    public String reorganizeString(String s) {
        int[] freq = new int[26];
        for (char c : s.toCharArray()) {
            freq[c - 'a']++;
        }

        PriorityQueue<int[]> maxHeap = new PriorityQueue<>((a, b) -> b[0] - a[0]);
        for (int i = 0; i < 26; i++) {
            if (freq[i] > 0) {
                maxHeap.offer(new int[]{freq[i], i});
            }
        }

        StringBuilder res = new StringBuilder();
        int[] prev = null;
        while (!maxHeap.isEmpty() || prev != null) {
            if (prev != null && maxHeap.isEmpty()) {
                return "";
            }

            int[] curr = maxHeap.poll();
            res.append((char) (curr[1] + 'a'));
            curr[0]--;

            if (prev != null) {
                maxHeap.offer(prev);
                prev = null;
            }

            if (curr[0] > 0) {
                prev = curr;
            }
        }

        return res.toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @return {string}
   */
  reorganizeString(s: string): string {
    const freq: number[] = new Array(26).fill(0);
    for (const char of s) {
      freq[char.charCodeAt(0) - 'a'.charCodeAt(0)]++;
    }

    const maxHeap = new MaxPriorityQueue(([count]: [number, string]) => count);
    for (let i = 0; i < 26; i++) {
      if (freq[i] > 0) {
        maxHeap.enqueue([freq[i], String.fromCharCode(i + 'a'.charCodeAt(0))]);
      }
    }

    let res = '';
    let prev: [number, string] | null = null;

    while (!maxHeap.isEmpty() || prev) {
      if (prev && maxHeap.isEmpty()) {
        return '';
      }

      const [count, char]: [number, string] = maxHeap.dequeue();
      res += char;

      if (prev) {
        maxHeap.enqueue(prev);
        prev = null;
      }
      if (count > 1) {
        prev = [count - 1, char];
      }
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity:
  - $O(1)$ extra space, since we have at most $26$ different characters.
  - $O(n)$ space for the output string.

## 3. Frequency Count (Greedy)

### Intuition

Instead of building the string character by character, we can place characters at alternating indices. First, fill all even indices (0, 2, 4, ...) with the most frequent character. This guarantees no two identical characters are adjacent since they are separated by at least one position. Then fill the remaining positions with other characters, wrapping to odd indices when even slots are exhausted. We use `idx` to track the current position and update it using `idx += 2`.

### Algorithm

1. Count frequencies in `freq` and find the most frequent character at `maxIdx`.
2. If the max frequency exceeds `(n + 1) / 2`, return an empty string.
3. Place the most frequent character at indices 0, 2, 4, ... until exhausted.
4. For all remaining characters `i`:
   - Place them at the current `idx`, incrementing by 2 each time.
   - When the `idx` exceeds `n`, wrap to `idx = 1` and continue with odd positions.
5. Return the `res` string.

::tabs-start

```python
class Solution:
    def reorganizeString(self, s: str) -> str:
        freq = [0] * 26
        for char in s:
            freq[ord(char) - ord('a')] += 1

        max_idx = freq.index(max(freq))
        max_freq = freq[max_idx]
        if max_freq > (len(s) + 1) // 2:
            return ""

        res = [''] * len(s)
        idx = 0
        max_char = chr(max_idx + ord('a'))

        while freq[max_idx] > 0:
            res[idx] = max_char
            idx += 2
            freq[max_idx] -= 1

        for i in range(26):
            while freq[i] > 0:
                if idx >= len(s):
                    idx = 1
                res[idx] = chr(i + ord('a'))
                idx += 2
                freq[i] -= 1

        return ''.join(res)
```

```java
public class Solution {
    public String reorganizeString(String s) {
        int[] freq = new int[26];
        for (char c : s.toCharArray()) {
            freq[c - 'a']++;
        }

        int maxIdx = 0;
        for (int i = 1; i < 26; i++) {
            if (freq[i] > freq[maxIdx]) {
                maxIdx = i;
            }
        }

        int maxFreq = freq[maxIdx];
        if (maxFreq > (s.length() + 1) / 2) {
            return "";
        }

        char[] res = new char[s.length()];
        int idx = 0;
        char maxChar = (char) (maxIdx + 'a');

        while (freq[maxIdx] > 0) {
            res[idx] = maxChar;
            idx += 2;
            freq[maxIdx]--;
        }

        for (int i = 0; i < 26; i++) {
            while (freq[i] > 0) {
                if (idx >= s.length()) {
                    idx = 1;
                }
                res[idx] = (char) (i + 'a');
                idx += 2;
                freq[i]--;
            }
        }

        return new String(res);
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @return {string}
   */
  reorganizeString(s: string): string {
    const freq: number[] = new Array(26).fill(0);
    for (const char of s) {
      freq[char.charCodeAt(0) - 'a'.charCodeAt(0)]++;
    }

    let maxIdx = 0;
    for (let i = 1; i < 26; i++) {
      if (freq[i] > freq[maxIdx]) {
        maxIdx = i;
      }
    }

    const maxFreq = freq[maxIdx];
    if (maxFreq > Math.floor((s.length + 1) / 2)) {
      return '';
    }

    const res: string[] = new Array(s.length).fill('');
    let idx = 0;
    const maxChar = String.fromCharCode(maxIdx + 'a'.charCodeAt(0));

    while (freq[maxIdx] > 0) {
      res[idx] = maxChar;
      idx += 2;
      freq[maxIdx]--;
    }

    for (let i = 0; i < 26; i++) {
      while (freq[i] > 0) {
        if (idx >= s.length) {
          idx = 1;
        }
        res[idx] = String.fromCharCode(i + 'a'.charCodeAt(0));
        idx += 2;
        freq[i]--;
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
  - $O(1)$ extra space, since we have at most $26$ different characters.
  - $O(n)$ space for the output string.

## Common Pitfalls

### Incorrect Impossibility Check

The condition for impossibility is when the most frequent character appears more than `(n + 1) / 2` times. Using `n / 2` or forgetting the ceiling division leads to incorrect rejection of valid inputs or acceptance of impossible cases.

### Placing Characters at Wrong Indices in Greedy Approach

When using the index-based greedy approach, characters must be placed at even indices first (0, 2, 4, ...) before wrapping to odd indices. Failing to reset the index to 1 after exceeding the array length results in index out-of-bounds errors or incorrect placements.

### Re-inserting the Same Character into the Heap Immediately

In the heap-based approach, the just-used character must be held back for one iteration before reinsertion. Pushing it back immediately allows it to be selected again on the next pop, creating adjacent duplicates.
