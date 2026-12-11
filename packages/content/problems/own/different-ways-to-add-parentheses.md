---
number: 241
title: Different Ways to Add Parentheses
difficulty: Medium
pattern: Recursion
summary: 'Given a text of numbers with `+`, `-` and `*` between them, return every result you can get by adding parentheses. The same result may appear more than once, and the order doesn’t matter.'
example: { input: 'expression = "2-1-1"', output: '[0, 2]', why: '(2-1)-1 = 0 and 2-(1-1) = 2.' }
complexity: 'The number of results itself grows exponentially. Aim to work out each piece of the text only once.'
hints:
  - 'In any full set of parentheses, one operator is worked out last. Which ones could that be?'
  - 'Once you choose it, the left and the right side are two smaller questions of the same kind.'
  - 'Combine every result from the left with every result from the right. The same pieces come up often, so remember them.'
---
## 1. Choose the Last Operator

### Intuition

Parentheses decide the order of the operators. Whatever the order is, one of them comes **last**. It splits the text in two parts, each worked out on its own.

So try every operator as the last one. The left part has a list of possible results, and so has the right part, and any from the left can meet any from the right. A text with no operator is just a number, with one result.

No way is counted twice, because each full set of parentheses has exactly one last operator.

### Algorithm

1. For every operator in the text, find all results of the left part and of the right part.
2. Combine each pair with the operator and collect what comes out.
3. If there was no operator, return the number itself.

::tabs-start

```python
class Solution:
    def diffWaysToCompute(self, expression: str) -> list[int]:
        results = []
        for i, c in enumerate(expression):
            if c.isdigit():
                continue
            for a in self.diffWaysToCompute(expression[:i]):
                for b in self.diffWaysToCompute(expression[i + 1:]):
                    results.append(a + b if c == "+" else a - b if c == "-" else a * b)
        return results or [int(expression)]
```

```python check
assert sorted(Solution().diffWaysToCompute("2-1-1")) == [0, 2]
assert sorted(Solution().diffWaysToCompute("2*3-4*5")) == [-34, -14, -10, -10, 10]
assert Solution().diffWaysToCompute("11") == [11]
```

```typescript
function diffWaysToCompute(expression: string): number[] {
    const results: number[] = [];
    for (const [i, c] of [...expression].entries()) {
        if (!'+-*'.includes(c)) continue;
        const right = diffWaysToCompute(expression.slice(i + 1));
        for (const a of diffWaysToCompute(expression.slice(0, i))) {
            for (const b of right) {
                results.push(c === '+' ? a + b : c === '-' ? a - b : a * b);
            }
        }
    }
    return results.length > 0 ? results : [Number(expression)];
}
```

```typescript check
assert.deepEqual(diffWaysToCompute('2-1-1').sort((a, b) => a - b), [0, 2]);
assert.deepEqual(diffWaysToCompute('2*3-4*5').sort((a, b) => a - b), [-34, -14, -10, -10, 10]);
assert.deepEqual(diffWaysToCompute('11'), [11]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: exponential, about $O(4^n)$ for $n$ operators
- Space complexity: exponential too, because all the results are returned

## 2. Remember Each Piece

### Intuition

In `1+2+3+4`, the piece `3+4` is needed when the first `+` comes last, and again when the second does. Every piece is a run of the text, so there are at most about $n^2$ different ones. Store the results for each.

The list of results still grows exponentially, so this doesn't change the order of growth much. But no piece is worked out twice.

### Algorithm

1. Split the text into numbers and operators.
2. Solve `ways(first, last)` for the numbers from `first` to `last`, as before.
3. Store the results for each pair of positions.

::tabs-start

```python
from functools import cache

class Solution:
    def diffWaysToCompute(self, expression: str) -> list[int]:
        spaced = expression
        for operator in "+-*":
            spaced = spaced.replace(operator, f" {operator} ")
        parts = spaced.split()
        numbers = [int(p) for p in parts[::2]]
        operators = parts[1::2]

        @cache
        def ways(first: int, last: int) -> list[int]:
            if first == last:
                return [numbers[first]]
            results = []
            for k in range(first, last):
                for a in ways(first, k):
                    for b in ways(k + 1, last):
                        c = operators[k]
                        results.append(a + b if c == "+" else a - b if c == "-" else a * b)
            return results

        return ways(0, len(numbers) - 1)
```

```python check
assert sorted(Solution().diffWaysToCompute("2-1-1")) == [0, 2]
assert sorted(Solution().diffWaysToCompute("2*3-4*5")) == [-34, -14, -10, -10, 10]
assert len(Solution().diffWaysToCompute("+".join("1" * 10))) == 4862
```

```typescript
function diffWaysToCompute(expression: string): number[] {
    const numbers = expression.split(/[-+*]/).map(Number);
    const operators = expression.replace(/\d/g, '');
    const known = new Map<string, number[]>();

    function ways(first: number, last: number): number[] {
        if (first === last) return [numbers[first]];
        const key = `${first},${last}`;
        const before = known.get(key);
        if (before) return before;
        const results: number[] = [];
        for (let k = first; k < last; k++) {
            for (const a of ways(first, k)) {
                for (const b of ways(k + 1, last)) {
                    const c = operators[k];
                    results.push(c === '+' ? a + b : c === '-' ? a - b : a * b);
                }
            }
        }
        known.set(key, results);
        return results;
    }

    return ways(0, numbers.length - 1);
}
```

```typescript check
assert.deepEqual(diffWaysToCompute('2-1-1').sort((a, b) => a - b), [0, 2]);
assert.deepEqual(diffWaysToCompute('2*3-4*5').sort((a, b) => a - b), [-34, -14, -10, -10, 10]);
assert.equal(diffWaysToCompute('1+1+1+1+1+1+1+1+1+1').length, 4862);
```

::tabs-end

### Time & Space Complexity

- Time complexity: exponential, because that many results are returned
- Space complexity: exponential, for the same reason

## Common Pitfalls

### Treating each character as a number

`11` is one number. Return the whole piece when it contains no operator, and don't look at single digits.

### Removing duplicates

Two different sets of parentheses can give the same result, and both count. Don't use a set.
