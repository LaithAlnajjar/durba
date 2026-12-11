## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Two Pointers** - Using pointers from both ends of a string to compare characters efficiently
- **String Manipulation** - Filtering characters, converting case, and reversing strings
- **Character Classification** - Identifying alphanumeric vs non-alphanumeric characters

## 1. Reverse String

### Intuition

To check if a string is a palindrome, we only care about letters and digits—everything else can be ignored.  
We can build a cleaned version of the string that contains only alphanumeric characters, all converted to lowercase for consistency.  
Once we have this cleaned string, the problem becomes very simple:  
a string is a palindrome if it is exactly the same as its reverse.

### Algorithm

1. Create an empty string `newStr`.
2. Loop through each character `c` in the input string:
   - If `c` is alphanumeric, convert it to lowercase and add it to `newStr`.
3. Compare `newStr` with its reverse (`newStr[::-1]`):
   - If they are equal, return `true`.
   - Otherwise, return `false`.

::tabs-start

```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        newStr = ''
        for c in s:
            if c.isalnum():
                newStr += c.lower()
        return newStr == newStr[::-1]
```

```java
public class Solution {
    public boolean isPalindrome(String s) {
        StringBuilder newStr = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (Character.isLetterOrDigit(c)) {
                newStr.append(Character.toLowerCase(c));
            }
        }
        return newStr.toString().equals(newStr.reverse().toString());
    }
}
```

```typescript
class Solution {
  /**
   * Check if a character is alphanumeric
   * @param {char} char
   * @return {boolean}
   */
  isAlphanumeric(char: string): boolean {
    return (
      (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z') || (char >= '0' && char <= '9')
    );
  }

  /**
   * @param {string} s
   * @return {boolean}
   */
  isPalindrome(s: string): boolean {
    let newStr = '';
    for (let c of s) {
      if (this.isAlphanumeric(c)) {
        newStr += c.toLowerCase();
      }
    }
    return newStr === newStr.split('').reverse().join('');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Two Pointers

### Intuition

Instead of building a new string, we can check the palindrome directly in-place using two pointers.  
One pointer starts at the beginning (`l`) and the other at the end (`r`).  
We move both pointers inward, skipping any characters that are not letters or digits.  
Whenever both pointers point to valid characters, we compare them in lowercase form.  
If at any point they differ, the string is not a palindrome.  
This method avoids extra space and keeps the logic simple and efficient.

### Algorithm

1. Initialize two pointers:
   - `l` at the start of the string,
   - `r` at the end of the string.
2. While `l` is less than `r`:
   - Move `l` forward until it points to an alphanumeric character.
   - Move `r` backward until it points to an alphanumeric character.
   - Compare the lowercase characters at `l` and `r`:
     - If they don't match, return `false`.
   - Move both pointers inward: `l += 1`, `r -= 1`.
3. If the loop finishes without mismatches, return `true`.

::tabs-start

```python
class Solution:
    def isPalindrome(self, s: str) -> bool:
        l, r = 0, len(s) - 1

        while l < r:
            while l < r and not self.alphaNum(s[l]):
                l += 1
            while r > l and not self.alphaNum(s[r]):
                r -= 1
            if s[l].lower() != s[r].lower():
                return False
            l, r = l + 1, r - 1
        return True

    def alphaNum(self, c):
        return (ord('A') <= ord(c) <= ord('Z') or
                ord('a') <= ord(c) <= ord('z') or
                ord('0') <= ord(c) <= ord('9'))
```

```java
public class Solution {
    public boolean isPalindrome(String s) {
        int l = 0, r = s.length() - 1;

        while (l < r) {
            while (l < r && !alphaNum(s.charAt(l))) {
                l++;
            }
            while (r > l && !alphaNum(s.charAt(r))) {
                r--;
            }
            if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) {
                return false;
            }
            l++; r--;
        }
        return true;
    }

    public boolean alphaNum(char c) {
        return (c >= 'A' && c <= 'Z' ||
                c >= 'a' && c <= 'z' ||
                c >= '0' && c <= '9');
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} s
   * @return {boolean}
   */
  isPalindrome(s: string): boolean {
    let l = 0,
      r = s.length - 1;

    while (l < r) {
      while (l < r && !this.alphaNum(s[l])) {
        l++;
      }
      while (r > l && !this.alphaNum(s[r])) {
        r--;
      }
      if (s[l].toLowerCase() !== s[r].toLowerCase()) {
        return false;
      }
      l++;
      r--;
    }
    return true;
  }

  /**
   * @param {char} c
   * @return {boolean}
   */
  alphaNum(c: string): boolean {
    return (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9');
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## Common Pitfalls

### Not Skipping Non-Alphanumeric Characters

The problem requires ignoring all characters that are not letters or digits. Forgetting to skip spaces, punctuation, and special characters will cause false negatives. For example, "A man, a plan, a canal: Panama" should be recognized as a palindrome, but including the spaces and punctuation in the comparison will incorrectly return false.

### Case Sensitivity

Letters must be compared in a case-insensitive manner. Comparing 'A' directly with 'a' will return false even though they should be treated as equal. Always convert both characters to the same case (lowercase or uppercase) before comparing.
