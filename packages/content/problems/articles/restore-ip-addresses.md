## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Backtracking** - Exploring all possible combinations by making choices and undoing them when they lead to invalid solutions
- **Recursion** - Breaking down the problem into smaller subproblems (placing one IP segment at a time)
- **String Manipulation** - Extracting and validating substrings for IP segment constraints

## 1. Backtracking

### Intuition

A valid IP address has exactly four segments, each containing 1 to 3 digits with a value between 0 and 255. Leading zeros are not allowed except for the segment "0" itself. Backtracking lets us explore all possible ways to place three dots in the string. At each step, we try taking 1, 2, or 3 characters for the current segment, validate it, and recurse for the remaining segments.

### Algorithm

1. If the string length exceeds 12, return an empty list (maximum valid length is 12 digits).
2. Define a recursive function that tracks the current position `i`, number of segments placed `dots`, and the IP being built `curIP`.
3. Base case: if 4 segments are placed and we have consumed the entire string, add the IP to results.
4. For each call, try segment lengths of 1, 2, and 3 characters starting at the current position.
5. Skip segments with leading zeros (unless the segment is just "0") and values >= 256.
6. Recurse with the next position, incremented segment count, and updated IP string.
7. Return all valid IP addresses found.

::tabs-start

```python
class Solution:
    def restoreIpAddresses(self, s: str) -> List[str]:
        res = []
        if len(s) > 12:
            return res

        def backtrack(i, dots, curIP):
            if dots == 4 and i == len(s):
                res.append(curIP[:-1])
                return
            if dots > 4:
                return

            for j in range(i, min(i + 3, len(s))):
                if i != j and s[i] == "0":
                    continue
                if int(s[i: j + 1]) < 256:
                    backtrack(j + 1, dots + 1, curIP + s[i: j + 1] + ".")

        backtrack(0, 0, "")
        return res
```

```java
public class Solution {
    public List<String> restoreIpAddresses(String s) {
        List<String> res = new ArrayList<>();
        if (s.length() > 12) return res;

        backtrack(0, 0, "", s, res);
        return res;
    }

    private void backtrack(int i, int dots, String curIP, String s, List<String> res) {
        if (dots == 4 && i == s.length()) {
            res.add(curIP.substring(0, curIP.length() - 1));
            return;
        }
        if (dots > 4) return;

        for (int j = i; j < Math.min(i + 3, s.length()); j++) {
            if (i != j && s.charAt(i) == '0') continue;
            if (Integer.parseInt(s.substring(i, j + 1)) < 256) {
                backtrack(j + 1, dots + 1, curIP + s.substring(i, j + 1) + ".", s, res);
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @return {string[]}
   */
  restoreIpAddresses(s: string): string[] {
    const res: string[] = [];
    if (s.length > 12) return res;

    const backtrack = (i: number, dots: number, curIP: string): void => {
      if (dots === 4 && i === s.length) {
        res.push(curIP.slice(0, -1));
        return;
      }
      if (dots > 4) return;

      for (let j = i; j < Math.min(i + 3, s.length); j++) {
        if (i !== j && s[i] === '0') continue;
        if (parseInt(s.slice(i, j + 1)) < 256) {
          backtrack(j + 1, dots + 1, curIP + s.slice(i, j + 1) + '.');
        }
      }
    };

    backtrack(0, 0, '');
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m ^ n * n)$
- Space complexity: $O(m * n)$

> Where $m$ is equals to $3$ as there are at most three digits in a valid segment and $n$ is equals to $4$ as there are four segments in a valid IP.

## 2. Iteration

### Intuition

Since there are exactly four segments and each can have 1, 2, or 3 characters, we can enumerate all 81 combinations (3^4) of segment lengths directly. For each combination, we check if the total length matches the input string and whether each resulting segment is valid. This avoids recursion overhead while still exploring all possibilities.

### Algorithm

1. If the string length exceeds 12, return an empty list.
2. Use four nested loops, each iterating from 1 to 3 (representing segment lengths `seg1`, `seg2`, `seg3`, `seg4`).
3. If the sum of all four segment lengths does not equal the string length, skip this combination.
4. Extract the four substrings based on the current segment lengths.
5. Validate each segment: no leading zeros (unless single digit) and value <= 255.
6. If all segments are valid, join them with dots and add to `res`.
7. Return all valid IP addresses found.

::tabs-start

```python
class Solution:
    def restoreIpAddresses(self, s: str) -> List[str]:
        res = []
        if len(s) > 12:
            return res

        def valid(num):
            return len(num) == 1 or (int(num) < 256 and num[0] != "0")

        def add(s1, s2, s3, s4):
            if s1 + s2 + s3 + s4 != len(s):
                return

            num1 = s[:s1]
            num2 = s[s1:s1+s2]
            num3 = s[s1+s2:s1+s2+s3]
            num4 = s[s1+s2+s3:]
            if valid(num1) and valid(num2) and valid(num3) and valid(num4):
                res.append(num1 + "." + num2 + "." + num3 + "." + num4)

        for seg1 in range(1, 4):
            for seg2 in range(1, 4):
                for seg3 in range(1, 4):
                    for seg4 in range(1, 4):
                        add(seg1, seg2, seg3, seg4)

        return res
