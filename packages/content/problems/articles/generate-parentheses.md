## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Recursion** - Building solutions through recursive function calls
- **Backtracking** - Exploring solution paths and undoing choices when they lead to invalid states
- **Dynamic Programming** - Building larger solutions from smaller subproblems
- **String Manipulation** - Building and validating strings character by character

## 1. Brute Force

### Intuition

Generate **all** strings of length `2n` using only `'('` and `')'`.
Most will be invalid, so for each completed string we **validate** it:

- Keep a `balance` (opens count).
- `'('` increases `balance`, `')'` decreases it.
- If `balance` ever becomes negative, there are too many `)` early, which is invalid.
- At the end, `balance` must be `0`, meaning all opens are closed.

### Algorithm

1. Use DFS to build a string `s`.
2. If `len(s) == 2n`, check if `s` is valid using the balance rule:
   - If valid, add to result.
3. Otherwise, branch:
   - Try adding `'('`.
   - Try adding `')'`.
4. Return the collected results.

::tabs-start

```python
class Solution:
    def generateParenthesis(self, n: int) -> List[str]:
        res = []

        def valid(s: str):
            open = 0
            for c in s:
                open += 1 if c == '(' else -1
                if open < 0:
                    return False
            return not open

        def dfs(s: str):
            if n * 2 == len(s):
                if valid(s):
                    res.append(s)
                return

            dfs(s + '(')
            dfs(s + ')')

        dfs("")
        return res
```

```java
public class Solution {
    public boolean valid(String s) {
        int open = 0;
        for (char c : s.toCharArray()) {
            open += c == '(' ? 1 : -1;
            if (open < 0) return false;
        }
        return open == 0;
    }

    void dfs(String s, List<String> res, int n) {
        if (n * 2 == s.length()) {
            if (valid(s)) res.add(s);
            return;
        }
        dfs(s + '(', res, n);
        dfs(s + ')', res, n);
    }

    public List<String> generateParenthesis(int n) {
        List<String> res = new ArrayList<>();
        dfs("", res, n);
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @return {boolean}
   */
  valid(s: string): boolean {
    let open = 0;
    for (const c of s) {
      open += c === '(' ? 1 : -1;
      if (open < 0) return false;
    }
    return open === 0;
  }

  /**
   * @param {string} s
   * @param {string[]}
   * @param {number} n
   */
  dfs(s: string, res: string[], n: number): void {
    if (s.length === 2 * n) {
      if (this.valid(s)) res.push(s);
      return;
    }
    this.dfs(s + '(', res, n);
    this.dfs(s + ')', res, n);
  }

  /**
   * @param {number} n
   * @return {string[]}
   */
  generateParenthesis(n: number): string[] {
    const res: string[] = [];
    this.dfs('', res, n);
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(2 ^ {2n} * n)$
- Space complexity: $O(2 ^ {2n} * n)$

## 2. Backtracking

### Intuition

Instead of generating **all** strings and then checking validity, we **build only valid strings**.

Key rules for valid parentheses:

- You can add `'('` **only if** you still have openings left (`open < n`).
- You can add `')'` **only if** it won't break validity (`close < open`).
- A string is complete and valid **only when** `open == close == n`.

So at every step, we make **safe choices only**, which avoids invalid paths early.

### Algorithm

1. Start with an empty string.
2. Track:
   - `open` - number of `'('` used.
   - `close` - number of `')'` used.
3. If `open == close == n`, add the built string to the result.
4. If `open < n`, add `'('` and recurse.
5. If `close < open`, add `')'` and recurse.
6. Backtrack after each choice.

::tabs-start

```python
class Solution:
    def generateParenthesis(self, n: int) -> List[str]:
        stack = []
        res = []

        def backtrack(openN, closedN):
            if openN == closedN == n:
                res.append("".join(stack))
                return

            if openN < n:
                stack.append("(")
                backtrack(openN + 1, closedN)
                stack.pop()
            if closedN < openN:
                stack.append(")")
                backtrack(openN, closedN + 1)
                stack.pop()

        backtrack(0, 0)
        return res
```

```java
public class Solution {
    private void backtrack(int openN, int closedN, int n, List<String> res, StringBuilder stack) {
        if (openN == closedN && openN == n) {
            res.add(stack.toString());
            return;
        }

        if (openN < n) {
            stack.append('(');
            backtrack(openN + 1, closedN, n, res, stack);
            stack.deleteCharAt(stack.length() - 1);
        }
        if (closedN < openN) {
            stack.append(')');
            backtrack(openN, closedN + 1, n, res, stack);
            stack.deleteCharAt(stack.length() - 1);
        }
    }

