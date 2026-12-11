---
number: 224
title: Basic Calculator
difficulty: Hard
pattern: Stack
summary: 'Work out a text with whole numbers, `+`, `-`, spaces and round brackets. A minus may also stand directly before a bracket or at the start.'
example: { input: 's = "8 - (3 - (1 + 1)) + -2"', output: '5', why: '1 + 1 is 2, 3 - 2 is 1, 8 - 1 is 7, and 7 - 2 is 5.' }
complexity: 'Aim for `O(n)` time.'
hints:
  - 'Without brackets this is a running total and a current sign.'
  - 'What do you need to remember when a bracket opens, so that you can go on after it closes?'
  - 'Put the total so far and the sign before the bracket on a stack, and start again from 0 inside.'
---
## 1. Set the outer sum aside

### Intuition

Without brackets, one pass is enough: keep a `total` and the `sign` for the next number.

A bracket is a whole calculation that stands in the place of one number. When it opens, you can't finish the outer sum yet. So put it aside: push the outer `total` and the `sign` that stood before the bracket. Then start inside with a clean 0.

When the bracket closes, the inner total plays the part of a number. Take the sign and the outer total from the stack and continue as if you had just read that number. Brackets inside brackets only make the stack taller.

### Algorithm

1. Read digits into `number`.
2. At `+` or `-`, add `sign * number` to the total and remember the new sign.
3. At `(`, push the total and the sign, and start again.
4. At `)`, finish the inner total. Then multiply it by the stored sign and add the stored total.

::tabs-start

```python
class Solution:
    def calculate(self, s: str) -> int:
        outer = []
        total, sign, number = 0, 1, 0
        for char in s:
            if char.isdigit():
                number = number * 10 + int(char)
            elif char in "+-":
                total += sign * number
                number = 0
                sign = 1 if char == "+" else -1
            elif char == "(":
                outer.append((total, sign))
                total, sign = 0, 1
            elif char == ")":
                total += sign * number
                number = 0
                before, sign_before = outer.pop()
                total = before + sign_before * total
        return total + sign * number
```

```python check
import random

calculate = Solution().calculate
assert calculate("8 - (3 - (1 + 1)) + -2") == 5
assert calculate("-(2+3)") == -5
assert calculate("(1+(4+5+2)-3)+(6+8)") == 23
assert calculate("7") == 7

def text(depth):
    if depth == 0 or random.random() < 0.3:
        return str(random.randint(0, 20))
    inner = text(depth - 1) + random.choice([" + ", " - ", "-"]) + text(depth - 1)
    return random.choice(["({})", "0-({})", "{}"]).format(inner)

random.seed(1)
for _ in range(300):
    sample = text(4)
    assert calculate(sample) == eval(sample), sample
```

```typescript
function calculate(s: string): number {
  const outer: { total: number; sign: number }[] = [];
  let total = 0;
  let sign = 1;
  let number = 0;
  for (const char of s) {
    if (char >= '0' && char <= '9') {
      number = number * 10 + Number(char);
    } else if (char === '+' || char === '-') {
      total += sign * number;
      number = 0;
      sign = char === '+' ? 1 : -1;
    } else if (char === '(') {
      outer.push({ total, sign });
      total = 0;
      sign = 1;
    } else if (char === ')') {
      total += sign * number;
      number = 0;
      const before = outer.pop()!;
      total = before.total + before.sign * total;
    }
  }
  return total + sign * number;
}
```

```typescript check
assert.equal(calculate('8 - (3 - (1 + 1)) + -2'), 5);
assert.equal(calculate('-(2+3)'), -5);
assert.equal(calculate('(1+(4+5+2)-3)+(6+8)'), 23);
assert.equal(calculate('2147483647'), 2147483647);
```

::tabs-end

### Complexity

- Time: $O(n)$.
- Space: $O(n)$ for deeply nested brackets.

## Common Pitfalls

### Using a number twice

When a bracket closes, the inner number has been added. Set `number` back to 0, or it is added again at the next sign.

### Keeping the inner sign

After `(`, the sign has to go back to plus. Otherwise `-(2 + 3)` starts with `-2` inside the bracket, and the stored minus is applied on top of that.
