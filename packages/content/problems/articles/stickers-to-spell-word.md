## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Dynamic Programming (Memoization)** - The core technique used to avoid recomputing subproblems when exploring different sticker combinations
- **Hash Maps / Frequency Counting** - Used to track character counts in stickers and remaining target characters
- **Recursion with State** - Building solutions by recursively trying different sticker choices
- **Bitmask DP (for bottom-up approach)** - Representing which characters have been covered using binary representation

## 1. Dynamic Programming (Top-Down) - I

### Intuition

We need to find the minimum number of stickers to spell the target string, where each sticker can be used multiple times. This is a classic memoization problem where we track which characters from the target still need to be covered. At each step, we pick a sticker that can help (contains the first remaining character) and recursively solve for the remaining characters.

### Algorithm

1. Preprocess each sticker into a character frequency map.
2. Use memoization with the remaining target string as the key.
3. For the current state, use the provided sticker's characters to cover as many target characters as possible, building a remaining target string.
4. If characters remain, try each sticker that contains the first remaining character and recursively find the minimum.
5. Cache and return the result (`1` for using current sticker plus the minimum for remaining).
6. Return `-1` if no valid solution exists.

::tabs-start

```python
class Solution:
    def minStickers(self, stickers: List[str], target: str) -> int:
        stickCount = []
        for s in stickers:
            stickCount.append({})
            for c in s:
                stickCount[-1][c] = 1 + stickCount[-1].get(c, 0)

        dp = {}

        def dfs(t, stick):
            if t in dp:
                return dp[t]
            res = 1 if stick else 0
            remainT = ""
            for c in t:
                if c in stick and stick[c] > 0:
                    stick[c] -= 1
                else:
                    remainT += c
            if remainT:
                used = float("inf")
                for s in stickCount:
                    if remainT[0] not in s:
                        continue
                    used = min(used, dfs(remainT, s.copy()))
                dp[remainT] = used
                res += used
            return res

        res = dfs(target, {})
        return res if res != float("inf") else -1
```

```java
public class Solution {
    private List<Map<Character, Integer>> stickCount;
    private Map<String, Integer> dp;

    public int minStickers(String[] stickers, String target) {
        stickCount = new ArrayList<>();
        dp = new HashMap<>();

        for (String s : stickers) {
            Map<Character, Integer> countMap = new HashMap<>();
            for (char c : s.toCharArray()) {
                countMap.put(c, countMap.getOrDefault(c, 0) + 1);
            }
            stickCount.add(countMap);
        }

        int res = dfs(target, new HashMap<>());
        return res == Integer.MAX_VALUE ? -1 : res;
    }

    private int dfs(String t, Map<Character, Integer> stick) {
        if (t.isEmpty()) return 0;
        if (dp.containsKey(t)) return dp.get(t);

        int res = stick.isEmpty() ? 0 : 1;
        StringBuilder remainT = new StringBuilder();

        for (char c : t.toCharArray()) {
            if (stick.containsKey(c) && stick.get(c) > 0) {
                stick.put(c, stick.get(c) - 1);
            } else {
                remainT.append(c);
            }
        }

        if (remainT.length() > 0) {
            int used = Integer.MAX_VALUE;
            for (Map<Character, Integer> s : stickCount) {
                if (!s.containsKey(remainT.charAt(0))) continue;
                int curr = dfs(remainT.toString(), new HashMap<>(s));
                if (curr != Integer.MAX_VALUE) {
                    used = Math.min(used, curr);
                }
            }
            dp.put(remainT.toString(), used);
            if (used != Integer.MAX_VALUE && res != Integer.MAX_VALUE) {
                res += used;
            } else {
                res = Integer.MAX_VALUE;
            }
        }

        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} stickers
   * @param {string} target
   * @return {number}
   */
  minStickers(stickers: string[], target: string): number {
    const stickCount: Map<string, number>[] = [];
    const dp = new Map<string, number>();

    for (const s of stickers) {
      const countMap = new Map<string, number>();
      for (const c of s) {
        countMap.set(c, (countMap.get(c) || 0) + 1);
      }
      stickCount.push(countMap);
    }

    const dfs = (t: string, stick: Map<string, number>): number => {
      if (t === '') return 0;
      if (dp.has(t)) return dp.get(t)!;

      let res = stick.size === 0 ? 0 : 1;
      let remainT = '';

      for (const c of t) {
        if (stick.has(c) && stick.get(c)! > 0) {
          stick.set(c, stick.get(c)! - 1);
        } else {
          remainT += c;
        }
      }

      if (remainT.length > 0) {
        let used = Infinity;
        for (const s of stickCount) {
          if (!s.has(remainT[0])) continue;
          const newStick = new Map(s);
          const curr = dfs(remainT, newStick);
          used = Math.min(used, curr);
        }
        dp.set(remainT, used);
        if (used !== Infinity && res !== Infinity) {
          res += used;
        } else {
          res = Infinity;
        }
      }

      return res;
    };

    const res = dfs(target, new Map());
    return res === Infinity ? -1 : res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * k *2 ^ n)$
- Space complexity: $O(m * k + 2 ^ n)$

> Where $n$ is the length of the target string, $m$ is the number of stickers and $k$ is the average length of each sticker.

## 2. Dynamic Programming (Top-Down) - II

### Intuition

This approach improves on the previous one by sorting the target string. When we sort the target, strings with the same character composition map to the same state, reducing the number of unique states. Instead of tracking the exact order of remaining characters, we only care about which characters and how many of each are needed.

### Algorithm

1. Sort the target string to normalize character order.
2. Create frequency maps for each sticker.
3. Use memoization with the sorted remaining string as the key.
4. For each recursive call, build a frequency map of the current target.
5. Try each sticker containing the first character. Subtract sticker characters from target frequency and build the remaining string.
6. Sort the remaining string and recurse.
7. Return `1` plus the minimum result from all valid sticker choices.

::tabs-start

```python
class Solution:
    def minStickers(self, stickers: List[str], target: str) -> int:
        tmp = [c for c in target]
        target = ''.join(sorted(tmp))
        stickCount = []
        for s in stickers:
            stickCount.append(Counter(s))

        dp = {}
        dp[""] = 0

        def dfs(t):
            if t in dp:
                return dp[t]

            tarMp = Counter(t)
            res = float("inf")
            for s in stickCount:
                if t[0] not in s:
                    continue
                remainT = []
                for c in tarMp:
                    if tarMp[c] > s[c]:
                        remainT.extend([c] * (tarMp[c] - s[c]))

                remainT = ''.join(sorted(remainT))
                res = min(res, 1 + dfs(remainT))

            dp[t] = res
            return res

        ans = dfs(target)
        return -1 if ans == float("inf") else ans
