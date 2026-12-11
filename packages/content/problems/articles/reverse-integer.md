## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Integer Arithmetic** - Using modulo (%) to extract digits and integer division (/) to remove digits
- **Overflow Detection** - Understanding 32-bit signed integer bounds and checking for overflow before it occurs
- **Handling Negative Numbers** - Knowing how modulo and division behave differently for negative values across languages

## 1. Brute Force

### Intuition

We want to reverse the digits of an integer `x` (for example, `123 -> 321`, `-120 -> -21`).

A very simple way to do this is:

- ignore the sign for a moment and work with the absolute value
- convert the number to a string so digits become easy to manipulate
- reverse the string and convert it back to an integer
- restore the original sign if `x` was negative

Finally, the problem usually requires that the answer must fit in a **32-bit signed integer** range:

- from `-2^31` to `2^31 - 1`
  If the reversed number goes outside this range, we return `0`.

This approach is beginner-friendly because it uses direct operations on strings instead of manual digit math.

### Algorithm

1. Save the original value of `x` in `org` so we remember its sign.
2. Convert `x` to its absolute value.
3. Convert the number to a string.
4. Reverse the string.
5. Convert the reversed string back to an integer `res` (this automatically removes leading zeros).
6. If the original number was negative, make `res` negative.
7. Check if `res` fits in the 32-bit signed integer range:
   - If it does not, return `0`.
8. Otherwise, return the reversed number.

::tabs-start

```python
class Solution:
    def reverse(self, x: int) -> int:
        org = x
        x = abs(x)
        res = int(str(x)[::-1])
        if org < 0:
            res *= -1
        if res < -(1 << 31) or res > (1 << 31) - 1:
            return 0
        return res
```

```java
public class Solution {
    public int reverse(int x) {
        if (x == Integer.MIN_VALUE) {
            return 0;
        }
        int org = x;
        x = Math.abs(x);
        long res = Long.parseLong(new StringBuilder(
                   String.valueOf(x)).reverse().toString()
                );
        if (org < 0) {
            res *= -1;
        }
        if (res < -(1 << 31) || res > (1 << 31) - 1) {
            return 0;
        }
        return (int)res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} x
   * @return {number}
   */
  reverse(x: number): number {
    const org = x;
    x = Math.abs(x);
    let res = parseInt(x.toString().split('').reverse().join(''));
    if (org < 0) {
      res *= -1;
    }
    if (res < -(2 ** 31) || res > 2 ** 31 - 1) {
      return 0;
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$
- Space complexity: $O(1)$

## 2. Recursion

### Intuition

We want to reverse the digits of an integer while **preserving its sign** and ensuring the result fits within the **32-bit signed integer range**.

Instead of reversing digits using strings, this approach uses **pure arithmetic** and **recursion**.
The idea is simple:

- Take the last digit of the number
- Append it to a running reversed value
- Remove the last digit from the number
- Repeat until the number becomes `0`

Recursion naturally fits this process because each step reduces the problem size by one digit.

### Algorithm

1. Determine the sign of the number (`+` or `-`) and work with its absolute value.
2. Define a recursive function `rec` that takes:
   - the remaining number `n`
   - the reversed number built so far `rev`
3. Base case:
   - If `n` is `0`, return `rev`.
4. Recursive step:
   - Extract the last digit using modulo (`n % 10`)
   - Append it to `rev` (`rev * 10 + digit`)
   - Recurse on the remaining number (`n // 10`)
5. After recursion finishes:
   - Restore the original sign.
6. Check for 32-bit signed integer overflow:
   - If overflow occurs, return `0`.
7. Otherwise, return the reversed number.

::tabs-start

```python
class Solution:
    def reverse(self, x: int) -> int:
        def rec(n: int, rev: int) -> int:
            if n == 0:
                return rev

            rev = rev * 10 + n % 10
            return rec(n // 10, rev)

        sign = -1 if x < 0 else 1
        x = abs(x)
        reversed_num = rec(x, 0)
        reversed_num *= sign
        if reversed_num < -(1 << 31) or reversed_num > (1 << 31) - 1:
            return 0

        return reversed_num
```

