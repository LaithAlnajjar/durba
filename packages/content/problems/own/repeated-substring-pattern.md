---
number: 459
title: Repeated Substring Pattern
difficulty: Easy
pattern: Strings
summary: 'Can a text be made by writing a shorter piece several times in a row?'
example: { input: 's = "abcabcabcabc"', output: 'true', why: '"abc" four times, or "abcabc" twice.' }
complexity: '`O(n · √n)` is easy to reach. Aim for `O(n)`.'
hints:
  - 'How long can the piece be? What has to be true about its length?'
  - 'If the text is made of a repeated piece, what happens when you move it by that length?'
  - 'Write the text twice in a row. Where can you find the text in it?'
---
## 1. Try Every Length

### Intuition

The length of the piece has to **divide** the length of the text. A number has only few divisors, so just try them all.

### Algorithm

1. For each length up to half of the text that divides it, repeat the beginning as often as needed.
2. Compare the result with the text.

::tabs-start

```python
class Solution:
    def repeatedSubstringPattern(self, s: str) -> bool:
        n = len(s)
        return any(
            n % size == 0 and s[:size] * (n // size) == s
            for size in range(1, n // 2 + 1)
        )
```

```python check
s = Solution()
assert s.repeatedSubstringPattern("abab") and not s.repeatedSubstringPattern("aba")
assert s.repeatedSubstringPattern("abcabcabcabc") and not s.repeatedSubstringPattern("a")
```

```typescript
function repeatedSubstringPattern(s: string): boolean {
    const n = s.length;
    for (let size = 1; size <= n / 2; size++) {
        if (n % size === 0 && s.slice(0, size).repeat(n / size) === s) return true;
    }
    return false;
}
```

```typescript check
assert.deepEqual(['abab', 'aba', 'abcabcabcabc', 'a'].map(repeatedSubstringPattern), [true, false, true, false]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \cdot d)$, where $d$ is the number of divisors. That's at most about $2\sqrt{n}$
- Space complexity: $O(n)$

## 2. Find the Text in Its Own Double

### Intuition

Write the text twice: `abab` + `abab`. It's found at the beginning and in the middle, of course. If it's made of a repeated piece, it's **also** found somewhere in between, moved by the length of the piece.

And the other way round: if it's found somewhere in between, then the text stays the same when you move it in a circle. That only happens if it repeats.

So cut off the first and the last letter of the double, which rules out the two obvious places. Then look for the text.

### Algorithm

1. Build `s + s` without its first and last letter.
2. Return whether `s` appears in it.

::tabs-start

```python
class Solution:
    def repeatedSubstringPattern(self, s: str) -> bool:
        return s in (s + s)[1:-1]
```

```python check
from itertools import product
s = Solution()
for n in range(1, 9):
    for t in map("".join, product("ab", repeat=n)):
        slow = any(n % k == 0 and t[:k] * (n // k) == t for k in range(1, n))
        assert s.repeatedSubstringPattern(t) == slow
```

```typescript
function repeatedSubstringPattern(s: string): boolean {
    return (s + s).slice(1, -1).includes(s);
}
```

```typescript check
assert.deepEqual(['abab', 'aba', 'abcabcabcabc', 'a'].map(repeatedSubstringPattern), [true, false, true, false]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: that of the built-in search, normally $O(n)$
- Space complexity: $O(n)$

## 3. The Table of KMP

### Intuition

The table says for each place how much of the beginning ends there. Look only at the last entry: the text begins and ends with the same `k` letters. So it fits onto itself when moved by `n - k`.

If this shift divides `n`, the text consists of pieces of that length.

### Algorithm

1. Fill in the table.
2. Take the last entry `k`. If it isn't 0 and `n - k` divides `n`, return true.

::tabs-start

```python
class Solution:
    def repeatedSubstringPattern(self, s: str) -> bool:
        lengths = [0] * len(s)
        matched = 0
        for i in range(1, len(s)):
            while matched and s[i] != s[matched]:
                matched = lengths[matched - 1]
            if s[i] == s[matched]:
                matched += 1
            lengths[i] = matched
        return matched > 0 and len(s) % (len(s) - matched) == 0
```

```python check
from itertools import product
s = Solution()
for n in range(1, 9):
    for t in map("".join, product("ab", repeat=n)):
        slow = any(n % k == 0 and t[:k] * (n // k) == t for k in range(1, n))
        assert s.repeatedSubstringPattern(t) == slow
```

```typescript
function repeatedSubstringPattern(s: string): boolean {
    const lengths = new Array<number>(s.length).fill(0);
    let matched = 0;
    for (let i = 1; i < s.length; i++) {
        while (matched > 0 && s[i] !== s[matched]) matched = lengths[matched - 1];
        if (s[i] === s[matched]) matched++;
        lengths[i] = matched;
    }
    return matched > 0 && s.length % (s.length - matched) === 0;
}
```

```typescript check
assert.deepEqual(['abab', 'aba', 'abcabcabcabc', 'a'].map(repeatedSubstringPattern), [true, false, true, false]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$, guaranteed
- Space complexity: $O(n)$

## Common Pitfalls

### The whole text as a piece

Written once, every text is itself. At least two repetitions are needed.

### Forgetting to check the division

`aba` begins and ends with `a`, so the last entry is 1, and the shift is 2. But 2 doesn't divide 3.
