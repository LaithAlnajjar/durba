---
number: 204
title: Count Primes
difficulty: Medium
pattern: Math & Geometry
summary: 'How many prime numbers are smaller than `n`?'
example: { input: 'n = 10', output: '4', why: '2, 3, 5 and 7.' }
complexity: 'Aim for `O(n log log n)` time, with `n` up to 5 million.'
hints:
  - 'To check one number, how far do you have to look for a divisor?'
  - 'For many numbers, turn it round: which numbers can you rule out with a prime you have found?'
  - 'From which multiple on is there something new to cross out?'
---
## 1. Check Every Number

### Intuition

A number is prime if nothing from 2 up to its square root divides it. A larger divisor would have a smaller partner, and that would have been found before.

### Algorithm

1. For each number from 2 to `n - 1`, try all divisors up to its root.
2. Count the ones without a divisor.

::tabs-start

```python
class Solution:
    def countPrimes(self, n: int) -> int:
        def is_prime(m: int) -> bool:
            d = 2
            while d * d <= m:
                if m % d == 0:
                    return False
                d += 1
            return True

        return sum(is_prime(m) for m in range(2, n))
```

```python check
s = Solution()
assert [s.countPrimes(n) for n in (0, 1, 2, 3, 10, 100)] == [0, 0, 0, 1, 4, 25]
```

```typescript
function countPrimes(n: number): number {
    function isPrime(m: number): boolean {
        for (let d = 2; d * d <= m; d++) {
            if (m % d === 0) return false;
        }
        return true;
    }

    let count = 0;
    for (let m = 2; m < n; m++) if (isPrime(m)) count++;
    return count;
}
```

```typescript check
assert.deepEqual([0, 1, 2, 3, 10, 100].map(countPrimes), [0, 0, 0, 1, 4, 25]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \cdot \sqrt{n})$, too slow for 5 million
- Space complexity: $O(1)$

## 2. Cross Out the Multiples

### Intuition

Once you know that 2 is prime, you also know that 4, 6, 8 and so on aren't. So write down all the numbers, and cross out the multiples of each prime. The next number that isn't crossed out is the next prime.

Begin at `p * p`. Each smaller multiple of `p` has a smaller factor as well, and was crossed out with that one. So you can also stop as soon as `p * p` reaches `n`.

### Algorithm

1. Mark all the numbers from 2 on as possible primes.
2. For each `p` that isn't crossed out, with `p * p < n`: cross out `p * p`, `p * p + p`, and so on.
3. Count what's left.

::tabs-start

```python
class Solution:
    def countPrimes(self, n: int) -> int:
        if n < 3:
            return 0
        prime = bytearray([1]) * n
        prime[0] = prime[1] = 0
        p = 2
        while p * p < n:
            if prime[p]:
                prime[p * p::p] = bytes(len(range(p * p, n, p)))
            p += 1
        return sum(prime)
```

```python check
s = Solution()
assert [s.countPrimes(n) for n in (0, 1, 2, 3, 10, 100)] == [0, 0, 0, 1, 4, 25]
assert s.countPrimes(100000) == 9592
```

```typescript
function countPrimes(n: number): number {
    const crossed = new Uint8Array(Math.max(n, 2));
    let count = 0;
    for (let p = 2; p < n; p++) {
        if (crossed[p]) continue;
        count++;
        for (let m = p * p; m < n; m += p) crossed[m] = 1;
    }
    return count;
}
```

```typescript check
assert.deepEqual([0, 1, 2, 3, 10, 100].map(countPrimes), [0, 0, 0, 1, 4, 25]);
assert.equal(countPrimes(100000), 9592);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log \log n)$
- Space complexity: $O(n)$

The Python version crosses out a whole row of numbers at once. That's much faster than a loop, because Python doesn't have to run a line of code for each number.

## Common Pitfalls

### Is `n` itself included?

The question is for primes **smaller** than `n`. For `n = 2`, the answer is 0.

### Small inputs

0 and 1 have no primes below them, and a list of length 0 has no place 1. Test both.

### `p * p` in other languages

With 32 bits, `p * p` can overflow. In Java, compare as `long`.
