---
number: 670
title: Maximum Swap
difficulty: Medium
pattern: Greedy
summary: 'You may swap two digits of a number, at most once. Return the largest number you can get.'
example: { input: 'num = 2736', output: '7236' }
complexity: 'Aim for `O(d)` time for a number with `d` digits.'
hints:
  - 'Which position would you most like to make larger?'
  - 'The first digit that has a larger one somewhere after it. Which of the later digits do you take?'
  - 'If the largest later digit appears twice, does it matter which one you swap?'
---
## 1. Try Every Pair

### Intuition

A number has at most 9 digits or so, which makes 36 pairs. Try them all and keep the largest. With so few digits, that's a perfectly good answer. Say it first, and then offer the faster one.

### Algorithm

1. Swap each pair of digits, and compare the result with the best so far.
2. Swap them back.

::tabs-start

```python
class Solution:
    def maximumSwap(self, num: int) -> int:
        digits = list(str(num))
        best = num
        for i in range(len(digits)):
            for j in range(i + 1, len(digits)):
                digits[i], digits[j] = digits[j], digits[i]
                best = max(best, int("".join(digits)))
                digits[i], digits[j] = digits[j], digits[i]
        return best
```

```python check
s = Solution()
assert [s.maximumSwap(n) for n in (2736, 9973, 0, 1993, 98368)] == [7236, 9973, 0, 9913, 98863]
```

```typescript
function maximumSwap(num: number): number {
    const digits = [...String(num)];
    let best = num;
    for (let i = 0; i < digits.length; i++) {
        for (let j = i + 1; j < digits.length; j++) {
            [digits[i], digits[j]] = [digits[j], digits[i]];
            best = Math.max(best, Number(digits.join('')));
            [digits[i], digits[j]] = [digits[j], digits[i]];
        }
    }
    return best;
}
```

```typescript check
assert.deepEqual([2736, 9973, 0, 1993, 98368].map(maximumSwap), [7236, 9973, 0, 9913, 98863]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(d^3)$ for $d$ digits, since each of the $d^2$ pairs builds a number
- Space complexity: $O(d)$

## 2. One Walk From the Right

### Intuition

The further left a digit stands, the more it's worth. So you want to improve the **first** position that can be improved, which is the first digit with a larger one somewhere after it.

What do you put there? The **largest** digit after it. And if that one appears several times, take the **last**. The small digit goes to the place where the large one was, and there it should do as little harm as possible, so as far to the right as it can.

In 1993: swapping with the first 9 gives 9193, with the last one 9913.

You can find both in one walk from right to left. Remember the position of the largest digit seen so far. If the current digit is **smaller**, this pair is a candidate. Later candidates lie further left, so they're better, and simply replace the earlier ones. If the current digit is **larger**, it becomes the new largest. If it's equal, keep the old one, because it lies further right.

### Algorithm

1. Start with the last digit as the largest.
2. Go from right to left. Larger than the largest: remember its position. Smaller: remember the pair.
3. Swap the last pair that was remembered, if there is one.

::tabs-start

```python
class Solution:
    def maximumSwap(self, num: int) -> int:
        digits = list(str(num))
        largest = len(digits) - 1
        a = b = 0
        for i in range(len(digits) - 1, -1, -1):
            if digits[i] > digits[largest]:
                largest = i
            elif digits[i] < digits[largest]:
                a, b = i, largest
        digits[a], digits[b] = digits[b], digits[a]
        return int("".join(digits))
```

```python check
s = Solution()
assert [s.maximumSwap(n) for n in (2736, 9973, 0, 1993, 98368)] == [7236, 9973, 0, 9913, 98863]
def slow(num):
    d = str(num)
    return max([num] + [int(d[:i] + d[j] + d[i+1:j] + d[i] + d[j+1:]) for i in range(len(d)) for j in range(i + 1, len(d))])
assert all(s.maximumSwap(n) == slow(n) for n in range(3000))
```

```typescript
function maximumSwap(num: number): number {
    const digits = [...String(num)];
    let largest = digits.length - 1;
    let a = 0, b = 0;
    for (let i = digits.length - 1; i >= 0; i--) {
        if (digits[i] > digits[largest]) largest = i;
        else if (digits[i] < digits[largest]) [a, b] = [i, largest];
    }
    [digits[a], digits[b]] = [digits[b], digits[a]];
    return Number(digits.join(''));
}
```

```typescript check
assert.deepEqual([2736, 9973, 0, 1993, 98368].map(maximumSwap), [7236, 9973, 0, 9913, 98863]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(d)$
- Space complexity: $O(d)$ for the digits

## Common Pitfalls

### Swapping with the first of several equal digits

1993 is the example to remember: 9913 is larger than 9193.

### Always putting the largest digit in front

In 9973, the front is fine already. The swap has to happen at the first position that can be **improved**, which may be anywhere.

### No swap at all

If the digits never go up, nothing is remembered. With `a = b = 0`, the first digit is swapped with itself, and nothing changes.
