---
number: 166
title: Fraction to Recurring Decimal
difficulty: Medium
pattern: Math & Geometry
summary: 'Write a fraction as a decimal number. If digits repeat for ever, put the repeating part in brackets.'
example: { input: 'numerator = 4, denominator = 333', output: '"0.(012)"' }
complexity: 'Each step gives one digit. There are at most as many steps as the denominator is large.'
hints:
  - 'Do it as on paper. What do you do with the remainder in each step?'
  - 'When do the digits start to repeat? Look at the remainders, not at the digits.'
  - 'Remember for each remainder at which place it appeared.'
---
## 1. Long Division, and Remember the Remainders

### Intuition

Divide 1 by 6 on paper. It goes 0 times, and the remainder is 1. Add a zero: 10 by 6 is 1, remainder 4. Again: 40 by 6 is 6, remainder 4. And again 40 by 6. From here on, the same thing happens for ever: `0.1(6)`.

What comes next depends **only on the remainder**. So as soon as a remainder comes back, all the following digits come back too. The repeating part begins where this remainder was seen **for the first time**.

The remainder is always smaller than the denominator. So there are only so many different ones, and after that many steps at the latest, one is 0 or comes back.

### Algorithm

1. Work out the sign, and go on with positive numbers.
2. Write down the whole part. If there's no remainder, that's all.
3. Otherwise, add a point. Note for each remainder the place where its digit will stand. Multiply it by 10, write down the next digit, and keep the new remainder.
4. If the remainder is 0, you're done. If you know it already, put a bracket at the noted place and one at the end.

::tabs-start

```python
class Solution:
    def fractionToDecimal(self, numerator: int, denominator: int) -> str:
        sign = "-" if numerator * denominator < 0 else ""
        below = abs(denominator)
        whole, rest = divmod(abs(numerator), below)
        digits = []
        seen = {}
        while rest and rest not in seen:
            seen[rest] = len(digits)
            digit, rest = divmod(rest * 10, below)
            digits.append(str(digit))
        if rest:
            digits.insert(seen[rest], "(")
            digits.append(")")
        return sign + str(whole) + ("." + "".join(digits) if digits else "")
```

```python check
s = Solution()
assert s.fractionToDecimal(1, 2) == "0.5"
assert s.fractionToDecimal(2, 1) == "2"
assert s.fractionToDecimal(4, 333) == "0.(012)"
assert s.fractionToDecimal(1, 6) == "0.1(6)"
assert s.fractionToDecimal(-50, 8) == "-6.25"
assert s.fractionToDecimal(0, -5) == "0"
assert s.fractionToDecimal(-1, -2147483648) == "0.0000000004656612873077392578125"
```

```typescript
function fractionToDecimal(numerator: number, denominator: number): string {
    const sign = numerator !== 0 && numerator < 0 !== denominator < 0 ? '-' : '';
    const above = Math.abs(numerator), below = Math.abs(denominator);
    const whole = Math.floor(above / below);
    let rest = above % below;
    const digits: string[] = [];
    const seen = new Map<number, number>();
    while (rest !== 0 && !seen.has(rest)) {
        seen.set(rest, digits.length);
        rest *= 10;
        digits.push(String(Math.floor(rest / below)));
        rest %= below;
    }
    if (rest !== 0) {
        digits.splice(seen.get(rest)!, 0, '(');
        digits.push(')');
    }
    return sign + whole + (digits.length ? `.${digits.join('')}` : '');
}
```

```typescript check
assert.equal(fractionToDecimal(1, 2), '0.5');
assert.equal(fractionToDecimal(2, 1), '2');
assert.equal(fractionToDecimal(4, 333), '0.(012)');
assert.equal(fractionToDecimal(1, 6), '0.1(6)');
assert.equal(fractionToDecimal(-50, 8), '-6.25');
assert.equal(fractionToDecimal(0, -5), '0');
assert.equal(fractionToDecimal(-1, -2147483648), '0.0000000004656612873077392578125');
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(d)$, where $d$ is the denominator
- Space complexity: $O(d)$

## Common Pitfalls

### Looking for repeated digits

In `0.1212…5`, digits may repeat by chance and then stop. Only a repeated **remainder** proves that it goes on for ever.

### The sign

`-1 / 2` has the whole part 0, and 0 has no sign. Work out the sign separately, before dividing. And 0 divided by a negative number is simply "0".

### Overflow in other languages

In Java, the absolute value of the smallest `int` doesn't fit, and `rest * 10` can be too large as well. Use `long`.
