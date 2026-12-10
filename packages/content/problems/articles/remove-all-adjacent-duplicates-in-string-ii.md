## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Stack Data Structure** - Tracking consecutive character counts and efficiently handling removals
- **Two Pointers** - Using read and write pointers to modify strings in-place
- **String Manipulation** - Working with mutable character arrays and substring operations

## 1. Brute Force

### Intuition

The most direct approach is to repeatedly scan the string looking for `k` consecutive identical characters. When found, we remove them and restart the scan from the beginning since the removal might create new groups of `k` adjacent duplicates.

This process continues until a full scan completes without finding any group to remove. While straightforward, this approach is inefficient because each removal requires rescanning from the start.

### Algorithm

1. Convert the string to a mutable format (list or character array).
2. Repeatedly scan the string:
   - Track the current character and count consecutive occurrences.
   - When the count reaches `k`, remove those characters from the string, set a flag, and restart the scan.
3. If a full scan completes without any removal, exit the loop.
4. Return the resulting string.

::tabs-start

```python
class Solution:
    def removeDuplicates(self, s: str, k: int) -> str:
        while s:
            flag = False
            cur = s[0]
            cnt = 1
            for i in range(1, len(s)):
                if cur != s[i]:
                    cnt = 0
                    cur = s[i]
                cnt += 1
                if cnt == k:
                    s = s[:i - cnt + 1] + s[i + 1:]
                    flag = True
                    break

            if not flag:
                break

        return s
```

```java
public class Solution {
    public String removeDuplicates(String s, int k) {
        while (s.length() != 0) {
            boolean flag = false;
            char cur = s.charAt(0);
            int cnt = 1;

            for (int i = 1; i < s.length(); i++) {
                if (cur != s.charAt(i)) {
                    cnt = 0;
                    cur = s.charAt(i);
                }
                cnt++;
                if (cnt == k) {
                    s = s.substring(0, i - cnt + 1) + s.substring(i + 1);
                    flag = true;
                    break;
                }
            }

            if (!flag) {
                break;
            }
        }

        return s;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {number} k
   * @return {string}
   */
  removeDuplicates(s: string, k: number): string {
    while (s) {
      let flag = false;
      let cur = s[0];
      let cnt = 1;

      for (let i = 1; i < s.length; i++) {
        if (cur !== s[i]) {
          cnt = 0;
          cur = s[i];
        }
        cnt++;
        if (cnt === k) {
          s = s.slice(0, i - cnt + 1) + s.slice(i + 1);
          flag = true;
          break;
        }
      }

      if (!flag) {
        break;
      }
    }

    return s;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\frac {n ^ 2}{k})$
- Space complexity: $O(n)$

## 2. Stack

### Intuition

To avoid rescanning the entire string after each removal, we can use a stack to track consecutive counts as we process each character. When we encounter a character, we check if it matches the previous one. If so, we increment the count; otherwise, we start a new count.

When the count reaches `k`, we remove those `k` characters and continue from where we left off. The stack helps us remember the count before the removal so we can correctly continue counting if the characters before and after the removed segment match.

### Algorithm

1. Convert the string to a mutable list and initialize an empty stack to track counts.
2. Iterate through the string with an index `i`:
   - If the current character differs from the previous, push `1` onto the stack.
   - If it matches, increment the top of the stack.
   - If the count reaches `k`, pop from the stack, delete those `k` characters, and adjust the index.
3. Continue until the end of the string.
4. Return the resulting string.

::tabs-start

```python
class Solution:
    def removeDuplicates(self, s: str, k: int) -> str:
        stack = []
        n = len(s)
        i = 0
        s = list(s)

        while i < n:
            if i == 0 or s[i] != s[i - 1]:
                stack.append(1)
            else:
                stack[-1] += 1
                if stack[-1] == k:
                    stack.pop()
                    del s[i - k + 1:i + 1]
                    i -= k
                    n -= k

            i += 1

        return ''.join(s)
