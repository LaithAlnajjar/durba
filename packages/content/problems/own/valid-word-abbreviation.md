---
number: 408
title: Valid Word Abbreviation
difficulty: Easy
pattern: Two Pointers
premium: true
summary: 'A word can be shortened by writing a number in place of some letters next to each other. Check whether a short form fits a word. A number may not start with 0, and two numbers never stand side by side.'
example: { input: 'word = "substitution", abbr = "s10n"', output: 'true', why: 's, then 10 letters that are skipped, then n.' }
complexity: 'Aim for `O(n + m)` time and constant extra memory.'
hints:
  - 'You don’t need to build the long form of the short one. Walk both texts at the same time.'
  - 'A letter moves both positions by one. A number moves the position in the word by its value.'
  - 'At the end, both positions must be exactly at the end.'
---
## 1. Two positions at different speeds

### Intuition

Writing out the short form first doesn't work. The number says how many letters were left out, but not which ones. It also isn't needed: the word itself knows its letters.

So put one position in each text. While the short form shows letters, both must match and both move by one. When it shows a number, read the whole number and let the position in the word jump that far.

The jump may land beyond the word. That means the short form is too long, and the last check catches it: both positions have to end exactly at the end of their text.

### Algorithm

1. Put `i` in the word and `j` in the short form.
2. If `abbr[j]` is a digit: return false if it is 0. Otherwise read the whole number and add it to `i`.
3. If it is a letter: it has to be equal to `word[i]`. Move both.
4. When `j` is at the end, return whether `i` is exactly at the end of the word.

::tabs-start

```python
class Solution:
    def validWordAbbreviation(self, word: str, abbr: str) -> bool:
        i = j = 0
        while j < len(abbr):
            if abbr[j].isdigit():
                if abbr[j] == "0":
                    return False
                skip = 0
                while j < len(abbr) and abbr[j].isdigit():
                    skip = skip * 10 + int(abbr[j])
                    j += 1
                i += skip
            else:
                if i >= len(word) or word[i] != abbr[j]:
                    return False
                i += 1
                j += 1
        return i == len(word)
```

```python check
fits = Solution().validWordAbbreviation
assert fits("substitution", "s10n")
assert fits("substitution", "sub4u4")
assert fits("substitution", "12")
assert fits("substitution", "substitution")
assert not fits("substitution", "s010n")
assert not fits("substitution", "s0ubstitution")
assert not fits("apple", "a2e")
assert not fits("hi", "3")
assert not fits("hi", "2x")
assert not fits("hi", "h")
```

```typescript
function validWordAbbreviation(word: string, abbr: string): boolean {
  const isDigit = (char: string) => char >= '0' && char <= '9';
  let i = 0;
  let j = 0;
  while (j < abbr.length) {
    if (isDigit(abbr[j])) {
      if (abbr[j] === '0') return false;
      let skip = 0;
      while (j < abbr.length && isDigit(abbr[j])) {
        skip = skip * 10 + Number(abbr[j]);
        j++;
      }
      i += skip;
    } else {
      if (word[i] !== abbr[j]) return false;
      i++;
      j++;
    }
  }
  return i === word.length;
}
```

```typescript check
assert.equal(validWordAbbreviation('substitution', 's10n'), true);
assert.equal(validWordAbbreviation('substitution', 'sub4u4'), true);
assert.equal(validWordAbbreviation('substitution', 's010n'), false);
assert.equal(validWordAbbreviation('apple', 'a2e'), false);
assert.equal(validWordAbbreviation('hi', '3'), false);
assert.equal(validWordAbbreviation('hi', '2x'), false);
assert.equal(validWordAbbreviation('hi', 'h'), false);
```

::tabs-end

### Complexity

- Time: $O(n + m)$ for a word of length `n` and a short form of length `m`.
- Space: $O(1)$.

## Common Pitfalls

### Reading one digit at a time

Moving by 1 and then by 0 for `"10"` gives a jump of 1. Read the whole number before you jump.

### Forgetting the end of the word

`"h"` matches the first letter of `"hi"`, but it leaves a letter over. Comparing only until the short form ends accepts it.
