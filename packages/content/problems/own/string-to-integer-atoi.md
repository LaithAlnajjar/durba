---
number: 8
title: String to Integer (atoi)
difficulty: Medium
pattern: Math & Geometry
summary: 'Read a whole number from the start of a text. Skip spaces, accept one plus or minus sign, then take digits until something else comes. If there are no digits the answer is 0. Cut the result to the range of a 32-bit integer.'
example: { input: 's = "   -042 apples"', output: '-42', why: 'Spaces, a sign, digits, and then reading stops.' }
complexity: 'Aim for `O(n)` time and constant extra memory.'
hints:
  - 'Split the work into stages that happen in a fixed order: spaces, sign, digits. Each stage moves the same position forward.'
  - 'A number grows by one digit with `value * 10 + digit`.'
  - 'Cut the value as soon as it passes the limit. A language with small integers must check before it multiplies.'
---
## 1. One position, three stages

### Intuition

This is less a puzzle than a test of care. The rules mix together if you handle them in one loop with many flags. They become easy when one position `i` walks through the text and each stage does its part and hands over.

Every stage may find nothing. There may be no spaces, no sign and even no digits. Then the value simply stays 0, which is the answer the task asks for.

Python has no limit on the size of integers, so the limit could be applied at the end. Stopping early is still better: a text with a million digits would otherwise build a huge number for nothing.

### Algorithm

1. Move `i` over the spaces.
2. If there is a sign, remember it and move on by one.
3. While there are digits, add each one to `value`. Stop once `value` is past the limit.
4. Apply the sign, then cut the result to the range from $-2^{31}$ to $2^{31} - 1$.

::tabs-start

```python
class Solution:
    def myAtoi(self, s: str) -> int:
        i = 0
        while i < len(s) and s[i] == " ":
            i += 1

        sign = 1
        if i < len(s) and s[i] in "+-":
            sign = -1 if s[i] == "-" else 1
            i += 1

        value = 0
        while i < len(s) and "0" <= s[i] <= "9" and value < 2**31:
            value = value * 10 + int(s[i])
            i += 1

        return max(-(2**31), min(2**31 - 1, sign * value))
```

```python check
atoi = Solution().myAtoi
assert atoi("   -042 apples") == -42
assert atoi("42") == 42
assert atoi("+-12") == 0
assert atoi("words 987") == 0
assert atoi("") == 0
assert atoi("   ") == 0
assert atoi("-") == 0
assert atoi("2147483648") == 2147483647
assert atoi("-91283472332") == -2147483648
assert atoi("-2147483647") == -2147483647
assert atoi("9" * 50) == 2147483647
assert atoi("0  12") == 0
```

```typescript
function myAtoi(s: string): number {
  let i = 0;
  while (s[i] === ' ') i++;

  let sign = 1;
  if (s[i] === '+' || s[i] === '-') {
    sign = s[i] === '-' ? -1 : 1;
    i++;
  }

  let value = 0;
  while (s[i] >= '0' && s[i] <= '9' && value < 2 ** 31) {
    value = value * 10 + Number(s[i]);
    i++;
  }

  // Adding 0 turns -0 into 0.
  return Math.max(-(2 ** 31), Math.min(2 ** 31 - 1, sign * value)) + 0;
}
```

```typescript check
assert.equal(myAtoi('   -042 apples'), -42);
assert.equal(myAtoi('+-12'), 0);
assert.equal(myAtoi('words 987'), 0);
assert.equal(myAtoi(''), 0);
assert.equal(myAtoi('-'), 0);
assert.equal(myAtoi('2147483648'), 2147483647);
assert.equal(myAtoi('-91283472332'), -2147483648);
assert.equal(myAtoi('9'.repeat(50)), 2147483647);
```

::tabs-end

### Complexity

- Time: $O(n)$. The position only moves forward.
- Space: $O(1)$.

## Common Pitfalls

### Accepting more than one sign

Reading signs in a loop turns `"+-12"` into -12. Only one sign is allowed, and after it only digits count.

### Using a ready-made digit test

In Python, `"²".isdigit()` is true, and `int("²")` then fails. Compare with `"0"` and `"9"` when only those ten characters count.

### Letting the value overflow

In Java or C++, `value * 10 + digit` can pass the limit and wrap around to a wrong number. Compare with the limit divided by 10 before you multiply.
