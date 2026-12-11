## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Recursion** - Understanding recursive calls and building results through multiple levels
- **Backtracking** - Exploring all branches of a decision tree and building combinations step by step
- **Hash Maps/Dictionaries** - Mapping keys (digits) to values (corresponding letters)
- **String Manipulation** - Concatenating characters to build strings

## 1. Backtracking

### Intuition

Each digit maps to a set of characters (like on a phone keypad).  
The task is to **choose one character per digit**, in order, and generate **all possible combinations**.

Think of it as building a string **step by step**:

- At index `i`, pick **one character** from the mapping of `digits[i]`
- Move to the next digit
- When the length of the built string equals the number of digits, we have formed **one valid combination**

This is a classic **decision tree** problem:

- Each level - one digit
- Each branch - one possible character for that digit

Backtracking lets us explore all branches efficiently.

### Algorithm

1. If the input string is empty, return an empty list.
2. Create a mapping from digits (`2-9`) to their corresponding letters.
3. Use a recursive function `backtrack(index, currentString)`:
   - If `currentString` length equals the number of digits:
     - Add it to the result.
     - Return.
   - Otherwise:
     - For each character mapped from `digits[index]`:
       - Append the character to `currentString`
       - Recurse to the next index.
4. Start backtracking from index `0` with an empty string.
5. Return all collected combinations.

::tabs-start

```python
class Solution:
    def letterCombinations(self, digits: str) -> List[str]:
        res = []
        digitToChar = {
            "2": "abc",
            "3": "def",
            "4": "ghi",
            "5": "jkl",
            "6": "mno",
            "7": "qprs",
            "8": "tuv",
            "9": "wxyz",
        }

        def backtrack(i, curStr):
            if len(curStr) == len(digits):
                res.append(curStr)
                return
            for c in digitToChar[digits[i]]:
                backtrack(i + 1, curStr + c)

        if digits:
            backtrack(0, "")

        return res
```

```java
public class Solution {

    private List<String> res = new ArrayList<>();
    private String[] digitToChar = {
        "", "", "abc", "def", "ghi", "jkl", "mno", "qprs", "tuv", "wxyz"
    };

    public List<String> letterCombinations(String digits) {
        if (digits.isEmpty()) return res;
        backtrack(0, "", digits);
        return res;
    }

    private void backtrack(int i, String curStr, String digits) {
        if (curStr.length() == digits.length()) {
            res.add(curStr);
            return;
        }
        String chars = digitToChar[digits.charAt(i) - '0'];
        for (char c : chars.toCharArray()) {
            backtrack(i + 1, curStr + c, digits);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} digits
   * @return {string[]}
   */
  letterCombinations(digits: string): string[] {
    let res: string[] = [];
    if (digits.length === 0) return res;
    const digitToChar: { [key: string]: string } = {
      2: 'abc',
      3: 'def',
      4: 'ghi',
      5: 'jkl',
      6: 'mno',
      7: 'qprs',
      8: 'tuv',
      9: 'wxyz',
    };

    const backtrack = (i: number, curStr: string): void => {
      if (curStr.length === digits.length) {
        res.push(curStr);
        return;
      }
      for (const c of digitToChar[digits[i]]) {
        backtrack(i + 1, curStr + c);
      }
    };
    backtrack(0, '');
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * 4 ^ n)$
- Space complexity:
  - $O(n)$ extra space.
  - $O(n * 4 ^ n)$ space for the output list.

## 2. Iteration

### Intuition

Instead of using recursion, we **build combinations level by level**.

Start with an empty string.
For each digit:

- Take all combinations built so far
- Append every possible character mapped to the current digit
- This creates a new list of combinations

This is similar to **BFS / level-wise expansion**:

- Each digit adds a new "layer" of characters
- Combinations grow step by step until all digits are processed

### Algorithm

1. If the input string is empty, return an empty list.
2. Initialize the result list with one empty string: `[""]`.
3. Create a digit-to-characters mapping (phone keypad).
4. For each digit in the input:
   - Create a temporary list.
   - For every existing string in the result:
     - Append each possible character of the current digit.
     - Store the new strings in the temporary list.
   - Replace the result list with the temporary list.
5. After processing all digits, return the result list.

::tabs-start

```python
class Solution:
    def letterCombinations(self, digits: str) -> List[str]:
        if not digits:
            return []

        res = [""]
        digitToChar = {
            "2": "abc",
            "3": "def",
            "4": "ghi",
            "5": "jkl",
            "6": "mno",
            "7": "qprs",
            "8": "tuv",
            "9": "wxyz",
        }

        for digit in digits:
            tmp = []
            for curStr in res:
                for c in digitToChar[digit]:
                    tmp.append(curStr + c)
            res = tmp
        return res
```

```java
public class Solution {

    public List<String> letterCombinations(String digits) {
        if (digits.isEmpty()) return new ArrayList<>();

        List<String> res = new ArrayList<>();
        res.add("");
        String[] digitToChar = {
            "", "", "abc", "def", "ghi", "jkl",
            "mno", "qprs", "tuv", "wxyz"
        };

        for (char digit : digits.toCharArray()) {
            List<String> tmp = new ArrayList<>();
            for (String curStr : res) {
                for (char c : digitToChar[digit - '0'].toCharArray()) {
                    tmp.add(curStr + c);
                }
            }
            res = tmp;
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} digits
   * @return {string[]}
   */
  letterCombinations(digits: string): string[] {
    if (digits.length === 0) return [];

    let res: string[] = [''];
    const digitToChar: { [key: string]: string } = {
      2: 'abc',
      3: 'def',
      4: 'ghi',
      5: 'jkl',
      6: 'mno',
      7: 'qprs',
      8: 'tuv',
      9: 'wxyz',
    };

    for (const digit of digits) {
      const tmp: string[] = [];
      for (const curStr of res) {
        for (const c of digitToChar[digit]) {
          tmp.push(curStr + c);
        }
      }
      res = tmp;
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * 4 ^ n)$
- Space complexity:
  - $O(n)$ extra space.
  - $O(n * 4 ^ n)$ space for the output list.

## Common Pitfalls

### Not Handling Empty Input

When `digits` is empty, returning `[""]` (list with empty string) is wrong. The correct answer is `[]` (empty list) since there are no combinations to form.

```python
# Wrong: returns list with empty string
if not digits:
    return [""]
# Correct: return empty list
if not digits:
    return []
```

### Incorrect Digit-to-Letter Mapping

Digit `7` maps to `"pqrs"` (4 letters) and digit `9` maps to `"wxyz"` (4 letters), not 3 letters each. Using `"qprs"` instead of `"pqrs"` for digit 7 produces wrong orderings.

### Off-by-One in Digit Indexing

When using an array for digit mapping, digits `0` and `1` have no letters. Forgetting this offset or incorrectly computing `digit - '0'` leads to index errors or wrong character mappings.

```java
// digitToChar[0] and digitToChar[1] should be empty
String[] digitToChar = {"", "", "abc", "def", ...};
// Access with: digitToChar[digit - '0']
```
