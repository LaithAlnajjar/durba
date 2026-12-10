---
number: 273
title: Integer to English Words
difficulty: Hard
pattern: Math & Geometry
summary: 'Write a whole number from 0 to 2,147,483,647 in English words, with a capital letter for each.'
example: { input: 'num = 12345', output: '"Twelve Thousand Three Hundred Forty Five"' }
complexity: 'A number has at most 10 digits, so the cost hardly matters. Clean code does.'
hints:
  - 'How do you read 345,345? What is the same in both halves?'
  - 'Write a small function for numbers below 1,000. Which cases does it have?'
  - 'Collect the words in a list, and put the spaces in at the very end.'
---
## 1. Three Digits at a Time

### Intuition

Read 12,345,678 aloud: twelve **million**, three hundred forty five **thousand**, six hundred seventy eight. Each group of three digits is read in exactly the same way. Only the word behind it changes.

So you need a function for a number below 1,000. It has three cases:

- below 20: every number has its own word
- below 100: the word for the tens, and then the rest
- otherwise: the hundreds, the word "Hundred", and then the rest

"The rest" is again a smaller number, so the function can call itself.

If every function returns a **list** of words, and an empty list for 0, there's no trouble with spaces.

### Algorithm

1. For 0, return "Zero".
2. Take off groups of three digits from the right. If a group isn't 0, put its words and the word for its size in front of the result.
3. Join everything with spaces.

::tabs-start

```python
SMALL = (
    " One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen "
    "Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen"
).split(" ")
TENS = "  Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety".split(" ")
SIZES = ["", "Thousand", "Million", "Billion"]

class Solution:
    def numberToWords(self, num: int) -> str:
        def words(n: int) -> List[str]:
            if n == 0:
                return []
            if n < 20:
                return [SMALL[n]]
            if n < 100:
                return [TENS[n // 10], *words(n % 10)]
            return [SMALL[n // 100], "Hundred", *words(n % 100)]

        if num == 0:
            return "Zero"
        result = []
        for size in SIZES:
            num, group = divmod(num, 1000)
            if group:
                result = [*words(group), *([size] if size else []), *result]
        return " ".join(result)
```

```python check
s = Solution()
assert s.numberToWords(123) == "One Hundred Twenty Three"
assert s.numberToWords(12345) == "Twelve Thousand Three Hundred Forty Five"
assert s.numberToWords(1234567) == "One Million Two Hundred Thirty Four Thousand Five Hundred Sixty Seven"
assert s.numberToWords(0) == "Zero"
assert s.numberToWords(1000000) == "One Million"
assert s.numberToWords(1000010) == "One Million Ten"
assert s.numberToWords(20) == "Twenty" and s.numberToWords(19) == "Nineteen" and s.numberToWords(90) == "Ninety"
assert s.numberToWords(2147483647).startswith("Two Billion One Hundred Forty Seven Million")
```

```typescript
const SMALL = (' One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen ' +
    'Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen').split(' ');
const TENS = '  Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety'.split(' ');
const SIZES = ['', 'Thousand', 'Million', 'Billion'];

function numberToWords(num: number): string {
    function words(n: number): string[] {
        if (n === 0) return [];
        if (n < 20) return [SMALL[n]];
        if (n < 100) return [TENS[Math.floor(n / 10)], ...words(n % 10)];
        return [SMALL[Math.floor(n / 100)], 'Hundred', ...words(n % 100)];
    }

    if (num === 0) return 'Zero';
    let result: string[] = [];
    for (const size of SIZES) {
        const group = num % 1000;
        num = Math.floor(num / 1000);
        if (group) result = [...words(group), ...(size ? [size] : []), ...result];
    }
    return result.join(' ');
}
```

```typescript check
assert.equal(numberToWords(123), 'One Hundred Twenty Three');
assert.equal(numberToWords(12345), 'Twelve Thousand Three Hundred Forty Five');
assert.equal(numberToWords(0), 'Zero');
assert.equal(numberToWords(1000010), 'One Million Ten');
assert.equal(numberToWords(90), 'Ninety');
assert.ok(numberToWords(2147483647).startsWith('Two Billion One Hundred Forty Seven Million'));
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$. There are at most four groups
- Space complexity: $O(1)$

## Common Pitfalls

### Groups that are 0

1,000,000 is "One Million", not "One Million Zero Thousand". Leave out both the group and its word.

### Zero

It's the only number for which "Zero" is ever written. Treat it at the beginning, and let the small function return nothing for 0.

### Two spaces, or one at the end

That happens when texts with spaces are put together. With lists of words, there's only one place where spaces appear.

### Spelling

It's "Forty", without a "u", and "Ninety" with an "e". In an interview, write only two or three words of each list, and say that you'd fill in the rest. Ask first whether that's fine.
