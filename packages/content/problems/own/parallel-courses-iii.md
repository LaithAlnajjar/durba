---
number: 2050
title: Parallel Courses III
difficulty: Hard
pattern: Graphs
summary: 'There are `n` courses, numbered from 1. Each takes a number of months, and some must be finished before others can start. You can take any number of courses at the same time. How many months do you need at least?'
example: { input: 'n = 4, relations = [[1, 3], [2, 3], [3, 4]], time = [2, 5, 1, 3]', output: '9', why: 'Course 2 takes 5 months, then course 3 takes 1, then course 4 takes 3. Course 1 runs beside course 2.' }
complexity: 'Aim for `O(n + e)` time for `e` relations.'
hints:
  - 'If you can do everything at once, what decides when a course can start?'
  - 'The latest finish among the courses before it. So you need those answers first.'
  - 'Go through the courses in an order where everything needed comes earlier, and pass the finishing time on.'
---
## 1. Pass the finishing time on

### Intuition

There is no limit on how many courses run at once. So a course starts the moment its **last** requirement is finished, and it finishes `time` months later. The answer is the latest finish of all.

To work out a start you need the finishing times of all courses before it. A topological order gives exactly that. Use the version with counters: a course is ready when none of its requirements is open any more.

When a course is taken out of the queue, its finishing time is final. Pass it on to each course that needs it. That course keeps the largest value it hears.

This is the longest way through the graph. In a general graph that is a very hard problem. Here it is easy because there are no loops, and the order makes sure every value is complete before it is used.

### Algorithm

1. Count the open requirements of each course.
2. Put all courses without any into a queue.
3. Take a course out. Its finish is its start plus its time.
4. For each course after it, raise its start if needed and lower its counter. At 0, it goes into the queue.
5. Return the largest finish.

::tabs-start

```python
from collections import deque


class Solution:
    def minimumTime(self, n: int, relations: list[list[int]], time: list[int]) -> int:
        needed_by = [[] for _ in range(n)]
        open_before = [0] * n
        for before, after in relations:
            needed_by[before - 1].append(after - 1)
            open_before[after - 1] += 1

        start = [0] * n
        ready = deque(c for c in range(n) if open_before[c] == 0)
        last_finish = 0
        while ready:
            course = ready.popleft()
            finish = start[course] + time[course]
            last_finish = max(last_finish, finish)
            for after in needed_by[course]:
                start[after] = max(start[after], finish)
                open_before[after] -= 1
                if open_before[after] == 0:
                    ready.append(after)
        return last_finish
```

```python check
import random
from functools import cache

def slow(n, relations, time):
    @cache
    def finish(course):
        return time[course - 1] + max((finish(a) for a, b in relations if b == course), default=0)
    return max(finish(c) for c in range(1, n + 1))

assert Solution().minimumTime(4, [[1, 3], [2, 3], [3, 4]], [2, 5, 1, 3]) == 9
random.seed(1)
for _ in range(200):
    n = random.randint(1, 7)
    order = random.sample(range(1, n + 1), n)
    relations = [
        [order[i], order[j]] for i in range(n) for j in range(i + 1, n) if random.random() < 0.4
    ]
    time = [random.randint(1, 9) for _ in range(n)]
    assert Solution().minimumTime(n, relations, time) == slow(n, relations, time)
```

```typescript
function minimumTime(n: number, relations: number[][], time: number[]): number {
  const neededBy: number[][] = Array.from({ length: n }, () => []);
  const openBefore = new Array<number>(n).fill(0);
  for (const [before, after] of relations) {
    neededBy[before - 1].push(after - 1);
    openBefore[after - 1]++;
  }

  const start = new Array<number>(n).fill(0);
  const ready: number[] = [];
  for (let c = 0; c < n; c++) if (openBefore[c] === 0) ready.push(c);

  let lastFinish = 0;
  for (let i = 0; i < ready.length; i++) {
    const course = ready[i];
    const finish = start[course] + time[course];
    lastFinish = Math.max(lastFinish, finish);
    for (const after of neededBy[course]) {
      start[after] = Math.max(start[after], finish);
      openBefore[after]--;
      if (openBefore[after] === 0) ready.push(after);
    }
  }
  return lastFinish;
}
```

```typescript check
assert.equal(minimumTime(4, [[1, 3], [2, 3], [3, 4]], [2, 5, 1, 3]), 9);
assert.equal(minimumTime(3, [[1, 3], [2, 3]], [3, 2, 5]), 8);
assert.equal(minimumTime(5, [[1, 5], [2, 5], [3, 5], [3, 4], [4, 5]], [1, 2, 3, 4, 5]), 12);
assert.equal(minimumTime(1, [], [7]), 7);
```

::tabs-end

### Complexity

- Time: $O(n + e)$. Each course and each relation is handled once.
- Space: $O(n + e)$.

## Common Pitfalls

### Adding up round by round

You could take all ready courses as one round and add the longest time of each round. That is too slow a plan: a short course would wait for a long one that has nothing to do with it.

### Reading the finish only from the end

The latest course may be one that nobody needs and that was ready at once. Compare every finish with the largest so far, not just the last one in the queue.