    public List<String> generateParenthesis(int n) {
        List<String> res = new ArrayList<>();
        StringBuilder stack = new StringBuilder();
        backtrack(0, 0, n, res, stack);
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} openN
   * @param {number} closeN
   * @param {number} n
   * @param {string[]} res
   * @param {string} stack
   */
  backtrack(openN: number, closedN: number, n: number, res: string[], stack: string): void {
    if (openN === closedN && openN === n) {
      res.push(stack);
      return;
    }

    if (openN < n) {
      this.backtrack(openN + 1, closedN, n, res, stack + '(');
    }
    if (closedN < openN) {
      this.backtrack(openN, closedN + 1, n, res, stack + ')');
    }
  }

  /**
   * @param {number} n
   * @return {string[]}
   */
  generateParenthesis(n: number): string[] {
    const res: string[] = [];
    this.backtrack(0, 0, n, res, '');
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\frac{4^n}{\sqrt{n}})$
- Space complexity: $O(n)$

## 3. Dynamic Programming

### Intuition

A valid parentheses string can be **built from smaller valid strings**.

Think of this pattern: `( left ) right`

- `left` is a valid parentheses string with `i` pairs.
- `right` is a valid parentheses string with `k - i - 1` pairs.
- Wrapping `left` with `()` guarantees balance.
- Appending `right` keeps the string valid.

So, every valid result for `k` pairs is formed by **combining smaller answers**.

### Algorithm

1. Let `dp[x]` store **all valid parentheses strings with `x` pairs**.
2. Base case:
   - `dp[0] = [""]` (empty string).
3. For each `k` from `1` to `n`:
   - Try all splits `i` from `0` to `k-1`.
   - Combine:

     ```
     "(" + dp[i] + ")" + dp[k - i - 1]
     ```

4. Store all combinations in `dp[k]`.
5. Return `dp[n]`.

::tabs-start

```python
class Solution:
    def generateParenthesis(self, n):
        res = [[] for _ in range(n+1)]
        res[0] = [""]

        for k in range(n + 1):
            for i in range(k):
                for left in res[i]:
                    for right in res[k-i-1]:
                        res[k].append("(" + left + ")" + right)

        return res[-1]
```

```java
public class Solution {
    public List<String> generateParenthesis(int n) {
        List<List<String>> res = new ArrayList<>();
        for (int i = 0; i <= n; i++) {
            res.add(new ArrayList<>());
        }
        res.get(0).add("");

        for (int k = 0; k <= n; k++) {
            for (int i = 0; i < k; i++) {
                for (String left : res.get(i)) {
                    for (String right : res.get(k - i - 1)) {
                        res.get(k).add("(" + left + ")" + right);
                    }
                }
            }
        }

        return res.get(n);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @return {string[]}
   */
  generateParenthesis(n: number): string[] {
    const res: string[][] = Array.from({ length: n + 1 }, () => []);
    res[0] = [''];

    for (let k = 0; k <= n; k++) {
      for (let i = 0; i < k; i++) {
        for (const left of res[i]) {
          for (const right of res[k - i - 1]) {
            res[k].push('(' + left + ')' + right);
          }
        }
      }
    }

    return res[n];
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(\frac{4^n}{\sqrt{n}})$
- Space complexity: $O(n)$

## Common Pitfalls

### Using Wrong Condition for Adding Closing Parenthesis

The condition to add `)` is `close < open`, not `close < n`. Adding a closing parenthesis is only valid when there are unmatched opening parentheses. Using `close < n` would generate invalid strings like `())(()` where closing brackets appear before their matching opens.

### Forgetting to Backtrack When Using a Mutable Builder

When using a mutable structure like a list or StringBuilder to build the string, you must remove the last character after the recursive call returns. Forgetting to pop/remove leads to corrupted strings in subsequent branches. The immutable string concatenation approach avoids this issue but is less memory efficient.

### Misunderstanding the Base Case Condition

The base case should check `open == n && close == n`, not just `length == 2n`. While both conditions are mathematically equivalent for valid paths, explicitly checking both counters makes the logic clearer and helps catch bugs where invalid strings might reach length `2n` through incorrect branching conditions.
