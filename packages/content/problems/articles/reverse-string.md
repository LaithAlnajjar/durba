## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Arrays** - Basic array indexing and iteration
- **Two Pointers** - Using pointers at opposite ends to traverse and modify data
- **In-place Modification** - Modifying data structures without using extra space

## 1. Array

### Intuition

The simplest approach is to build the reversed string in a separate array. We iterate through the original array from the end to the beginning, collecting characters in a new temporary array. Then we copy the reversed characters back to the original array. This works because reading backward gives us characters in reverse order.

### Algorithm

1. Create a temporary array `tmp` to store characters.
2. Iterate through the input array from the last index to the first using index `i`.
3. Append each character to `tmp`.
4. Copy all characters from `tmp` back to the original array `s`.

::tabs-start

```python
class Solution:
    def reverseString(self, s: List[str]) -> None:
        """
        Do not return anything, modify s in-place instead.
        """
        tmp = []
        for i in range(len(s) - 1, -1, -1):
            tmp.append(s[i])
        for i in range(len(s)):
            s[i] = tmp[i]
```

```java
public class Solution {
    public void reverseString(char[] s) {
        char[] tmp = new char[s.length];
        for (int i = s.length - 1, j = 0; i >= 0; i--, j++) {
            tmp[j] = s[i];
        }
        for (int i = 0; i < s.length; i++) {
            s[i] = tmp[i];
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[]} s
   * @return {void} Do not return anything, modify s in-place instead.
   */
  reverseString(s: string[]): void {
    const tmp: string[] = [];
    for (let i = s.length - 1; i >= 0; i--) {
      tmp.push(s[i]);
    }
    for (let i = 0; i < s.length; i++) {
      s[i] = tmp[i];
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Recursion

### Intuition

We can reverse a string recursively by thinking of it as swapping the outermost characters, then reversing the inner substring. If we have pointers at both ends (`l` and `r`), we first recurse to handle the inner portion, then swap the current pair on the way back up. This naturally reverses the array through the call stack.

### Algorithm

1. Define a recursive helper function `reverse(l, r)` where `l` is the left index and `r` is the right index.
2. Base case: if `l >= r`, return (nothing to swap).
3. Recurse on the inner portion: call `reverse(l + 1, r - 1)`.
4. After returning, swap `s[l]` and `s[r]`.
5. Start the recursion with `reverse(0, len(s) - 1)`.

::tabs-start

```python
class Solution:
    def reverseString(self, s: List[str]) -> None:
        """
        Do not return anything, modify s in-place instead.
        """
        def reverse(l, r):
            if l < r:
                reverse(l + 1, r - 1)
                s[l], s[r] = s[r], s[l]

        reverse(0, len(s) - 1)
```

```java
public class Solution {
    public void reverseString(char[] s) {
        reverse(s, 0, s.length - 1);
    }

    private void reverse(char[] s, int l, int r) {
        if (l < r) {
            reverse(s, l + 1, r - 1);
            char temp = s[l];
            s[l] = s[r];
            s[r] = temp;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[]} s
   * @return {void} Do not return anything, modify s in-place instead.
   */
  reverseString(s: string[]): void {
    const reverse = (l: number, r: number): void => {
      if (l < r) {
        reverse(l + 1, r - 1);
        [s[l], s[r]] = [s[r], s[l]];
      }
    };
    reverse(0, s.length - 1);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for recursion stack.

## 3. Stack

### Intuition

A stack follows Last-In-First-Out (LIFO) order, which is perfect for reversing. If we push all characters onto a `stack`, then pop them off one by one, we get the characters in reverse order. This exploits the stack's natural behavior to achieve the reversal.

### Algorithm

1. Create an empty `stack`.
2. Push every character from the input array `s` onto the stack.
3. Iterate through the array indices `i`, popping from the stack and writing each character back to `s`.
4. The array is now reversed in place.

::tabs-start

```python
class Solution:
    def reverseString(self, s: List[str]) -> None:
        """
        Do not return anything, modify s in-place instead.
        """
        stack = []
        for c in s:
            stack.append(c)
        i = 0
        while stack:
            s[i] = stack.pop()
            i += 1
```

```java
public class Solution {
    public void reverseString(char[] s) {
        Stack<Character> stack = new Stack<>();
        for (char c : s) {
            stack.push(c);
        }
        int i = 0;
        while (!stack.isEmpty()) {
            s[i++] = stack.pop();
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[]} s
   * @return {void} Do not return anything, modify s in-place instead.
   */
  reverseString(s: string[]): void {
    const stack: string[] = [];
    for (const c of s) {
      stack.push(c);
    }
    let i = 0;
    while (stack.length) {
      s[i++] = stack.pop()!;
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Built-In Function

### Intuition

Most programming languages provide a built-in method to reverse arrays or lists. These functions are typically optimized and handle the reversal in place efficiently. While this approach is the simplest to write, it hides the underlying algorithm.

### Algorithm

1. Call the language's built-in reverse function on the input array.
2. The array is modified in place.

::tabs-start

```python
class Solution:
    def reverseString(self, s: List[str]) -> None:
        """
        Do not return anything, modify s in-place instead.
        """
        s.reverse()
```

```java
public class Solution {
    public void reverseString(char[] s) {
        List<Character> list = new ArrayList<>();
        for (char c : s) {
            list.add(c);
        }
        Collections.reverse(list);

        for (int i = 0; i < s.length; i++) {
            s[i] = list.get(i);
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[]} s
   * @return {void} Do not return anything, modify s in-place instead.
   */
  reverseString(s: string[]): void {
    s.reverse();
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## 5. Two Pointers

### Intuition

The most efficient approach uses two pointers starting at opposite ends of the array. We swap the characters at these pointers, then move them toward each other. When the pointers meet or cross, every character has been swapped exactly once, and the array is reversed. This achieves O(1) space since we only swap in place.

### Algorithm

1. Initialize two pointers: `l` at index 0 and `r` at the last index.
2. While `l < r`:
   - Swap `s[l]` and `s[r]`.
   - Increment `l` and decrement `r`.
3. The array `s` is now reversed in place.

::tabs-start

```python
class Solution:
    def reverseString(self, s: List[str]) -> None:
        """
        Do not return anything, modify s in-place instead.
        """
        l, r = 0, len(s) - 1
        while l < r:
            s[l], s[r] = s[r], s[l]
            l += 1
            r -= 1
```

```java
public class Solution {
    public void reverseString(char[] s) {
        int l = 0, r = s.length - 1;
        while (l < r) {
            char temp = s[l];
            s[l] = s[r];
            s[r] = temp;
            l++;
            r--;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {character[]} s
   * @return {void} Do not return anything, modify s in-place instead.
   */
  reverseString(s: string[]): void {
    let l = 0,
      r = s.length - 1;
    while (l < r) {
      [s[l], s[r]] = [s[r], s[l]];
      l++;
      r--;
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## Common Pitfalls

### Using Incorrect Loop Termination Condition

When using two pointers, the loop should terminate when `l >= r`, not when `l > r`. Using `l != r` works for odd-length strings but is less intuitive. The condition `l < r` correctly handles both even and odd length arrays.

### Returning a New String Instead of Modifying In-Place

The problem requires modifying the input array in-place. A common mistake is creating a new reversed array or string and returning it, which violates the in-place requirement and uses unnecessary extra space.
