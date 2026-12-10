---
number: 277
title: Find the Celebrity
difficulty: Medium
pattern: Graphs
summary: 'Among `n` people at a party, a celebrity is known by everyone and knows nobody. You can only ask `knows(a, b)`. Return the celebrity, or -1 if there is none, with as few questions as possible.'
example: { input: 'n = 3, 0 knows 1, 2 knows 1', output: '1' }
complexity: 'Aim for `O(n)` questions and `O(1)` space. Asking about every pair takes `O(n²)`.'
hints:
  - 'There can be at most one celebrity. Why?'
  - 'Ask whether a knows b. Whatever the answer is, you can cross out one of the two.'
  - 'After n - 1 questions one person is left. Is that the celebrity for certain?'
---
## 1. Ask About Everyone

### Intuition

Check each person: does everyone know them, and do they know nobody? That's two questions per pair. It's a fair start, and it shows that you've understood the definition.

### Algorithm

1. For each person, ask everyone else in both directions.
2. Return the first one for whom all answers fit.

::tabs-start

```python
class Solution:
    def findCelebrity(self, n: int) -> int:
        for person in range(n):
            others = [p for p in range(n) if p != person]
            if all(knows(p, person) and not knows(person, p) for p in others):
                return person
        return -1
```

```python check
friends = {(0, 1), (2, 1)}
knows = lambda a, b: (a, b) in friends
assert Solution().findCelebrity(3) == 1
friends = {(0, 1), (1, 0)}
assert Solution().findCelebrity(2) == -1
```

```typescript
function findCelebrity(n: number, knows: (a: number, b: number) => boolean): number {
    const people = Array.from({ length: n }, (_, i) => i);
    const isCelebrity = (person: number) =>
        people.every((p) => p === person || (knows(p, person) && !knows(person, p)));
    return people.find(isCelebrity) ?? -1;
}
```

```typescript check
const friends = new Set(['0,1', '2,1']);
assert.equal(findCelebrity(3, (a, b) => friends.has(`${a},${b}`)), 1);
assert.equal(findCelebrity(2, () => true), -1);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n^2)$
- Space complexity: $O(1)$, apart from the lists used to write it shortly

## 2. Every Question Crosses One Out

### Intuition

Ask whether `a` knows `b`:

- **Yes**: then `a` isn't the celebrity, because they know someone.
- **No**: then `b` isn't the celebrity, because someone doesn't know them.

One question always removes one person. So keep a single candidate and go through everyone else. If the candidate knows the next person, that one becomes the new candidate. After `n - 1` questions, everyone else is crossed out.

The one who's left isn't certain to be a celebrity. There may be none. So check them once more against everybody.

Why don't you need to go back to people you've passed? Each of them was crossed out for a good reason, either because they knew someone or because someone didn't know them.

### Algorithm

1. Start with person 0 as the candidate.
2. For each other person: if the candidate knows them, they become the candidate.
3. Check the last candidate: everyone has to know them, and they must know nobody.

::tabs-start

```python
class Solution:
    def findCelebrity(self, n: int) -> int:
        candidate = 0
        for person in range(1, n):
            if knows(candidate, person):
                candidate = person
        for person in range(n):
            if person == candidate:
                continue
            if knows(candidate, person) or not knows(person, candidate):
                return -1
        return candidate
```

```python check
from itertools import product
pairs = [(a, b) for a in range(3) for b in range(3) if a != b]
for answers in product((False, True), repeat=6):
    friends = {pair for pair, yes in zip(pairs, answers) if yes}
    knows = lambda a, b: (a, b) in friends
    expected = [p for p in range(3) if all(knows(q, p) and not knows(p, q) for q in range(3) if q != p)]
    assert Solution().findCelebrity(3) == (expected[0] if expected else -1)
```

```typescript
function findCelebrity(n: number, knows: (a: number, b: number) => boolean): number {
    let candidate = 0;
    for (let person = 1; person < n; person++) {
        if (knows(candidate, person)) candidate = person;
    }
    for (let person = 0; person < n; person++) {
        if (person === candidate) continue;
        if (knows(candidate, person) || !knows(person, candidate)) return -1;
    }
    return candidate;
}
```

```typescript check
const friends = new Set(['0,1', '2,1']);
assert.equal(findCelebrity(3, (a, b) => friends.has(`${a},${b}`)), 1);
assert.equal(findCelebrity(2, () => true), -1);
assert.equal(findCelebrity(1, () => false), 0);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$, with fewer than `3n` questions
- Space complexity: $O(1)$

## Common Pitfalls

### Leaving out the second pass

In a group where nobody knows anybody, the first pass still ends with a candidate. Only the check shows that they aren't a celebrity.

### Asking about oneself

`knows(a, a)` is usually true. Skip it, or the celebrity fails for knowing themselves.

### How you get `knows`

On LeetCode, `knows` is already there in Python. In TypeScript it's handed to a function that returns your solution. The idea doesn't change.
