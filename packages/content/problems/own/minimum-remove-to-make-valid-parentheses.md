---
number: 1249
title: Minimum Remove to Make Valid Parentheses
difficulty: Medium
pattern: Stack
summary: 'A text contains letters and round brackets. Remove as few brackets as possible so that all the others match. Any answer with the fewest removals counts.'
example: { input: 's = "a)b(c(d)e"', output: '"ab(cd)e" or "abc(d)e"', why: 'The first bracket closes nothing, and one of the open ones is never closed.' }
complexity: 'Aim for `O(n)` time.'
hints:
  - 'Which brackets have to go in any case? There are two kinds.'
  - 'A closing bracket with nothing open has to go. An opening bracket that is still open at the end has to go as well.'
  - 'Put the **positions** of open brackets on a stack. At the end it holds exactly the ones that were never closed.'
---
## 1. Remember where, not what

### Intuition

Match brackets the usual way, with a stack. Two kinds of brackets end up without a partner:

- a `)` that comes when nothing is open,
- a `(` that is still on the stack at the end.

No bracket of the first kind can be saved: up to there, more brackets were closed than opened, so one of the closing ones must go. The same holds for the second kind, read from the right. And once all of them are gone, the rest matches. So this is the smallest number of removals.

To remove characters, you need to know where they are. Since there is only one kind of bracket, the stack doesn't have to store the character. It stores positions.

### Algorithm

1. Turn the text into a list of characters, so that single places can be emptied.
2. At `(`, push the position.
3. At `)`, pop if something is open. Otherwise empty this place.
4. At the end, empty every place that is still on the stack. Join the rest.

::tabs-start

```python
class Solution:
    def minRemoveToMakeValid(self, s: str) -> str:
        chars = list(s)
        open_at = []
        for i, char in enumerate(chars):
            if char == "(":
                open_at.append(i)
            elif char == ")":
                if open_at:
                    open_at.pop()
                else:
                    chars[i] = ""
        for i in open_at:
            chars[i] = ""
        return "".join(chars)
```

```python check
from itertools import combinations, product

def valid(text):
    depth = 0
    for char in text:
        depth += {"(": 1, ")": -1}.get(char, 0)
        if depth < 0:
            return False
    return depth == 0

assert Solution().minRemoveToMakeValid("a)b(c(d)e") == "abc(d)e"
for length in range(8):
    for chars in product("(a)", repeat=length):
        text = "".join(chars)
        result = Solution().minRemoveToMakeValid(text)
        assert valid(result)
        longest = next(
            size
            for size in range(length, -1, -1)
            if any(valid(part) for part in combinations(text, size))
        )
        assert len(result) == longest
```

```typescript
function minRemoveToMakeValid(s: string): string {
  const chars = [...s];
  const openAt: number[] = [];
  for (let i = 0; i < chars.length; i++) {
    if (chars[i] === '(') {
      openAt.push(i);
    } else if (chars[i] === ')') {
      if (openAt.length > 0) openAt.pop();
      else chars[i] = '';
    }
  }
  for (const i of openAt) chars[i] = '';
  return chars.join('');
}
```

```typescript check
assert.equal(minRemoveToMakeValid('a)b(c(d)e'), 'abc(d)e');
assert.equal(minRemoveToMakeValid('))(('), '');
assert.equal(minRemoveToMakeValid('(a)'), '(a)');
assert.equal(minRemoveToMakeValid('abc'), 'abc');
```

::tabs-end

### Complexity

- Time: $O(n)$. Each position is pushed and popped once at most.
- Space: $O(n)$ for the list and the stack.

## Common Pitfalls

### Cutting the string during the walk

If you really delete a character, every later position shifts by one and the stack points at the wrong places. It also costs $O(n)$ for each removal. Empty the places and join at the end.

### Without a stack

Asked for less memory? Count the open brackets in one walk from the left and drop every `)` too many. Then do the same from the right for `(`.
