---
number: 227
title: Basic Calculator II
difficulty: Medium
pattern: Stack
summary: 'Work out a text like `3 + 2 * 2`. It holds whole numbers, spaces and the signs `+`, `-`, `*` and `/`, but no brackets. Division drops everything after the decimal point.'
example: { input: 's = "14 - 3 * 2 / 4"', output: '13', why: '3 · 2 is 6, 6 / 4 is 1, and 14 - 1 is 13.' }
complexity: 'Aim for one pass in `O(n)`. First with a stack, then with constant memory.'
hints:
  - 'When you have read `14 - 3`, can you subtract already? What might come next?'
  - 'Times and divided by can be done straight away. Plus and minus have to wait, so put the numbers on a stack and add them at the end.'
  - 'Act on a number only when it is complete, and use the sign that stood **before** it.'
---
## 1. Let sums wait on a stack

### Intuition

After reading `14 - 3` you can't subtract yet, because a `*` might follow. Products, on the other hand, can be worked out as soon as both numbers are there.

So treat the text as a long sum of parts. Every part is put on a stack, with a minus in front if it is subtracted. When a `*` or `/` comes, it belongs to the part on top: take it off, work it out, put it back. At the end everything on the stack only has to be added.

The order of events needs care. When you meet a sign, the number **before** it is complete. What to do with that number depends on the sign before **it**. So the code remembers the last sign, and the first number gets a plus.

### Algorithm

1. Read digits into `number`.
2. At a sign, or at the end, use the remembered sign: push `number`, push `-number`, or combine it with the top.
3. Remember the new sign and start a new number.
4. Return the sum of the stack.

::tabs-start

```python
class Solution:
    def calculate(self, s: str) -> int:
        parts = []
        number, sign = 0, "+"
        for char in s + "+":
            if char.isdigit():
                number = number * 10 + int(char)
            elif char != " ":
                if sign == "+":
                    parts.append(number)
                elif sign == "-":
                    parts.append(-number)
                elif sign == "*":
                    parts.append(parts.pop() * number)
                else:
                    parts.append(int(parts.pop() / number))
                number, sign = 0, char
        return sum(parts)
```

```python check
calculate = Solution().calculate
assert calculate("14 - 3 * 2 / 4") == 13
assert calculate("3+2*2") == 7
assert calculate(" 3/2 ") == 1
assert calculate("0 - 7 / 2") == -3
assert calculate("42") == 42
assert calculate("2*3*4-5-6+100/10/5") == 15
```

```typescript
function calculate(s: string): number {
  const parts: number[] = [];
  let number = 0;
  let sign = '+';
  for (const char of `${s}+`) {
    if (char >= '0' && char <= '9') {
      number = number * 10 + Number(char);
    } else if (char !== ' ') {
      if (sign === '+') parts.push(number);
      else if (sign === '-') parts.push(-number);
      else if (sign === '*') parts.push(parts.pop()! * number);
      else parts.push(Math.trunc(parts.pop()! / number));
      number = 0;
      sign = char;
    }
  }
  return parts.reduce((a, b) => a + b, 0);
}
```

```typescript check
assert.equal(calculate('14 - 3 * 2 / 4'), 13);
assert.equal(calculate('3+2*2'), 7);
assert.equal(calculate('0 - 7 / 2'), -3);
assert.equal(calculate('42'), 42);
assert.equal(calculate('2*3*4-5-6+100/10/5'), 15);
```

::tabs-end

### Complexity

- Time: $O(n)$.
- Space: $O(n)$. A long sum puts every number on the stack.

## 2. Only the last part has to wait

### Intuition

Look at what the stack is used for: only its top is ever changed. All the parts below it are just waiting to be added. So add them early. Keep a `total` of the finished parts and one `last` part that may still change.

### Algorithm

1. At `+` or `-`, move `last` into `total` and start a new `last`.
2. At `*` or `/`, change `last`.
3. Return `total + last`.

::tabs-start

```python
class Solution:
    def calculate(self, s: str) -> int:
        total = last = number = 0
        sign = "+"
        for char in s + "+":
            if char.isdigit():
                number = number * 10 + int(char)
            elif char != " ":
                if sign == "*":
                    last *= number
                elif sign == "/":
                    last = int(last / number)
                else:
                    total += last
                    last = number if sign == "+" else -number
                number, sign = 0, char
        return total + last
```

```python check
calculate = Solution().calculate
assert calculate("14 - 3 * 2 / 4") == 13
assert calculate("3+2*2") == 7
assert calculate("0 - 7 / 2") == -3
assert calculate("42") == 42
assert calculate("2*3*4-5-6+100/10/5") == 15
```

```typescript
function calculate(s: string): number {
  let total = 0;
  let last = 0;
  let number = 0;
  let sign = '+';
  for (const char of `${s}+`) {
    if (char >= '0' && char <= '9') {
      number = number * 10 + Number(char);
    } else if (char !== ' ') {
      if (sign === '*') {
        last *= number;
      } else if (sign === '/') {
        last = Math.trunc(last / number);
      } else {
        total += last;
        last = sign === '+' ? number : -number;
      }
      number = 0;
      sign = char;
    }
  }
  return total + last;
}
```

```typescript check
assert.equal(calculate('14 - 3 * 2 / 4'), 13);
assert.equal(calculate('0 - 7 / 2'), -3);
assert.equal(calculate('2*3*4-5-6+100/10/5'), 15);
```

::tabs-end

### Complexity

- Time: $O(n)$.
- Space: $O(1)$.

## Common Pitfalls

### Forgetting the last number

Numbers are only used when the next sign comes. After the last number there is none. Adding a `+` to the end of the text solves it without extra code.

### Rounding negative numbers down

In Python, `-7 // 2` is -4, but the task wants -3. Use `int(a / b)`. The numbers here are small enough for that. With very large ones, divide without the sign and put it back afterwards.
