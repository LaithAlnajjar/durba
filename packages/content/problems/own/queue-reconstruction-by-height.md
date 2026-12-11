---
number: 406
title: Queue Reconstruction by Height
difficulty: Medium
pattern: Greedy
summary: 'People stood in a queue, and each remembers their height and how many people in front of them were at least as tall. You get the pairs `[height, count]` in a random order. Put the queue back together.'
example: { input: 'people = [[7, 0], [4, 4], [7, 1], [5, 0], [6, 1], [5, 2]]', output: '[[5, 0], [7, 0], [5, 2], [6, 1], [4, 4], [7, 1]]' }
complexity: '`O(n²)` is fine for up to 2,000 people.'
hints:
  - 'Who can be placed without knowing anything about the others?'
  - 'The tallest only count each other. Does anyone shorter change their number?'
  - 'If everyone taller stands already, what does the count tell you about the next person?'
---
## 1. The Tallest First

### Intuition

A person only counts those who are at least as tall. So shorter people are **invisible** to them. They can stand anywhere, and the number doesn't change.

That tells you who to start with: the **tallest**. They only depend on each other. Once they stand in their order, go on with the next height.

Now say everyone taller stands already, and it's the turn of someone with the pair `[5, 2]`. All who stand there count for them. So exactly 2 have to be in front, which means: insert them at **position 2**. Those behind move back by one, and they don't mind, since the new one is shorter than they are.

People of the same height do see each other. So among them, insert the one with the smaller count first. The other one then finds them already in place.

### Algorithm

1. Sort by height, the tallest first. For equal heights, the smaller count first.
2. Go through them, and insert each person at the position that their count names.

::tabs-start

```python
class Solution:
    def reconstructQueue(self, people: List[List[int]]) -> List[List[int]]:
        queue = []
        for person in sorted(people, key=lambda p: (-p[0], p[1])):
            queue.insert(person[1], person)
        return queue
```

```python check
s = Solution()
assert s.reconstructQueue([[7, 0], [4, 4], [7, 1], [5, 0], [6, 1], [5, 2]]) == [[5, 0], [7, 0], [5, 2], [6, 1], [4, 4], [7, 1]]
import random
for _ in range(200):
    heights = [random.randint(1, 6) for _ in range(8)]
    queue = [[h, sum(x >= h for x in heights[:i])] for i, h in enumerate(heights)]
    assert s.reconstructQueue(random.sample(queue, 8)) == queue
```

```typescript
function reconstructQueue(people: number[][]): number[][] {
    const queue: number[][] = [];
    for (const person of people.toSorted((a, b) => b[0] - a[0] || a[1] - b[1])) {
        queue.splice(person[1], 0, person);
    }
    return queue;
}
```

```typescript check
assert.deepEqual(
    reconstructQueue([[7, 0], [4, 4], [7, 1], [5, 0], [6, 1], [5, 2]]),
    [[5, 0], [7, 0], [5, 2], [6, 1], [4, 4], [7, 1]],
);
assert.deepEqual(reconstructQueue([[6, 0]]), [[6, 0]]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n^2)$, because each insertion may move everyone behind it
- Space complexity: $O(n)$

## 2. The Shortest First

### Intuition

It also works from the other end. Draw `n` empty places. Start with the **shortest** person. Everyone else is at least as tall, so each empty place in front of them will be filled by someone who counts. For a count of 4, leave exactly 4 places free and take the next one.

Nobody has to move this time. Only people of the same height need care. They count each other, so start with the **larger** count: the ones placed later still have empty places to fill in front of them.

### Algorithm

1. Sort by height, the shortest first. For equal heights, the larger count first.
2. For each person, walk over the places, skip as many free ones as their count says, and take the next free one.

::tabs-start

```python
class Solution:
    def reconstructQueue(self, people: List[List[int]]) -> List[List[int]]:
        queue = [None] * len(people)
        for person in sorted(people, key=lambda p: (p[0], -p[1])):
            free = [i for i, taken in enumerate(queue) if taken is None]
            queue[free[person[1]]] = person
        return queue
```

```python check
s = Solution()
assert s.reconstructQueue([[7, 0], [4, 4], [7, 1], [5, 0], [6, 1], [5, 2]]) == [[5, 0], [7, 0], [5, 2], [6, 1], [4, 4], [7, 1]]
assert s.reconstructQueue([[5, 1], [5, 0], [5, 2]]) == [[5, 0], [5, 1], [5, 2]]
```

```typescript
function reconstructQueue(people: number[][]): number[][] {
    const queue: (number[] | null)[] = people.map(() => null);
    for (const person of people.toSorted((a, b) => a[0] - b[0] || b[1] - a[1])) {
        const free = queue.flatMap((taken, i) => (taken ? [] : [i]));
        queue[free[person[1]]] = person;
    }
    return queue as number[][];
}
```

```typescript check
assert.deepEqual(
    reconstructQueue([[7, 0], [4, 4], [7, 1], [5, 0], [6, 1], [5, 2]]),
    [[5, 0], [7, 0], [5, 2], [6, 1], [4, 4], [7, 1]],
);
```

::tabs-end

This version takes $O(n^2)$ too. But a [segment tree](/learn/range-trees) can find "the fifth free place" in $O(\log n)$, which gets it down to $O(n \log n)$. That's a good answer if someone asks for more.

### Time & Space Complexity

- Time complexity: $O(n^2)$
- Space complexity: $O(n)$

## Common Pitfalls

### Equal heights

"At least as tall" includes the same height. With the wrong order among equals, they end up the wrong way round.

### Sorting by the count first

The count alone says nothing while you don't know who it's about.
