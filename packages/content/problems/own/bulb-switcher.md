---
number: 319
title: Bulb Switcher
difficulty: Medium
pattern: Math & Geometry
summary: 'There are `n` bulbs in a row, all off. In round 1 you switch every bulb, in round 2 every second one, in round 3 every third one, and so on up to round `n`. How many bulbs are on at the end?'
example: { input: 'n = 5', output: '2', why: 'Bulbs 1 and 4 are on.' }
complexity: 'Aim for `O(1)` time. Playing the rounds is fine for finding the rule.'
hints:
  - 'Take one bulb, such as number 12. In which rounds is it switched?'
  - 'Bulb `b` is switched once for each number that divides it. When is it on at the end?'
  - 'Divisors come in pairs: 2 × 6, 3 × 4. Which numbers have one divisor without a partner?'
---
## 1. Play the Rounds

### Intuition

Do what the task says. It's slow, but the answers for small `n` show the rule: the bulbs that stay on are 1, 4, 9, 16, …

### Algorithm

1. Start with all bulbs off.
2. In round `r`, switch bulbs `r`, `2r`, `3r`, …
3. Count the bulbs that are on.

::tabs-start

```python
class Solution:
    def bulbSwitch(self, n: int) -> int:
        on = [False] * (n + 1)
        for r in range(1, n + 1):
            for bulb in range(r, n + 1, r):
                on[bulb] = not on[bulb]
        return sum(on)
```

```python check
assert [Solution().bulbSwitch(n) for n in (0, 1, 3, 4, 5, 9, 99)] == [0, 1, 1, 2, 2, 3, 9]
```

```typescript
function bulbSwitch(n: number): number {
    const on = new Array<boolean>(n + 1).fill(false);
    for (let r = 1; r <= n; r++) {
        for (let bulb = r; bulb <= n; bulb += r) on[bulb] = !on[bulb];
    }
    return on.filter(Boolean).length;
}
```

```typescript check
assert.deepEqual([0, 1, 3, 4, 5, 9, 99].map(bulbSwitch), [0, 1, 1, 2, 2, 3, 9]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$. Round $r$ touches $n / r$ bulbs, and these add up to about $n \log n$.
- Space complexity: $O(n)$

## 2. Count the Squares

### Intuition

Look at one bulb instead of one round. Bulb 12 is switched in rounds 1, 2, 3, 4, 6 and 12, the numbers that divide it. Six switches, so it ends up off.

Divisors come in pairs that multiply to the bulb's number: 1 × 12, 2 × 6, 3 × 4. Pairs mean an even number of switches. The only way to get an odd number is a divisor that is its own partner, such as 3 × 3 = 9. So exactly the **square numbers** stay on.

How many squares are there up to `n`? One for each of 1, 2, 3, … whose square is at most `n`. That's the square root of `n`, rounded down.

### Algorithm

1. Return the square root of `n`, rounded down.

::tabs-start

```python
from math import isqrt

class Solution:
    def bulbSwitch(self, n: int) -> int:
        return isqrt(n)
```

```python check
assert [Solution().bulbSwitch(n) for n in (0, 1, 3, 4, 5, 9, 99)] == [0, 1, 1, 2, 2, 3, 9]
```

```typescript
function bulbSwitch(n: number): number {
    return Math.floor(Math.sqrt(n));
}
```

```typescript check
assert.deepEqual([0, 1, 3, 4, 5, 9, 99].map(bulbSwitch), [0, 1, 1, 2, 2, 3, 9]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$
- Space complexity: $O(1)$

## Common Pitfalls

### Giving the answer without the reason

"It's the square root" sounds like something you memorised. The interviewer wants the two steps: a bulb is switched once per divisor, and only squares have an odd number of divisors.

### Getting stuck without playing first

If you don't see the rule, write down the answers for `n` from 1 to 10 by hand. The jumps at 1, 4 and 9 give it away, and then you only need to explain them.
