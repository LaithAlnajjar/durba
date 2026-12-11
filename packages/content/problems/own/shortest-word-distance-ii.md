---
number: 244
title: Shortest Word Distance II
difficulty: Medium
pattern: Two Pointers
premium: true
summary: 'You get a list of words once, then many questions about it. `shortest(word1, word2)` returns the smallest distance between a place of the first word and a place of the second. The two words are different, and both are in the list.'
example: { input: "words = ['red', 'blue', 'green', 'red', 'pink'], shortest('blue', 'pink'), shortest('green', 'red')", output: '3, 1', why: 'Green is at 2, and the nearest red is at 3.' }
complexity: 'Aim for `O(n)` time once, then `O(a + b)` per question, where the words occur `a` and `b` times.'
hints:
  - 'There are many questions about the same list. What can you work out before the first one?'
  - 'Store the places of every word. In which order are they?'
  - 'You have two sorted lists of places. Move through both, and at each step decide which place can be thrown away.'
---
## 1. Places First, Then Two Pointers

### Intuition

Walking through the whole list for every question does the same work again and again. Do it once: store for each word where it stands. You walk from left to right, so each list of places is already sorted.

A question is now about two sorted lists: find the closest pair, one from each. Start at the beginning of both. The **smaller** of the two places has met the best partner it will ever have, because every later partner is further away. So move on from the smaller one.

### Algorithm

1. Build a map from each word to its places.
2. For a question, put one pointer at the start of each list of places.
3. Compare the distance with the best so far, then move the pointer at the smaller place.
4. Stop when one list is used up.

::tabs-start

```python
from collections import defaultdict

class WordDistance:
    def __init__(self, wordsDict: list[str]):
        self.places = defaultdict(list)
        for i, word in enumerate(wordsDict):
            self.places[word].append(i)

    def shortest(self, word1: str, word2: str) -> int:
        a, b = self.places[word1], self.places[word2]
        i = j = 0
        best = float('inf')
        while i < len(a) and j < len(b):
            best = min(best, abs(a[i] - b[j]))
            if a[i] < b[j]:
                i += 1
            else:
                j += 1
        return best
```

```python check
d = WordDistance(['red', 'blue', 'green', 'red', 'pink'])
assert d.shortest('blue', 'pink') == 3 and d.shortest('green', 'red') == 1
assert d.shortest('red', 'green') == 1 and d.shortest('pink', 'red') == 1
d = WordDistance(['a', 'x', 'x', 'x', 'b', 'x', 'a'])
assert d.shortest('a', 'b') == 2
```

```typescript
class WordDistance {
    private places = new Map<string, number[]>();

    constructor(wordsDict: string[]) {
        wordsDict.forEach((word, i) => {
            if (!this.places.has(word)) this.places.set(word, []);
            this.places.get(word)!.push(i);
        });
    }

    shortest(word1: string, word2: string): number {
        const a = this.places.get(word1)!;
        const b = this.places.get(word2)!;
        let best = Infinity;
        for (let i = 0, j = 0; i < a.length && j < b.length; ) {
            best = Math.min(best, Math.abs(a[i] - b[j]));
            if (a[i] < b[j]) i++;
            else j++;
        }
        return best;
    }
}
```

```typescript check
const d = new WordDistance(['red', 'blue', 'green', 'red', 'pink']);
assert.equal(d.shortest('blue', 'pink'), 3);
assert.equal(d.shortest('green', 'red'), 1);
assert.equal(new WordDistance(['a', 'x', 'x', 'x', 'b', 'x', 'a']).shortest('a', 'b'), 2);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ to set up, then $O(a + b)$ per question
- Space complexity: $O(n)$ for the places

## Common Pitfalls

### Comparing every place with every other

Two loops over the places cost $O(a \cdot b)$. If a list is made of two words only, that's $O(n^2)$ for one question. The places are sorted, so use it.

### When one word is rare and the other is not

With 3 places against 100,000, walking through both lists is wasteful. Look up each of the 3 in the long list with binary search instead: $O(a \log b)$. Say this if the interviewer asks what you would improve.

### When the same questions come back

Store answers you have already given, with the two words in alphabetical order as the key, so both orders find the same answer.
