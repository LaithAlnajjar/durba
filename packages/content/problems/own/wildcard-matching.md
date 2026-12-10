---
number: 44
title: Wildcard Matching
difficulty: Hard
pattern: 2-D DP
summary: 'In a pattern, `?` fits any single letter, and `*` fits any number of letters, even none. Does the pattern fit the whole text?'
example: { input: 's = "adceb", p = "*a*b"', output: 'true' }
complexity: 'Aim for `O(m · n)` time.'
hints:
  - 'Look at the last character of the pattern. Which cases are there?'
  - 'If it is a star: it stands for nothing, or it takes at least one letter. What is left in each case?'
  - 'What does an empty text fit?'
---
## 1. Two Positions

### Intuition

`works[i][j]` says whether the first `i` letters of the text fit the first `j` characters of the pattern. Look at the last character of the pattern:

- **A letter or `?`**: the last letter of the text has to fit it. Then take both away: `works[i - 1][j - 1]`.
- **A star**: there are two possibilities.
  - It stands for nothing. Take it away: `works[i][j - 1]`.
  - It takes the last letter of the text. The star stays, because it may take more: `works[i - 1][j]`.

With these two, every number of letters is covered, without a loop for "how many".

An empty text only fits a pattern made of stars.

### Algorithm

1. `works[0][0]` is true. `works[0][j]` is true as long as there are only stars.
2. Fill in the table row by row with the cases above.
3. The answer is the last place.

::tabs-start

```python
class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        works = [[False] * (len(p) + 1) for _ in range(len(s) + 1)]
        works[0][0] = True
        for i in range(len(s) + 1):
            for j in range(1, len(p) + 1):
                if p[j - 1] == "*":
                    works[i][j] = works[i][j - 1] or (i > 0 and works[i - 1][j])
                elif i > 0 and p[j - 1] in ("?", s[i - 1]):
                    works[i][j] = works[i - 1][j - 1]
        return works[-1][-1]
```

```python check
s = Solution()
assert s.isMatch("adceb", "*a*b") and not s.isMatch("aa", "a") and s.isMatch("aa", "*")
assert not s.isMatch("cb", "?a") and not s.isMatch("acdcb", "a*c?b")
assert s.isMatch("", "***") and not s.isMatch("", "?") and s.isMatch("", "")
```

```typescript
function isMatch(s: string, p: string): boolean {
    const works = Array.from({ length: s.length + 1 }, () => new Array<boolean>(p.length + 1).fill(false));
    works[0][0] = true;
    for (let i = 0; i <= s.length; i++) {
        for (let j = 1; j <= p.length; j++) {
            if (p[j - 1] === '*') {
                works[i][j] = works[i][j - 1] || (i > 0 && works[i - 1][j]);
            } else if (i > 0 && (p[j - 1] === '?' || p[j - 1] === s[i - 1])) {
                works[i][j] = works[i - 1][j - 1];
            }
        }
    }
    return works[s.length][p.length];
}
```

```typescript check
assert.ok(isMatch('adceb', '*a*b') && !isMatch('aa', 'a') && isMatch('aa', '*'));
assert.ok(!isMatch('cb', '?a') && !isMatch('acdcb', 'a*c?b'));
assert.ok(isMatch('', '***') && !isMatch('', '?') && isMatch('', ''));
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m \cdot n)$
- Space complexity: $O(m \cdot n)$, or $O(n)$ with one row

## 2. Go Back to the Last Star

### Intuition

Walk through both at once. As long as the characters fit, go on. At a star, remember its place, and first assume that it stands for **nothing**.

If something doesn't fit later, go back to the **last star** and let it take **one letter more**. Then try again from there.

**Why is it enough to go back to the last star?** Say you've got to a second star. Everything between the two was found at the earliest possible place. If the first star took more, that part would only move further right. The second star can take any letters itself, so there's nothing to gain.

### Algorithm

1. `i` runs through the text, `j` through the pattern.
2. If the characters fit, move both on.
3. At a star, remember `j` and `i`, and move only `j` on.
4. If nothing fits, go back to behind the last star, and let it take one letter more. Without a star, the answer is no.
5. At the end of the text, only stars may be left in the pattern.

::tabs-start

```python
class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        i = j = 0
        star, taken = -1, 0
        while i < len(s):
            if j < len(p) and p[j] == "*":
                star, taken = j, i
                j += 1
            elif j < len(p) and p[j] in ("?", s[i]):
                i += 1
                j += 1
            elif star >= 0:
                taken += 1
                i, j = taken, star + 1
            else:
                return False
        return all(c == "*" for c in p[j:])
```

```python check
s = Solution()
assert s.isMatch("adceb", "*a*b") and not s.isMatch("aa", "a") and s.isMatch("aa", "*")
assert not s.isMatch("cb", "?a") and not s.isMatch("acdcb", "a*c?b")
assert s.isMatch("", "***") and not s.isMatch("", "?") and s.isMatch("", "")
from itertools import product
import fnmatch
for t in product("ab", repeat=4):
    for q in product("ab?*", repeat=4):
        assert s.isMatch("".join(t), "".join(q)) == fnmatch.fnmatchcase("".join(t), "".join(q))
```

```typescript
function isMatch(s: string, p: string): boolean {
    let i = 0, j = 0;
    let star = -1, taken = 0;
    while (i < s.length) {
        if (p[j] === '*') {
            star = j++;
            taken = i;
        } else if (j < p.length && (p[j] === '?' || p[j] === s[i])) {
            i++;
            j++;
        } else if (star >= 0) {
            i = ++taken;
            j = star + 1;
        } else {
            return false;
        }
    }
    return [...p.slice(j)].every((c) => c === '*');
}
```

```typescript check
assert.ok(isMatch('adceb', '*a*b') && !isMatch('aa', 'a') && isMatch('aa', '*'));
assert.ok(!isMatch('cb', '?a') && !isMatch('acdcb', 'a*c?b'));
assert.ok(isMatch('', '***') && !isMatch('', '?') && isMatch('', ''));
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m \cdot n)$ at worst, and close to $O(m + n)$ for most inputs
- Space complexity: $O(1)$

## Common Pitfalls

### Confusing it with regular expressions

Here, a star stands on its own and fits **anything**. In a regular expression, `a*` means "any number of `a`". They're two different problems, with similar names. Read the task twice.

### The order of the checks

The text may contain only letters, but check for the star **first**. Otherwise a star in the pattern could be compared with a letter by mistake.

### The rest of the pattern

When the text is finished, the pattern may still have stars, and they stand for nothing. Anything else means no.
