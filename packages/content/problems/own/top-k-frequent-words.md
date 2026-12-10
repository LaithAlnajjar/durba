---
number: 692
title: Top K Frequent Words
difficulty: Medium
pattern: Heap / Priority Queue
summary: 'Return the `k` words that appear most often in a list, the most frequent first. Words with the same count go in alphabetical order.'
example: { input: 'words = ["e2", "e1", "e1", "e3", "e2", "e3"], k = 2', output: '["e1", "e2"]', why: 'All three appear twice, so the alphabet decides.' }
complexity: 'Sorting gives `O(n log n)`. Aim for `O(n log k)`.'
hints:
  - 'Count the words first. A map does that.'
  - 'Sort by two things at once: the count, from high to low, then the word, from a to z.'
  - 'With a heap that keeps only `k` words, the **worst** of them must be on top. Which of two words with the same count is the worse one?'
---
## 1. Sort by count, then by word

### Intuition

Count the words, then put the different words in order. The order has two parts that point in opposite directions: high counts first, but early letters first. Making the count negative turns the first one round, so that a plain sort does both.

### Algorithm

1. Count the words.
2. Sort the different words by `(-count, word)`.
3. Return the first `k`.

::tabs-start

```python
from collections import Counter


class Solution:
    def topKFrequent(self, words: list[str], k: int) -> list[str]:
        counts = Counter(words)
        return sorted(counts, key=lambda word: (-counts[word], word))[:k]
```

```python check
solve = Solution().topKFrequent
assert solve(["e2", "e1", "e1", "e3", "e2", "e3"], 2) == ["e1", "e2"]
assert solve(["b", "a", "b"], 2) == ["b", "a"]
assert solve(["x"], 1) == ["x"]
```

```typescript
function topKFrequent(words: string[], k: number): string[] {
  const counts = new Map<string, number>();
  for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);

  const byRank = (a: string, b: string) =>
    counts.get(b)! - counts.get(a)! || (a < b ? -1 : 1);
  return [...counts.keys()].sort(byRank).slice(0, k);
}
```

```typescript check
assert.deepEqual(topKFrequent(['e2', 'e1', 'e1', 'e3', 'e2', 'e3'], 2), ['e1', 'e2']);
assert.deepEqual(topKFrequent(['b', 'a', 'b'], 2), ['b', 'a']);
assert.deepEqual(topKFrequent(['x'], 1), ['x']);
```

::tabs-end

### Complexity

- Time: $O(n + d \log d)$ for `d` different words. Counting comes first, then sorting.
- Space: $O(d)$.

## 2. A heap that holds only k words

### Intuition

You need `k` words, not the order of all of them. Keep a heap with the best `k` so far and throw out the worst whenever there is one too many. That needs the **worst** word on top.

The worst has the lowest count. Among words with the same count it is the one that comes **last** in the alphabet. That is the opposite of the order in the answer, and it is the point of this problem. Python's heap puts the smallest on top, and it can't turn a word round with a minus sign. So give the entries their own comparison.

At the end, the words come out of the heap from worst to best. Turn the list round.

### Algorithm

1. Count the words.
2. Put each word into the heap. If the heap holds more than `k`, take the worst one out.
3. Empty the heap and reverse the result.

::tabs-start

```python
import heapq
from collections import Counter


class Entry:
    def __init__(self, word: str, count: int):
        self.word = word
        self.count = count

    def __lt__(self, other: "Entry") -> bool:
        """True if this entry is worse, so it sits nearer to the top."""
        if self.count != other.count:
            return self.count < other.count
        return self.word > other.word


class Solution:
    def topKFrequent(self, words: list[str], k: int) -> list[str]:
        heap = []
        for word, count in Counter(words).items():
            heapq.heappush(heap, Entry(word, count))
            if len(heap) > k:
                heapq.heappop(heap)
        return [heapq.heappop(heap).word for _ in range(k)][::-1]
```

```python check
import random

random.seed(1)
for _ in range(300):
    words = [random.choice("abcdef") for _ in range(random.randint(1, 15))]
    counts = Counter(words)
    k = random.randint(1, len(counts))
    expected = sorted(counts, key=lambda w: (-counts[w], w))[:k]
    assert Solution().topKFrequent(words, k) == expected
```

::tabs-end

### Complexity

- Time: $O(n + d \log k)$.
- Space: $O(d)$ for the counts and $O(k)$ for the heap.

## Common Pitfalls

### The same order for ties

If words with the same count go into the heap in alphabetical order, the early words sit on top and are thrown out first. You keep the wrong ones.

### Sorting twice

Some people sort by word and then by count. That works only if the sort keeps equal items in place, which is worth saying. One sort with two keys is clearer.
