---
number: 214
title: Shortest Palindrome
difficulty: Hard
pattern: Strings
summary: 'You may add letters only at the front of a text. Return the shortest palindrome you can make.'
example: { input: 's = "aacecaaa"', output: '"aaacecaaa"' }
complexity: 'Aim for `O(n)` time, with up to 50,000 letters.'
hints:
  - 'Which part of the text does not need a partner?'
  - 'Find the longest palindrome that begins at the first letter. What do you add for the rest?'
  - 'Write the text and its reverse one after the other. What does the KMP table say at the last place?'
---
## 1. Try the Longest Beginning First

### Intuition

Say the text begins with a palindrome, followed by some rest. The palindrome is fine as it is. Only the rest needs a partner: turn it round, and put it in front.

The longer the palindrome at the beginning, the less you have to add. So look for the longest, starting with the whole text.

### Algorithm

1. From the full length down, check whether the beginning of this length is a palindrome.
2. At the first hit, put the rest, turned round, in front of the text.

::tabs-start

```python
class Solution:
    def shortestPalindrome(self, s: str) -> str:
        back = s[::-1]
        for size in range(len(s), -1, -1):
            if s[:size] == back[len(s) - size:]:
                return back[:len(s) - size] + s
        return s
```

```python check
s = Solution()
assert s.shortestPalindrome("aacecaaa") == "aaacecaaa"
assert s.shortestPalindrome("abcd") == "dcbabcd"
assert s.shortestPalindrome("") == "" and s.shortestPalindrome("a") == "a"
```

```typescript
function shortestPalindrome(s: string): string {
    const back = [...s].reverse().join('');
    for (let size = s.length; size > 0; size--) {
        if (s.slice(0, size) === back.slice(s.length - size)) {
            return back.slice(0, s.length - size) + s;
        }
    }
    return s;
}
```

```typescript check
assert.equal(shortestPalindrome('aacecaaa'), 'aaacecaaa');
assert.equal(shortestPalindrome('abcd'), 'dcbabcd');
assert.equal(shortestPalindrome(''), '');
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n^2)$. The comparisons are fast, so it often passes anyway
- Space complexity: $O(n)$

## 2. One Table Over the Text and Its Reverse

### Intuition

A palindrome at the beginning of `s` is the same when turned round. And turned round, it stands at the **end** of the reversed text. So you're looking for the longest beginning of `s` that's also an end of the reversed text.

That's exactly what the KMP table tells you, if you write both in a row: `s + "#" + reversed`. The last entry is the longest beginning that also stands at the end. The separator stops it from becoming longer than `s`.

### Algorithm

1. Join the text, a separator and the reversed text.
2. Fill in the KMP table. The last entry is the length of the palindrome.
3. Put the rest, turned round, in front.

::tabs-start

```python
class Solution:
    def shortestPalindrome(self, s: str) -> str:
        back = s[::-1]
        joined = s + "#" + back
        lengths = [0] * len(joined)
        matched = 0
        for i in range(1, len(joined)):
            while matched and joined[i] != joined[matched]:
                matched = lengths[matched - 1]
            if joined[i] == joined[matched]:
                matched += 1
            lengths[i] = matched
        return back[:len(s) - lengths[-1]] + s
```

```python check
from itertools import product
s = Solution()
assert s.shortestPalindrome("aacecaaa") == "aaacecaaa" and s.shortestPalindrome("") == ""
def slow(t):
    for k in range(len(t) + 1):
        c = t[::-1][:k] + t
        if c == c[::-1]:
            return c
for n in range(1, 8):
    for t in map("".join, product("ab", repeat=n)):
        assert s.shortestPalindrome(t) == slow(t)
```

```typescript
function shortestPalindrome(s: string): string {
    const back = [...s].reverse().join('');
    const joined = `${s}#${back}`;
    const lengths = new Array<number>(joined.length).fill(0);
    let matched = 0;
    for (let i = 1; i < joined.length; i++) {
        while (matched > 0 && joined[i] !== joined[matched]) matched = lengths[matched - 1];
        if (joined[i] === joined[matched]) matched++;
        lengths[i] = matched;
    }
    return back.slice(0, s.length - matched) + s;
}
```

```typescript check
assert.equal(shortestPalindrome('aacecaaa'), 'aaacecaaa');
assert.equal(shortestPalindrome('abcd'), 'dcbabcd');
assert.equal(shortestPalindrome(''), '');
assert.equal(shortestPalindrome('a'), 'a');
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### No separator

For `aa`, the joined text would be `aaaa`, and the last entry 3. That's longer than the text itself.

### Looking for the longest palindrome anywhere

It has to begin at the first letter. A longer one in the middle doesn't help, because you can't add anything at the end.

### Adding the rest without turning it round

For `abcd`, `bcd` is left over. In front, you need `dcb`.
