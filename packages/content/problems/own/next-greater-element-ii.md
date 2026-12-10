---
number: 503
title: Next Greater Element II
difficulty: Medium
pattern: Stack
summary: 'The numbers of a list stand in a circle: after the last one comes the first again. For each number, find the first larger number you meet going round. Write -1 if there is none.'
example: { input: 'nums = [3, 1, 2]', output: '[-1, 2, 3]', why: 'The 2 goes round the end and finds the 3.' }
complexity: 'Aim for `O(n)` time.'
hints:
  - 'Solve it for a plain row first. Numbers wait on a stack until a larger one comes.'
  - 'In a circle, a number may have to wait past the end. How often do you have to go round?'
  - 'Walk the list twice with `i % n`. In the second round, positions only get answers. They are not added again.'
---
## 1. Walk round twice

### Intuition

In a plain row this is the waiting stack from Daily Temperatures. Positions without an answer wait on a stack. Their numbers never grow from bottom to top. When a larger number comes, it answers everything on top that is smaller.

After one round, some positions are still waiting. Their larger number might stand further left, and in a circle that comes next. So walk round a second time. After two rounds every waiting number has seen all the others. If it is still waiting, nothing is larger.

In the second round no position needs to be added, because each one was added in the first.

### Algorithm

1. Fill the answer with -1.
2. For `i` from 0 to `2n - 1`, look at `nums[i % n]`.
3. Pop every position with a smaller number and write down the answer.
4. Push the position only in the first round.

::tabs-start

```python
class Solution:
    def nextGreaterElements(self, nums: list[int]) -> list[int]:
        n = len(nums)
        result = [-1] * n
        waiting = []
        for i in range(2 * n):
            num = nums[i % n]
            while waiting and nums[waiting[-1]] < num:
                result[waiting.pop()] = num
            if i < n:
                waiting.append(i)
        return result
```

```python check
from itertools import product

def slow(nums):
    n = len(nums)
    return [
        next((nums[(i + d) % n] for d in range(1, n) if nums[(i + d) % n] > nums[i]), -1)
        for i in range(n)
    ]

assert Solution().nextGreaterElements([3, 1, 2]) == [-1, 2, 3]
for length in range(1, 6):
    for nums in product(range(1, 5), repeat=length):
        assert Solution().nextGreaterElements(list(nums)) == slow(nums)
```

```typescript
function nextGreaterElements(nums: number[]): number[] {
  const n = nums.length;
  const result = new Array<number>(n).fill(-1);
  const waiting: number[] = [];
  for (let i = 0; i < 2 * n; i++) {
    const num = nums[i % n];
    while (waiting.length > 0 && nums[waiting[waiting.length - 1]] < num) {
      result[waiting.pop()!] = num;
    }
    if (i < n) waiting.push(i);
  }
  return result;
}
```

```typescript check
assert.deepEqual(nextGreaterElements([3, 1, 2]), [-1, 2, 3]);
assert.deepEqual(nextGreaterElements([1, 2, 1]), [2, -1, 2]);
assert.deepEqual(nextGreaterElements([5, 5]), [-1, -1]);
assert.deepEqual(nextGreaterElements([1, 2, 3, 4, 3]), [2, 3, 4, -1, 4]);
```

::tabs-end

### Complexity

- Time: $O(n)$. There are $2n$ steps, and each position is pushed and popped once at most.
- Space: $O(n)$.

## Common Pitfalls

### Storing numbers instead of positions

Numbers can repeat, so a stored number doesn't tell you which place to fill in. Store positions.

### Removing equal numbers

"Larger" is strict. With `<=` in the loop, two equal numbers answer each other, and `[5, 5]` gives `[5, 5]`.
