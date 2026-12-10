---
number: 1235
title: Maximum Profit in Job Scheduling
difficulty: Hard
pattern: 1-D Dynamic Programming
summary: 'Each job has a start, an end and a profit. You can only do one job at a time, but a job may start at the moment another one ends. What is the largest total profit?'
example: { input: 'startTime = [1, 2, 4], endTime = [4, 6, 7], profit = [30, 70, 50]', output: '80', why: 'Jobs 1 and 3 fit together and bring 80. Job 2 alone brings 70.' }
complexity: 'Aim for `O(n log n)` time.'
hints:
  - 'Non-overlapping Intervals keeps the one that ends first. Why doesn’t that work when jobs have different profits?'
  - 'Sort the jobs and decide for each: skip it, or take it. If you take it, which jobs are still possible afterwards?'
  - 'Those that start at its end or later. In a sorted list, binary search finds the first of them.'
---
## 1. Take it and jump ahead, or skip it

### Intuition

If every job paid the same, keeping the one that ends first would be right. With different profits it isn't: one long job can be worth more than three short ones. So both options have to be compared.

Sort the jobs by start. Let `best[i]` be the largest profit when only job `i` and the ones after it are left. For job `i` there are two choices:

- **Skip it**: then `best[i + 1]` is possible.
- **Take it**: you get its profit, and every job that starts before its end is out. Let `j` be the first job that starts at its end or later. Then `best[j]` is possible on top.

The larger of the two is `best[i]`. Because the jobs are sorted by start, the remaining jobs always form the end of the list. One number is enough to describe what is left.

Sorting also makes `j` quick to find: binary search in the list of starts.

### Algorithm

1. Sort the jobs by start.
2. Fill `best` from the last job to the first. After the last job, the profit is 0.
3. For each job, find `j` and take the better choice.
4. Return `best[0]`.

::tabs-start

```python
from bisect import bisect_left


class Solution:
    def jobScheduling(
        self, startTime: list[int], endTime: list[int], profit: list[int]
    ) -> int:
        jobs = sorted(zip(startTime, endTime, profit))
        starts = [start for start, _, _ in jobs]
        best = [0] * (len(jobs) + 1)
        for i in range(len(jobs) - 1, -1, -1):
            _, end, gain = jobs[i]
            following = bisect_left(starts, end)
            best[i] = max(best[i + 1], gain + best[following])
        return best[0]
```

```python check
import random
from itertools import combinations

def slow(jobs):
    most = 0
    for size in range(1, len(jobs) + 1):
        for chosen in combinations(sorted(jobs), size):
            if all(a[1] <= b[0] for a, b in zip(chosen, chosen[1:])):
                most = max(most, sum(job[2] for job in chosen))
    return most

assert Solution().jobScheduling([1, 2, 4], [4, 6, 7], [30, 70, 50]) == 80
random.seed(1)
for _ in range(300):
    jobs = [
        (*sorted(random.sample(range(1, 12), 2)), random.randint(1, 9))
        for _ in range(random.randint(1, 7))
    ]
    assert Solution().jobScheduling(*map(list, zip(*jobs))) == slow(jobs)
```

```typescript
function jobScheduling(startTime: number[], endTime: number[], profit: number[]): number {
  const jobs = startTime
    .map((start, i) => ({ start, end: endTime[i], gain: profit[i] }))
    .sort((a, b) => a.start - b.start);

  /** The first job that starts at `time` or later. */
  function firstFrom(time: number): number {
    let left = 0;
    let right = jobs.length;
    while (left < right) {
      const mid = Math.floor((left + right) / 2);
      if (jobs[mid].start >= time) right = mid;
      else left = mid + 1;
    }
    return left;
  }

  const best = new Array<number>(jobs.length + 1).fill(0);
  for (let i = jobs.length - 1; i >= 0; i--) {
    const { end, gain } = jobs[i];
    best[i] = Math.max(best[i + 1], gain + best[firstFrom(end)]);
  }
  return best[0];
}
```

```typescript check
assert.equal(jobScheduling([1, 2, 4], [4, 6, 7], [30, 70, 50]), 80);
assert.equal(jobScheduling([1, 2, 3, 3], [3, 4, 5, 6], [50, 10, 40, 70]), 120);
assert.equal(jobScheduling([1, 2, 3, 4, 6], [3, 5, 10, 6, 9], [20, 20, 100, 70, 60]), 150);
assert.equal(jobScheduling([1, 1, 1], [2, 3, 4], [5, 6, 4]), 6);
```

::tabs-end

### Complexity

- Time: $O(n \log n)$ for sorting and one search per job.
- Space: $O(n)$.

## Common Pitfalls

### A table over time

Filling one value for each hour works only for short days. Here times go up to one billion. Work with jobs, not with hours.

### The border case

A job may start exactly when another ends. The search must find the first start that is **at least** the end. Searching for a later one loses those pairs.