```

```java
public class Solution {
    public String removeDuplicates(String s, int k) {
        StringBuilder sb = new StringBuilder(s);
        Stack<Integer> stack = new Stack<>();
        int i = 0;

        while (i < sb.length()) {
            if (i == 0 || sb.charAt(i) != sb.charAt(i - 1)) {
                stack.push(1);
            } else {
                stack.push(stack.pop() + 1);
                if (stack.peek() == k) {
                    stack.pop();
                    sb.delete(i - k + 1, i + 1);
                    i -= k;
                }
            }
            i++;
        }

        return sb.toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {number} k
   * @return {string}
   */
  removeDuplicates(s: string, k: number): string {
    let stack: number[] = [];
    let arr = s.split('');
    let i = 0;

    while (i < arr.length) {
      if (i === 0 || arr[i] !== arr[i - 1]) {
        stack.push(1);
      } else {
        stack[stack.length - 1]++;
        if (stack[stack.length - 1] === k) {
          stack.pop();
          arr.splice(i - k + 1, k);
          i -= k;
        }
      }
      i++;
    }

    return arr.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Stack (Optimal)

### Intuition

Instead of modifying the string and tracking counts separately, we can store both the character and its count together in the stack. This eliminates the need for in-place string manipulation and index adjustments.

Each stack entry is a pair of (character, count). When we encounter a new character, we either increment the count of the top entry (if it matches) or push a new entry. When a count reaches `k`, we simply pop that entry. Building the result at the end involves expanding each entry back into its characters.

### Algorithm

1. Initialize a stack where each entry stores a character and its consecutive count.
2. For each character in the string:
   - If the stack is non-empty and the top character matches, increment its count.
   - Otherwise, push a new entry with count `1`.
   - If the count reaches `k`, pop the entry from the stack.
3. Build the result by expanding each stack entry: repeat each character by its count.
4. Return the resulting string.

::tabs-start

```python
class Solution:
    def removeDuplicates(self, s: str, k: int) -> str:
        stack = []  # [char, count]

        for c in s:
            if stack and stack[-1][0] == c:
                stack[-1][1] += 1
            else:
                stack.append([c, 1])
            if stack[-1][1] == k:
                stack.pop()

        return ''.join(char * count for char, count in stack)
```

```java
public class Solution {
    public String removeDuplicates(String s, int k) {
        Stack<int[]> stack = new Stack<>(); // [char, count]

        for (char c : s.toCharArray()) {
            if (!stack.isEmpty() && stack.peek()[0] == c) {
                stack.peek()[1]++;
            } else {
                stack.push(new int[] {c, 1});
            }
            if (stack.peek()[1] == k) {
                stack.pop();
            }
        }

        StringBuilder res = new StringBuilder();
        while (!stack.isEmpty()) {
            int[] top = stack.pop();
            res.append(String.valueOf((char) top[0]).repeat(top[1]));
        }

        return res.reverse().toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {number} k
   * @return {string}
   */
  removeDuplicates(s: string, k: number): string {
    const stack: [string, number][] = []; // [char, count]

    for (const c of s) {
      if (stack.length && stack[stack.length - 1][0] === c) {
        stack[stack.length - 1][1]++;
      } else {
        stack.push([c, 1]);
      }
      if (stack[stack.length - 1][1] === k) {
        stack.pop();
      }
    }

    let res = '';
    for (const [char, count] of stack) {
      res += char.repeat(count);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Two Pointers

### Intuition

This approach uses the input array itself as both the working space and the result, avoiding the need for a separate stack data structure. We use two pointers: `j` reads through the original string while `i` writes the result.

A separate count array tracks consecutive occurrences at each write position. When we write a character, we check if it matches the previous written character to determine its count. If the count reaches `k`, we "rewind" the write pointer by `k` positions, effectively removing those characters.

### Algorithm

1. Convert the string to a mutable character array and create a count array of the same size.
2. Use two pointers: `j` iterates through the original string, `i` tracks the write position.
3. For each character at position `j`:
   - Copy it to position `i`.
   - Set its count to `1`. If the previous character (at `i-1`) is the same, add the previous count to the current count.
   - If the count reaches `k`, move `i` back by `k` positions.
   - Increment `i`.
4. Return the substring from `0` to `i`.

::tabs-start

```python
class Solution:
    def removeDuplicates(self, s: str, k: int) -> str:
        i = 0
        n = len(s)
        count = [0] * n
        s = list(s)
        for j in range(n):
            s[i] = s[j]
            count[i] = 1
            if i > 0 and s[i - 1] == s[j]:
                count[i] += count[i - 1]
            if count[i] == k:
                i -= k
            i += 1
        return ''.join(s[:i])
```

```java
public class Solution {
    public String removeDuplicates(String s, int k) {
        int i = 0, n = s.length();
        char[] str = s.toCharArray();
        int[] count = new int[n];
        for (int j = 0; j < n; j++) {
            str[i] = str[j];
            count[i] = 1;
            if (i > 0 && str[i - 1] == str[j]) {
                count[i] += count[i - 1];
            }
            if (count[i] == k) {
                i -= k;
            }
            i++;
        }
        return new String(str, 0, i);
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @param {number} k
   * @return {string}
   */
  removeDuplicates(s: string, k: number): string {
    let i = 0;
    const n = s.length;
    const count: number[] = new Array(n).fill(0);
    const arr = s.split('');
    for (let j = 0; j < n; j++) {
      arr[i] = arr[j];
      count[i] = 1;
      if (i > 0 && arr[i - 1] === arr[j]) {
        count[i] += count[i - 1];
      }
      if (count[i] === k) {
        i -= k;
      }
      i++;
    }
    return arr.slice(0, i).join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Not Continuing After Removal Creates New Groups

After removing `k` adjacent duplicates, the characters before and after the removed section may now be adjacent and form a new group of duplicates. A common mistake is stopping after a single removal pass. The solution must continue checking for new groups that may have been created by previous removals.

### Resetting Count When Characters Match After Removal

When using a stack-based approach, after removing `k` characters, the new top of the string may match the next character being processed. Failing to properly inherit or restore the count from before the removal leads to incorrect duplicate detection. The count must reflect the consecutive sequence that existed before the removal.

### Off-by-One Errors in Substring Removal

When removing `k` characters ending at index `i`, the removal range is from `i - k + 1` to `i` (inclusive). A common bug is using `i - k` as the start index or forgetting to adjust the current index after removal. Both the string length and the iteration index must be updated correctly to avoid processing removed characters or skipping valid ones.