```

```java
public class Solution {
    public List<String> restoreIpAddresses(String s) {
        List<String> res = new ArrayList<>();
        if (s.length() > 12) return res;

        for (int seg1 = 1; seg1 < 4; seg1++) {
            for (int seg2 = 1; seg2 < 4; seg2++) {
                for (int seg3 = 1; seg3 < 4; seg3++) {
                    for (int seg4 = 1; seg4 < 4; seg4++) {
                        if (seg1 + seg2 + seg3 + seg4 != s.length()) continue;

                        String num1 = s.substring(0, seg1);
                        String num2 = s.substring(seg1, seg1 + seg2);
                        String num3 = s.substring(seg1 + seg2, seg1 + seg2 + seg3);
                        String num4 = s.substring(seg1 + seg2 + seg3);

                        if (isValid(num1) && isValid(num2) && isValid(num3) && isValid(num4)) {
                            res.add(num1 + "." + num2 + "." + num3 + "." + num4);
                        }
                    }
                }
            }
        }
        return res;
    }

    private boolean isValid(String num) {
        if (num.length() > 1 && num.charAt(0) == '0') return false;
        int value = Integer.parseInt(num);
        return value <= 255;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @return {string[]}
   */
  restoreIpAddresses(s: string): string[] {
    const res: string[] = [];
    if (s.length > 12) return res;

    const isValid = (num: string): boolean => {
      if (num.length > 1 && num[0] === '0') return false;
      const value = parseInt(num, 10);
      return value <= 255;
    };

    for (let seg1 = 1; seg1 < 4; seg1++) {
      for (let seg2 = 1; seg2 < 4; seg2++) {
        for (let seg3 = 1; seg3 < 4; seg3++) {
          for (let seg4 = 1; seg4 < 4; seg4++) {
            if (seg1 + seg2 + seg3 + seg4 !== s.length) continue;

            const num1 = s.substring(0, seg1);
            const num2 = s.substring(seg1, seg1 + seg2);
            const num3 = s.substring(seg1 + seg2, seg1 + seg2 + seg3);
            const num4 = s.substring(seg1 + seg2 + seg3);

            if (isValid(num1) && isValid(num2) && isValid(num3) && isValid(num4)) {
              res.push(`${num1}.${num2}.${num3}.${num4}`);
            }
          }
        }
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m ^ n * n)$
- Space complexity: $O(m * n)$

> Where $m$ is equals to $3$ as there are at most three digits in a valid segment and $n$ is equals to $4$ as there are four segments in a valid IP.

## Common Pitfalls

### Allowing Leading Zeros in Multi-Digit Segments

Segments like "01" or "001" are invalid in IP addresses, but "0" alone is valid. The validation must specifically reject multi-digit segments that start with zero while accepting single-digit zeros.

### Missing the Upper Bound Check for Segment Values

Each segment must be at most 255. Forgetting to check this constraint or using `< 256` instead of `<= 255` can lead to subtle bugs, especially for three-digit segments like "256" which appear valid at first glance.

### Not Validating Total String Length Early

An IP address can have at most 12 digits (four segments of 3 digits each) and at least 4 digits (four segments of 1 digit each). Failing to check these bounds upfront leads to unnecessary computation on inputs that cannot possibly form valid IPs.
