---
number: 421
title: Maximum XOR of Two Numbers in an Array
difficulty: Medium
pattern: Bit Manipulation
summary: 'Choose two numbers from a list so that their XOR is as large as possible. Return that value.'
example: { input: 'nums = [3, 10, 5, 25, 2, 8]', output: '28', why: '5 ^ 25 is 28.' }
complexity: 'Aim for `O(31 · n)` time. With up to 200,000 numbers, trying all the pairs is too slow.'
hints:
  - 'Which bit of the answer matters most?'
  - 'Try to get a 1 in the highest place first. How can you tell whether two numbers do that?'
  - 'If `a ^ b = c`, then `a ^ c = b`. So for a wished result and a number `a`, you know exactly which partner you need.'
---
## 1. Build the Answer From the Top

### Intuition

A 1 in a higher place is worth more than all the places below it together. So decide the answer from the **highest place down**: try to get a 1 there. If it works, keep it. If not, it has to be a 0.

How do you check whether a 1 is possible? Cut all the numbers down to the places decided so far. Now you wish for a certain result, and have to find out whether two of these beginnings give it. Because `a ^ wish = b`, you know for each beginning which partner it needs. So put all the beginnings in a set, and look for the partners. That's [two sum](/learn/hashing) with XOR.

### Algorithm

1. Begin with the answer 0.
2. For each place from 30 down to 0: cut all the numbers down to this place, and put them in a set.
3. Wish for the answer so far with another 1 at the end. If some beginning has its partner in the set, the wish becomes the answer. Otherwise, add a 0.

::tabs-start

```python
class Solution:
    def findMaximumXOR(self, nums: List[int]) -> int:
        answer = 0
        for place in range(30, -1, -1):
            starts = {n >> place for n in nums}
            wish = (answer << 1) | 1
            if any(start ^ wish in starts for start in starts):
                answer = wish
            else:
                answer <<= 1
        return answer
```

```python check
s = Solution()
assert s.findMaximumXOR([3, 10, 5, 25, 2, 8]) == 28
assert s.findMaximumXOR([0]) == 0
assert s.findMaximumXOR([14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]) == 127
import random
for _ in range(60):
    nums = [random.randint(0, 2**31 - 1 if random.random() < .5 else 40) for _ in range(9)]
    assert s.findMaximumXOR(nums) == max(a ^ b for a in nums for b in nums)
```

```typescript
function findMaximumXOR(nums: number[]): number {
    let answer = 0;
    for (let place = 30; place >= 0; place--) {
        const starts = new Set(nums.map((n) => n >> place));
        const wish = (answer << 1) | 1;
        const possible = [...starts].some((start) => starts.has(start ^ wish));
        answer = possible ? wish : answer << 1;
    }
    return answer;
}
```

```typescript check
assert.equal(findMaximumXOR([3, 10, 5, 25, 2, 8]), 28);
assert.equal(findMaximumXOR([0]), 0);
assert.equal(findMaximumXOR([14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]), 127);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(31 \cdot n)$
- Space complexity: $O(n)$ for the set

## 2. A Trie of Bits

### Intuition

Write each number with 31 bits, and put it in a [trie](/learn/tries), as if it were a word made of 0 and 1.

For a number `n`, the best partner differs from it as early as possible. So walk down from the top, and at each place take the **opposite** branch if there is one. Each time you can do that, the result gets a 1 in this place.

This takes more code. But it's the one to know when numbers are added one by one, or when each question is about another number.

### Algorithm

1. Put all the numbers into the trie, from the highest bit to the lowest.
2. For each number, walk down. Prefer the opposite bit, and add up the places where that worked.
3. Return the largest result.

::tabs-start

```python
class Solution:
    def findMaximumXOR(self, nums: List[int]) -> int:
        root = {}
        for n in nums:
            node = root
            for place in range(30, -1, -1):
                node = node.setdefault((n >> place) & 1, {})

        best = 0
        for n in nums:
            node, result = root, 0
            for place in range(30, -1, -1):
                bit = (n >> place) & 1
                if 1 - bit in node:
                    result |= 1 << place
                    node = node[1 - bit]
                else:
                    node = node[bit]
            best = max(best, result)
        return best
```

```python check
s = Solution()
assert s.findMaximumXOR([3, 10, 5, 25, 2, 8]) == 28
assert s.findMaximumXOR([0]) == 0
assert s.findMaximumXOR([14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]) == 127
```

```typescript
type BitNode = (BitNode | undefined)[];

function findMaximumXOR(nums: number[]): number {
    const root: BitNode = [];
    for (const n of nums) {
        let node = root;
        for (let place = 30; place >= 0; place--) {
            const bit = (n >> place) & 1;
            node = node[bit] ??= [];
        }
    }

    let best = 0;
    for (const n of nums) {
        let node = root, result = 0;
        for (let place = 30; place >= 0; place--) {
            const bit = (n >> place) & 1;
            const other = node[1 - bit];
            if (other) result |= 1 << place;
            node = other ?? node[bit]!;
        }
        best = Math.max(best, result);
    }
    return best;
}
```

```typescript check
assert.equal(findMaximumXOR([3, 10, 5, 25, 2, 8]), 28);
assert.equal(findMaximumXOR([0]), 0);
assert.equal(findMaximumXOR([14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]), 127);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(31 \cdot n)$
- Space complexity: $O(31 \cdot n)$ for the trie

## Common Pitfalls

### The largest number isn't always part of it

In `[7, 10, 13, 1]`, the best pair is 7 and 10, with 13. With 13 itself, you only get to 12. So every number needs a try.

### Numbers of different lengths

In the trie, every number needs the same number of bits, with zeros at the front. Otherwise, places of different worth end up on the same level.

### Starting from the lowest place

A 1 at the bottom may cost you one further up. Only from the top down is each decision final.
