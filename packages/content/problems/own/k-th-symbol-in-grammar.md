---
number: 779
title: K-th Symbol in Grammar
difficulty: Medium
pattern: Recursion
summary: 'The first row is `0`. Each next row replaces every `0` by `01` and every `1` by `10`. Given `n` and `k`, return the `k`-th symbol of row `n`, both counted from 1.'
example: { input: 'n = 4, k = 6', output: '0', why: 'The rows are 0, 01, 0110, 01101001.' }
complexity: 'Aim for `O(n)` time. Row 30 has over 500 million symbols, so don’t build it.'
hints:
  - 'Write down the first four rows. Which symbol in the row above produced the one you want?'
  - 'Symbol `k` comes from symbol `(k + 1) // 2` in the row above. Is it the first or the second of its pair?'
  - 'The first of a pair equals the symbol it came from. The second is the opposite.'
---
## 1. Ask the Row Above

### Intuition

Building the rows is out of the question, because each is twice as long as the one before. But you only want one symbol, and it came from exactly one symbol above.

Symbols 1 and 2 come from symbol 1, symbols 3 and 4 from symbol 2, and so on. So symbol `k` comes from symbol `(k + 1) // 2`. In both rules, `0` to `01` and `1` to `10`, the first symbol of the pair is the same as the one above, and the second is the opposite. The first of a pair has an odd `k`.

That's a smaller question of the same kind, up to row 1, which is just `0`.

### Algorithm

1. In row 1, the answer is 0.
2. Otherwise, find the symbol above.
3. If `k` is odd, return it. If `k` is even, return the opposite.

::tabs-start

```python
class Solution:
    def kthGrammar(self, n: int, k: int) -> int:
        if n == 1:
            return 0
        above = self.kthGrammar(n - 1, (k + 1) // 2)
        return above if k % 2 == 1 else 1 - above
```

```python check
rows = [[0]]
for _ in range(6):
    rows.append([s for above in rows[-1] for s in (above, 1 - above)])
for n, row in enumerate(rows, 1):
    assert [Solution().kthGrammar(n, k) for k in range(1, len(row) + 1)] == row
```

```typescript
function kthGrammar(n: number, k: number): number {
    if (n === 1) return 0;
    const above = kthGrammar(n - 1, Math.ceil(k / 2));
    return k % 2 === 1 ? above : 1 - above;
}
```

```typescript check
assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map((k) => kthGrammar(4, k)), [0, 1, 1, 0, 1, 0, 0, 1]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for the call stack

## 2. Count the Flips

### Intuition

On the way up, the symbol flips once for every even position. Counted from 0, so with `k - 1`, "second of a pair" means that the last binary digit is 1, and going up means dropping that digit. So the number of flips is the number of 1s in the binary form of `k - 1`. The first row is 0, so an even number of flips gives 0 and an odd number gives 1.

The row number isn't needed at all, because each row begins with the row before it.

### Algorithm

1. Count the 1s in the binary form of `k - 1`.
2. Return 1 if the count is odd, and 0 if it's even.

::tabs-start

```python
class Solution:
    def kthGrammar(self, n: int, k: int) -> int:
        return (k - 1).bit_count() % 2
```

```python check
assert [Solution().kthGrammar(4, k) for k in range(1, 9)] == [0, 1, 1, 0, 1, 0, 0, 1]
```

```typescript
function kthGrammar(n: number, k: number): number {
    let flips = 0;
    for (let rest = k - 1; rest > 0; rest = Math.floor(rest / 2)) {
        flips += rest % 2;
    }
    return flips % 2;
}
```

```typescript check
assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map((k) => kthGrammar(4, k)), [0, 1, 1, 0, 1, 0, 0, 1]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\log k)$
- Space complexity: $O(1)$

## Common Pitfalls

### Building the rows

Row 30 has $2^{29}$ symbols. It runs out of memory long before the last test.

### Mixing up counting from 0 and from 1

With `k` counted from 1, the parent is `(k + 1) // 2` and the first of a pair is odd. Counted from 0, the parent is `k // 2` and the first of a pair is even. Choose one and stay with it.