```java
public class Solution {
    public int reverse(int x) {
        long res = rec(Math.abs(x), 0) * (x < 0 ? -1 : 1);
        if (res < Integer.MIN_VALUE || res > Integer.MAX_VALUE) {
            return 0;
        }
        return (int) res;
    }

    private long rec(int n, long rev) {
        if (n == 0) {
            return rev;
        }
        rev = rev * 10 + n % 10;
        return rec(n / 10, rev);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} x
   * @return {number}
   */
  reverse(x: number): number {
    let res = this.rec(Math.abs(x), 0) * (x < 0 ? -1 : 1);
    if (res < -(2 ** 31) || res > 2 ** 31 - 1) {
      return 0;
    }
    return res;
  }

  /**
   * @param {number} n
   * @param {number} rev
   * @return {number}
   */
  rec(n: number, rev: number): number {
    if (n === 0) {
      return rev;
    }
    rev = rev * 10 + (n % 10);
    return this.rec(Math.floor(n / 10), rev);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$
- Space complexity: $O(1)$

## 3. Iteration

### Intuition

We want to reverse the digits of an integer **without using strings**, while also ensuring the result fits within the **32-bit signed integer range**.

The key idea is to build the reversed number **digit by digit**:

- Repeatedly take the **last digit** of the number
- Append it to the end of a running `res`
- Remove the last digit from the original number

However, before appending a new digit, we must **check for overflow**.
If multiplying `res` by `10` (and adding the new digit) would exceed the 32-bit signed integer limits, we immediately return `0`.

This approach closely matches how integer reversal works at a low level and is both **efficient and safe**.

### Algorithm

1. Define constants:
   - `MIN = -2^31`
   - `MAX = 2^31 - 1`
2. Initialize `res = 0` to store the reversed number.
3. While `x` is not `0`:
   - Extract the last digit `digit` of `x`.
   - Remove the last digit from `x`.
   - Before updating `res`, check:
     - If `res * 10 + digit` would overflow the 32-bit signed integer range:
       - Return `0`.
   - Update `res = res * 10 + digit`.
4. After the loop finishes, return `res`.

::tabs-start

```python
class Solution:
    def reverse(self, x: int) -> int:
        MIN = -2147483648  # -2^31,
        MAX = 2147483647  #  2^31 - 1

        res = 0
        while x:
            digit = int(math.fmod(x, 10))
            x = int(x / 10)

            if res > MAX // 10 or (res == MAX // 10 and digit > MAX % 10):
                return 0
            if res < int(MIN / 10) or (res == int(MIN / 10) and digit < int(math.fmod(MIN, 10))):
                return 0
            res = (res * 10) + digit

        return res
```

```java
public class Solution {
    public int reverse(int x) {
        final int MIN = -2147483648; // -2^31
        final int MAX = 2147483647;  // 2^31 - 1

        int res = 0;
        while (x != 0) {
            int digit = x % 10;
            x /= 10;

            if (res > MAX / 10 || (res == MAX / 10 && digit > MAX % 10))
                return 0;
            if (res < MIN / 10 || (res == MIN / 10 && digit < MIN % 10))
                return 0;
            res = (res * 10) + digit;
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} x
   * @return {number}
   */
  reverse(x: number): number {
    const MIN = -2147483648; // -2^31
    const MAX = 2147483647; // 2^31 - 1

    let res = 0;
    while (x !== 0) {
      const digit = x % 10;
      x = Math.trunc(x / 10);

      if (res > MAX / 10 || (res === MAX / 10 && digit > MAX % 10)) return 0;
      if (res < MIN / 10 || (res === MIN / 10 && digit < MIN % 10)) return 0;
      res = res * 10 + digit;
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$
- Space complexity: $O(1)$

## Common Pitfalls

### Checking for Overflow After It Happens

A critical mistake is multiplying `res` by 10 and adding the digit before checking if the result overflows. By that point, overflow has already occurred and the value is corrupted. The overflow check must happen before the multiplication to determine if the next operation would exceed the 32-bit signed integer bounds.

### Incorrect Handling of Negative Numbers with Modulo

Different programming languages handle the modulo operation differently for negative numbers. In Python, `-123 % 10` returns `7`, not `-3`. Using the wrong modulo behavior leads to incorrect digit extraction for negative inputs. Use language-specific functions like `math.fmod()` in Python or ensure consistent handling across languages.

### Forgetting the Asymmetric Range of 32-bit Signed Integers

The 32-bit signed integer range is asymmetric: `-2^31` to `2^31 - 1`. This means the minimum value has a larger absolute value than the maximum. When checking for overflow, both boundaries must be validated separately. Simply checking against one limit and assuming symmetry causes edge cases like reversing `1534236469` to fail silently.
