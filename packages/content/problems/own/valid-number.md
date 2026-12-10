---
number: 65
title: Valid Number
difficulty: Hard
pattern: Arrays & Hashing
summary: 'Decide whether a text is a number. Allowed are an optional sign, digits with at most one dot, and after that an optional `e` or `E` with a whole number behind it. The part before the `e` needs at least one digit, and so does the part after it.'
example: { input: 's = "-.9e+3"', output: 'true', why: 'A sign, a dot with a digit, and a whole number with a sign after the e.' }
complexity: 'Aim for one pass, `O(n)` time, and a few flags.'
hints:
  - 'Before any code, write down which characters can appear and what each one needs to have before it.'
  - 'You only need to remember three facts: a digit was seen, a dot was seen, an `e` was seen.'
  - 'After an `e` a new number starts, so "a digit was seen" has to go back to false.'
---
## 1. Remember what you have seen

### Intuition

The list of valid and invalid examples looks endless, but the rules are few. Go character by character and ask: is this one allowed here, given what came before?

- A **digit** is always fine.
- A **sign** may only stand at the very start or directly after the `e`.
- A **dot** may come once, and never after the `e`, because the second part must be a whole number.
- An **`e`** may come once, and only after at least one digit.
- **Anything else** makes the text invalid.

That covers what is allowed. What is *needed* is a digit in each part. One flag does both jobs: set it at every digit and clear it at the `e`. At the end it tells you whether the last part had a digit. The first part was checked when you met the `e`.

### Algorithm

1. Start with `digit`, `dot` and `exponent` all false.
2. Check each character by the rules above. Stop with false when one is broken.
3. At an `e`, set `exponent` and clear `digit`.
4. Return `digit`.

::tabs-start

```python
class Solution:
    def isNumber(self, s: str) -> bool:
        digit = dot = exponent = False

        for i, char in enumerate(s):
            if "0" <= char <= "9":
                digit = True
            elif char in "+-":
                if i > 0 and s[i - 1] not in "eE":
                    return False
            elif char == ".":
                if dot or exponent:
                    return False
                dot = True
            elif char in "eE":
                if exponent or not digit:
                    return False
                exponent = True
                digit = False
            else:
                return False

        return digit
```

```python check
import re
from itertools import product

rule = re.compile(r"[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?")
for length in range(1, 7):
    for chars in product("1.e-", repeat=length):
        text = "".join(chars)
        assert Solution().isNumber(text) == bool(rule.fullmatch(text)), text
assert Solution().isNumber("-.9e+3")
assert not Solution().isNumber("1a")
assert not Solution().isNumber("Infinity")
```

```typescript
function isNumber(s: string): boolean {
  let digit = false;
  let dot = false;
  let exponent = false;

  for (let i = 0; i < s.length; i++) {
    const char = s[i];
    if (char >= '0' && char <= '9') {
      digit = true;
    } else if (char === '+' || char === '-') {
      if (i > 0 && s[i - 1] !== 'e' && s[i - 1] !== 'E') return false;
    } else if (char === '.') {
      if (dot || exponent) return false;
      dot = true;
    } else if (char === 'e' || char === 'E') {
      if (exponent || !digit) return false;
      exponent = true;
      digit = false;
    } else {
      return false;
    }
  }
  return digit;
}
```

```typescript check
for (const good of ['0', '2.', '.9', '-.9e+3', '53.5e93', '+3.14', '3e+7']) {
  assert.equal(isNumber(good), true, good);
}
for (const bad of ['e', '.', '1e', 'e3', '99e2.5', '--6', '-+3', '95a54e53', '+', '.e1', '4e+']) {
  assert.equal(isNumber(bad), false, bad);
}
```

::tabs-end

### Complexity

- Time: $O(n)$. One pass.
- Space: $O(1)$. Three flags and the character before. That also answers a common follow-up: the text could arrive as a stream that doesn't fit in memory.

## Common Pitfalls

### Not clearing the digit flag

Without `digit = False` at the `e`, the text `"1e"` counts as valid, because the 1 was seen earlier.

### Asking the language

`float(s)` in Python accepts `"inf"`, `"nan"`, `"1_000"` and spaces at the ends. It also isn't what the interviewer wants to see.