```

```java
public class Solution {
    private Map<String, Integer> dp = new HashMap<>();
    private List<Map<Character, Integer>> stickCount = new ArrayList<>();

    public int minStickers(String[] stickers, String target) {
        dp.put("", 0);
        for (String s : stickers) {
            Map<Character, Integer> counter = new HashMap<>();
            for (char c : s.toCharArray()) {
                counter.put(c, counter.getOrDefault(c, 0) + 1);
            }
            stickCount.add(counter);
        }
        char[] targetArray = target.toCharArray();
        Arrays.sort(targetArray);
        target = new String(targetArray);

        int ans = dfs(target);
        return ans == Integer.MAX_VALUE ? -1 : ans;
    }

    private int dfs(String t) {
        if (dp.containsKey(t)) {
            return dp.get(t);
        }

        Map<Character, Integer> tarMp = new HashMap<>();
        for (char c : t.toCharArray()) {
            tarMp.put(c, tarMp.getOrDefault(c, 0) + 1);
        }

        int res = Integer.MAX_VALUE;
        for (Map<Character, Integer> s : stickCount) {
            if (!s.containsKey(t.charAt(0))) {
                continue;
            }

            StringBuilder remainT = new StringBuilder();
            for (Map.Entry<Character, Integer> entry : tarMp.entrySet()) {
                char c = entry.getKey();
                int need = entry.getValue() - s.getOrDefault(c, 0);
                for (int i = 0; i < Math.max(0, need); i++) {
                    remainT.append(c);
                }
            }
            char[] remainArray = remainT.toString().toCharArray();
            Arrays.sort(remainArray);
            int cur = dfs(new String(remainArray));
            if (cur == Integer.MAX_VALUE) cur--;
            res = Math.min(res, 1 + cur);
        }

        dp.put(t, res);
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} stickers
   * @param {string} target
   * @return {number}
   */
  minStickers(stickers: string[], target: string): number {
    const dp: { [key: string]: number } = { '': 0 };
    const stickCount = stickers.map((s) => {
      const counter: { [key: string]: number } = {};
      for (const c of s) {
        counter[c] = (counter[c] || 0) + 1;
      }
      return counter;
    });

    const dfs = (t: string): number => {
      if (dp[t] !== undefined) return dp[t];

      const tarMp: { [key: string]: number } = {};
      for (const c of t) {
        tarMp[c] = (tarMp[c] || 0) + 1;
      }

      let res = Infinity;
      for (const s of stickCount) {
        if (!s[t[0]]) continue;

        let remainT: string[] = [];
        for (const [c, count] of Object.entries(tarMp)) {
          let need = count - (s[c] || 0);
          while (need > 0) {
            remainT.push(c);
            need--;
          }
        }

        const remainStr = remainT.sort().join('');
        res = Math.min(res, 1 + dfs(remainStr));
      }

      dp[t] = res;
      return res;
    };

    const ans = dfs(target.split('').sort().join(''));
    return ans === Infinity ? -1 : ans;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * k *2 ^ n)$
- Space complexity: $O(m * k + 2 ^ n)$

> Where $n$ is the length of the target string, $m$ is the number of stickers and $k$ is the average length of each sticker.

## 3. Dynamic Programming (Bottom-Up)

### Intuition

We can represent the state as a bitmask where each bit indicates whether a character in the target has been covered. Starting from state `0` (no characters covered), we iterate through all states and for each sticker, compute which new state we can reach. This bottom-up approach systematically explores all possible ways to build the target.

### Algorithm

1. Initialize a DP array of size `2^n` (where `n` is target length), all set to `-1` except `dp[0] = 0`.
2. Iterate through all states from `0` to `2^n - 1`.
3. For each reachable state (`dp[t] != -1`), try applying each sticker.
4. For each sticker, compute the next state by marking which target characters get covered.
5. Update `dp[nextState]` to be the minimum of its current value and `dp[t] + 1`.
6. Return `dp[2^n - 1]`, which represents all characters covered.

::tabs-start

```python
class Solution:
    def minStickers(self, stickers: List[str], target: str) -> int:
        n = len(target)
        N = 1 << n
        dp = [-1] * N
        dp[0] = 0

        for t in range(N):
            if dp[t] == -1:
                continue
            for s in stickers:
                nextT = t
                for c in s:
                    for i in range(n):
                        if target[i] == c and not ((nextT >> i) & 1):
                            nextT |= 1 << i
                            break
                if dp[nextT] == -1 or dp[nextT] > dp[t] + 1:
                    dp[nextT] = dp[t] + 1
        return dp[N - 1]
```

```java
public class Solution {
    public int minStickers(String[] stickers, String target) {
        int n = target.length();
        int N = 1 << n;
        int[] dp = new int[N];
        Arrays.fill(dp, -1);
        dp[0] = 0;

        for (int t = 0; t < N; t++) {
            if (dp[t] == -1) continue;
            for (String s : stickers) {
                int nextT = t;
                for (char c : s.toCharArray()) {
                    for (int i = 0; i < n; i++) {
                        if (target.charAt(i) == c && ((nextT >> i) & 1) == 0) {
                            nextT |= 1 << i;
                            break;
                        }
                    }
                }
                if (dp[nextT] == -1 || dp[nextT] > dp[t] + 1) {
                    dp[nextT] = dp[t] + 1;
                }
            }
        }

        return dp[N - 1];
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} stickers
   * @param {string} target
   * @return {number}
   */
  minStickers(stickers: string[], target: string): number {
    const n = target.length;
    const N = 1 << n;
    const dp: number[] = Array(N).fill(-1);
    dp[0] = 0;

    for (let t = 0; t < N; t++) {
      if (dp[t] === -1) continue;
      for (let s of stickers) {
        let nextT = t;
        for (let c of s) {
          for (let i = 0; i < n; i++) {
            if (target[i] === c && ((nextT >> i) & 1) === 0) {
              nextT |= 1 << i;
              break;
            }
          }
        }
        if (dp[nextT] === -1 || dp[nextT] > dp[t] + 1) {
          dp[nextT] = dp[t] + 1;
        }
      }
    }

    return dp[N - 1];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m * k *2 ^ n)$
- Space complexity: $O(2 ^ n)$

> Where $n$ is the length of the target string, $m$ is the number of stickers and $k$ is the average length of each sticker.

## Common Pitfalls

### Forgetting That Stickers Can Be Reused

A common mistake is treating each sticker as a one-time use item. The problem explicitly states that stickers can be used infinitely many times. Your solution must allow revisiting the same sticker multiple times to cover repeated characters in the target.

### Inefficient State Representation

Using the raw target string as the memoization key without normalization leads to redundant computation. Two different orderings of remaining characters (e.g., "abc" and "bac") represent the same problem state. Sorting the remaining string or using character frequency counts as the key significantly reduces the state space.

### Not Pruning Useless Stickers

Trying every sticker at each step without filtering wastes time. If a sticker does not contain the first remaining character of the target, it cannot make progress toward completion. Always check that a sticker can contribute before recursing with it.

### Incorrect Handling of the Impossible Case

Failing to detect when the target cannot be spelled leads to incorrect results or infinite loops. Before starting, verify that every character in the target appears in at least one sticker. During recursion, properly propagate infinity values when no valid solution exists for a subproblem.

### Mutating Shared Data Structures

Modifying the sticker's character count map in place without creating a copy causes incorrect results across recursive branches. Always work with a fresh copy of the frequency map when simulating the use of a sticker to avoid corrupting state for sibling recursive calls.
