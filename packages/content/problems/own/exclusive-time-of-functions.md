---
number: 636
title: Exclusive Time of Functions
difficulty: Medium
pattern: Stack
summary: 'A log says when functions start and end, one line per event, such as `"0:start:3"` or `"0:end:6"`. Functions can call each other. Return how long each one ran itself, without the time of the calls inside it.'
example: { input: 'n = 2, logs = ["0:start:0", "1:start:2", "1:end:5", "0:end:6"]', output: '[3, 4]', why: 'Function 0 runs at 0, 1 and 6, function 1 from 2 to 5.' }
complexity: 'Aim for `O(m)` time for `m` log lines.'
hints:
  - 'At any moment, only one function is really running. Which of those that have started?'
  - 'Calls end in the opposite order in which they began. Which structure keeps that order?'
  - 'Between two log lines, all the time belongs to the function on top. Be careful: a start counts from the beginning of its unit, an end to the end of it.'
---
## 1. Hand the Time to Whoever Is on Top

### Intuition

Function 0 starts, and then calls function 1. While 1 runs, 0 waits. When 1 ends, 0 goes on. The one that started last ends first, so the open calls form a **stack**, and the one on top is the one that's running.

Read the log line by line. The time since the last event belongs to the function on top. Then change the stack: a start puts a function on it, an end takes one off.

The units need care. "Start at 2" means the beginning of unit 2. "End at 5" means the end of unit 5, which is the beginning of unit 6. If you treat an end as `time + 1`, every event is a point between two units, and the differences are right without special cases.

### Algorithm

1. Keep a stack of open functions and the moment `last` of the previous event.
2. For a start at `time`: if someone is running, give them `time - last`. Push the new function, and set `last = time`.
3. For an end at `time`: the top gets `time + 1 - last`. Take it off, and set `last = time + 1`.

::tabs-start

```python
class Solution:
    def exclusiveTime(self, n: int, logs: list[str]) -> list[int]:
        result = [0] * n
        open_calls = []
        last = 0
        for line in logs:
            name, event, at = line.split(":")
            if event == "start":
                if open_calls:
                    result[open_calls[-1]] += int(at) - last
                open_calls.append(int(name))
                last = int(at)
            else:
                result[open_calls.pop()] += int(at) + 1 - last
                last = int(at) + 1
        return result
```

```python check
solve = Solution().exclusiveTime
assert solve(2, ["0:start:0", "1:start:2", "1:end:5", "0:end:6"]) == [3, 4]
assert solve(1, ["0:start:0", "0:start:2", "0:end:5", "0:start:6", "0:end:6", "0:end:7"]) == [8]
assert solve(2, ["0:start:0", "0:end:0", "1:start:4", "1:end:4"]) == [1, 1]
```

```typescript
function exclusiveTime(n: number, logs: string[]): number[] {
    const result: number[] = new Array(n).fill(0);
    const open: number[] = [];
    let last = 0;
    for (const line of logs) {
        const [name, event, at] = line.split(':');
        if (event === 'start') {
            if (open.length > 0) result[open[open.length - 1]] += Number(at) - last;
            open.push(Number(name));
            last = Number(at);
        } else {
            result[open.pop()!] += Number(at) + 1 - last;
            last = Number(at) + 1;
        }
    }
    return result;
}
```

```typescript check
assert.deepEqual(exclusiveTime(2, ['0:start:0', '1:start:2', '1:end:5', '0:end:6']), [3, 4]);
assert.deepEqual(exclusiveTime(2, ['0:start:0', '0:end:0', '1:start:4', '1:end:4']), [1, 1]);
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m)$
- Space complexity: $O(m)$ for the open calls, plus $O(n)$ for the answer

## Common Pitfalls

### Off by one at the end

A function that starts at 4 and ends at 4 has run for 1 unit, not 0. That's where the `+ 1` comes from.

### A function that calls itself

The same number can be on the stack twice. Don't use a set or a map of open functions. The stack handles it without any extra work.

### Subtracting the calls inside later

You can also add the full length of each call and then take it off the caller. It works, but needs a second number per open call. Giving out the time piece by piece is easier to get right.
