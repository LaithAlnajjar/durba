## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Queues** - The optimal solution uses two queues to track senator positions and simulate the voting process efficiently
- **Greedy Algorithms** - Understanding when to make locally optimal choices (banning the nearest opponent) to achieve the global optimum
- **Simulation** - The brute force approach involves directly simulating the circular voting process

## 1. Brute Force

### Intuition

We can simulate the voting process directly. Each senator, when it's their turn, will ban the next opposing senator in the circular order. We keep iterating through the remaining senators until only one party remains. This approach mirrors the problem's rules exactly but requires repeatedly scanning the list to find and remove opponents.

### Algorithm

1. Convert the senate string to a list for easy modification.
2. Iterate through the list repeatedly in rounds.
3. For each senator at position `i`:
   - Check if the game is over (only one party left).
   - Find the next senator of the opposing party (wrapping around circularly).
   - Remove that opponent from the list.
   - Adjust the current index if the removed senator was before `i`.
4. Return the winning party once one side is eliminated.

::tabs-start

```python
class Solution:
    def predictPartyVictory(self, senate: str) -> str:
        s = list(senate)
        while True:
            i = 0
            while i < len(s):
                if 'R' not in s:
                    return "Dire"
                if 'D' not in s:
                    return "Radiant"
                if s[i] == 'R':
                    j = (i + 1) % len(s)
                    while s[j] == 'R':
                        j = (j + 1) % len(s)
                    s.pop(j)
                    if j < i:
                        i -= 1
                else:
                    j = (i + 1) % len(s)
                    while s[j] == 'D':
                        j = (j + 1) % len(s)
                    s.pop(j)
                    if j < i:
                        i -= 1
                i += 1
```

```java
public class Solution {
    public String predictPartyVictory(String senate) {
        List<Character> s = new ArrayList<>();
        for (char c : senate.toCharArray()) {
            s.add(c);
        }

        while (true) {
            int i = 0;
            while (i < s.size()) {
                if (!s.contains('R')) {
                    return "Dire";
                }
                if (!s.contains('D')) {
                    return "Radiant";
                }
                if (s.get(i) == 'R') {
                    int j = (i + 1) % s.size();
                    while (s.get(j) == 'R') {
                        j = (j + 1) % s.size();
                    }
                    s.remove(j);
                    if (j < i) {
                        i--;
                    }
                } else {
                    int j = (i + 1) % s.size();
                    while (s.get(j) == 'D') {
                        j = (j + 1) % s.size();
                    }
                    s.remove(j);
                    if (j < i) {
                        i--;
                    }
                }
                i++;
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} senate
   * @return {string}
   */
  predictPartyVictory(senate: string): string {
    const s = senate.split('');

    while (true) {
      let i = 0;
      while (i < s.length) {
        if (!s.includes('R')) {
          return 'Dire';
        }
        if (!s.includes('D')) {
          return 'Radiant';
        }
        if (s[i] === 'R') {
          let j = (i + 1) % s.length;
          while (s[j] === 'R') {
            j = (j + 1) % s.length;
          }
          s.splice(j, 1);
          if (j < i) {
            i--;
          }
        } else {
          let j = (i + 1) % s.length;
          while (s[j] === 'D') {
            j = (j + 1) % s.length;
          }
          s.splice(j, 1);
          if (j < i) {
            i--;
          }
        }
        i++;
      }
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 2. Greedy (Two Queues)

### Intuition

The key insight is that a senator should always ban the nearest opposing senator who would otherwise act before them. We use two queues to track the positions of Radiant and Dire senators. When comparing the front of both queues, the senator with the smaller index acts first and bans the other. The surviving senator then re-enters at the end of the queue with an updated index (adding `n` to represent the next round).

### Algorithm

1. Create two queues `R` and `D` to store indices of Radiant and Dire senators.
2. Populate the queues by scanning through the senate string.
3. While both queues are non-empty:
   - Compare the front indices from both queues.
   - The senator with the smaller index survives and gets re-added with index `+ n`.
   - The other senator is banned (removed permanently).
4. Return "Radiant" if the `R` queue is non-empty, otherwise "Dire".

::tabs-start

```python
class Solution:
    def predictPartyVictory(self, senate: str) -> str:
        D, R = deque(), deque()
        n = len(senate)

        for i, c in enumerate(senate):
            if c == 'R':
                R.append(i)
            else:
                D.append(i)

        while D and R:
            dTurn = D.popleft()
            rTurn = R.popleft()

            if rTurn < dTurn:
                R.append(rTurn + n)
            else:
                D.append(dTurn + n)

        return "Radiant" if R else "Dire"
