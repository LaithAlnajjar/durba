## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Binary Number System** - Understanding how binary addition works with carry propagation
- **String Manipulation** - Iterating through strings, reversing, and building result strings character by character
- **Two Pointers** - Using two pointers to traverse strings of different lengths simultaneously from the end

## 1. Iteration

### Intuition

Adding binary numbers works just like adding decimal numbers by hand, except we only have digits 0 and 1. We start from the rightmost digits (least significant bits) and add corresponding digits along with any carry from the previous position. If the sum is 2 or more, we carry 1 to the next position. We reverse both strings first to make indexing from the right easier, then build the result and reverse it at the end.

### Algorithm

1. Reverse both input strings for easier right-to-left processing.
2. Initialize `carry = 0` and an empty result string.
3. For each position from 0 to the maximum length of the two strings:
   - Get the digit from each string (0 if past the string's length).
   - Calculate `total = digitA + digitB + carry`.
   - Append `total % 2` to the result.
   - Update `carry = total / 2`.
4. If `carry` remains, append "1".
5. Reverse the result string and return.

::tabs-start

```python
class Solution:
    def addBinary(self, a: str, b: str) -> str:
        res = ""
        carry = 0

        a, b = a[::-1], b[::-1]
        for i in range(max(len(a), len(b))):
            digitA = ord(a[i]) - ord("0") if i < len(a) else 0
            digitB = ord(b[i]) - ord("0") if i < len(b) else 0

            total = digitA + digitB + carry
            char = str(total % 2)
            res = char + res
            carry = total // 2

        if carry:
            res = "1" + res

        return res
```

```java
public class Solution {
    public String addBinary(String a, String b) {
        StringBuilder res = new StringBuilder();
        int carry = 0;

        StringBuilder sa = new StringBuilder(a).reverse();
        StringBuilder sb = new StringBuilder(b).reverse();

        for (int i = 0; i < Math.max(sa.length(), sb.length()); i++) {
            int digitA = i < sa.length() ? sa.charAt(i) - '0' : 0;
            int digitB = i < sb.length() ? sb.charAt(i) - '0' : 0;

            int total = digitA + digitB + carry;
            char c = (char)((total % 2) + '0');
            res.append(c);
            carry = total / 2;
        }

        if (carry > 0) {
            res.append('1');
        }

        return res.reverse().toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} a
   * @param {string} b
   * @return {string}
   */
  addBinary(a: string, b: string): string {
    let res: string[] = [];
    let carry = 0;

    a = a.split('').reverse().join('');
    b = b.split('').reverse().join('');

    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const digitA = i < a.length ? Number(a[i]) : 0;
      const digitB = i < b.length ? Number(b[i]) : 0;

      const total = digitA + digitB + carry;
      const char = (total % 2).toString();
      res.push(char);
      carry = Math.floor(total / 2);
    }

    if (carry) {
      res.push('1');
    }
    res.reverse();
    return res.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(max(m, n))$
- Space complexity: $O(m + n)$

> Where $m$ and $n$ are the lengths of the strings $a$ and $b$ respectively.

## 2. Iteration (Optimal)

### Intuition

Instead of reversing the strings upfront, we can use two pointers starting at the end of each string and work backward. This avoids the extra space and time needed to reverse the input strings. We continue until both pointers have moved past the beginning of their strings and no carry remains. The result is built in reverse order, so we reverse it once at the end.

### Algorithm

1. Initialize pointers `i` and `j` at the last index of strings `a` and `b`.
2. Initialize `carry = 0` and an empty result list.
3. While `i >= 0` or `j >= 0` or `carry > 0`:
   - Get the digit at position `i` in `a` (0 if `i < 0`).
   - Get the digit at position `j` in `b` (0 if `j < 0`).
   - Calculate `total = digitA + digitB + carry`.
   - Append `total % 2` to the result.
   - Update `carry = total / 2`.
   - Decrement both `i` and `j`.
4. Reverse the result and return as a string.

::tabs-start

```python
class Solution:
    def addBinary(self, a: str, b: str) -> str:
        res = []
        carry = 0

        i, j = len(a) - 1, len(b) - 1
        while i >= 0 or j >= 0 or carry > 0:
            digitA = int(a[i]) if i >= 0 else 0
            digitB = int(b[j]) if j >= 0 else 0

            total = digitA + digitB + carry
            res.append(total % 2)
            carry = total // 2

            i -= 1
            j -= 1

        res.reverse()
        return ''.join(map(str, res))
```

```java
public class Solution {
    public String addBinary(String a, String b) {
        StringBuilder res = new StringBuilder();
        int carry = 0;

        int i = a.length() - 1, j = b.length() - 1;
        while (i >= 0 || j >= 0 || carry > 0) {
            int digitA = i >= 0 ? a.charAt(i) - '0' : 0;
            int digitB = j >= 0 ? b.charAt(j) - '0' : 0;

            int total = digitA + digitB + carry;
            res.append(total % 2);
            carry = total / 2;

            i--;
            j--;
        }

        return res.reverse().toString();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} a
   * @param {string} b
   * @return {string}
   */
  addBinary(a: string, b: string): string {
    let res: number[] = [];
    let carry = 0;

    let i = a.length - 1,
      j = b.length - 1;
    while (i >= 0 || j >= 0 || carry > 0) {
      const digitA = i >= 0 ? Number(a[i]) : 0;
      const digitB = j >= 0 ? Number(b[j]) : 0;

      const total = digitA + digitB + carry;
      res.push(total % 2);
      carry = Math.floor(total / 2);

      i--;
      j--;
    }
    res.reverse();
    return res.join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(max(m, n))$
- Space complexity: $O(max(m, n))$

> Where $m$ and $n$ are the lengths of the strings $a$ and $b$ respectively.

## Common Pitfalls

### Forgetting the Final Carry

After processing all digits, there may still be a carry of 1 that needs to be added to the result. Forgetting to check for this will produce incorrect results for cases like "1" + "1" = "10".

```python
# Wrong: missing final carry check
return ''.join(res)
# Correct: handle remaining carry
if carry:
    res.append('1')
return ''.join(res)
```

### Processing Strings in Wrong Direction

Binary addition must process digits from right to left (least significant to most significant). A common mistake is iterating from the start of the strings instead of the end, which produces completely wrong results.