```

```java
public class Solution {
    public String predictPartyVictory(String senate) {
        Queue<Integer> R = new LinkedList<>();
        Queue<Integer> D = new LinkedList<>();
        int n = senate.length();

        for (int i = 0; i < n; i++) {
            if (senate.charAt(i) == 'R') {
                R.add(i);
            } else {
                D.add(i);
            }
        }

        while (!R.isEmpty() && !D.isEmpty()) {
            int rTurn = R.poll();
            int dTurn = D.poll();

            if (rTurn < dTurn) {
                R.add(rTurn + n);
            } else {
                D.add(dTurn + n);
            }
        }

        return R.isEmpty() ? "Dire" : "Radiant";
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} senate
   * @return {string}
   */
  predictPartyVictory(senate: string): string {
    const R = new Queue();
    const D = new Queue();
    const n = senate.length;

    for (let i = 0; i < n; i++) {
      if (senate[i] === 'R') {
        R.push(i);
      } else {
        D.push(i);
      }
    }

    while (!R.isEmpty() && !D.isEmpty()) {
      const rTurn: number = R.pop();
      const dTurn: number = D.pop();

      if (rTurn < dTurn) {
        R.push(rTurn + n);
      } else {
        D.push(dTurn + n);
      }
    }

    return !R.isEmpty() ? 'Radiant' : 'Dire';
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Greedy

### Intuition

We can track pending bans using a single counter. When we encounter a Radiant senator (`R`), they either get banned by a waiting Dire (if `cnt < 0`) or they ban a future Dire senator. Similarly, Dire senators either get banned or ban future Radiant senators. The twist is that when a senator is banned, their surviving opponent is appended to the end to act again in future rounds.

### Algorithm

1. Convert the string to a list and initialize a counter `cnt = 0`.
2. Iterate through the list (which grows as we append survivors):
   - If the senator is `R`:
     - If `cnt < 0`, a Dire senator bans them; append `D` to the end.
     - Increment `cnt` (representing a pending Radiant action).
   - If the senator is `D`:
     - If `cnt > 0`, a Radiant senator bans them; append `R` to the end.
     - Decrement `cnt` (representing a pending Dire action).
3. After processing, if `cnt > 0`, Radiant wins; otherwise, Dire wins.

::tabs-start

```python
class Solution:
    def predictPartyVictory(self, senate: str) -> str:
        senate = list(senate)
        cnt = i = 0

        while i < len(senate):
            c = senate[i]
            if c == 'R':
                if cnt < 0:
                    senate.append('D')
                cnt += 1
            else:
                if cnt > 0:
                    senate.append('R')
                cnt -= 1
            i += 1

        return "Radiant" if cnt > 0 else "Dire"
```

```java
public class Solution {
    public String predictPartyVictory(String senate) {
        StringBuilder sb = new StringBuilder(senate);
        int cnt = 0, i = 0;

        while (i < sb.length()) {
            char c = sb.charAt(i);
            if (c == 'R') {
                if (cnt < 0) {
                    sb.append('D');
                }
                cnt++;
            } else {
                if (cnt > 0) {
                    sb.append('R');
                }
                cnt--;
            }
            i++;
        }

        return cnt > 0 ? "Radiant" : "Dire";
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} senate
   * @return {string}
   */
  predictPartyVictory(senate: string): string {
    let s = senate.split('');
    let cnt = 0,
      i = 0;

    while (i < s.length) {
      const c = s[i];
      if (c === 'R') {
        if (cnt < 0) {
          s.push('D');
        }
        cnt++;
      } else {
        if (cnt > 0) {
          s.push('R');
        }
        cnt--;
      }
      i++;
    }

    return cnt > 0 ? 'Radiant' : 'Dire';
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Not Understanding the Circular Nature

The senate voting is circular, meaning after the last senator votes, it wraps back to the first. A banned senator in round 1 could have banned someone who would act later in the same round or in subsequent rounds.

```python
# Wrong: Only considering senators ahead in the array
j = i + 1
while j < len(s) and s[j] == s[i]:
    j += 1

# Correct: Circular wrap-around
j = (i + 1) % len(s)
while s[j] == s[i]:
    j = (j + 1) % len(s)
```

### Banning the Wrong Opponent

Each senator should optimally ban the nearest opposing senator who would otherwise act before them in the next round. Banning a distant opponent wastes the opportunity and may lead to suboptimal outcomes.

```python
# Wrong strategy: Banning any random opponent
# Correct strategy: Ban the next opponent in circular order
```

### Forgetting to Re-add Surviving Senators

In the queue-based approach, when a senator bans an opponent, the survivor must be re-added to the queue to vote again in future rounds. The index must be incremented by `n` to maintain proper ordering.

```python
# Wrong: Not re-adding the survivor
if rTurn < dTurn:
    pass  # R survives but isn't re-added

# Correct: Re-add survivor with updated index
if rTurn < dTurn:
    R.append(rTurn + n)
```
