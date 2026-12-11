## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Stack Data Structure** - Operations like push, pop, and accessing the top element
- **String Parsing** - Converting string inputs to integers and handling special characters

## 1. Stack - I

### Intuition

A stack is perfect for this problem because each operation depends on the most recent scores. When we see `+`, we need the last two scores. When we see `D`, we need the last score. When we see `C`, we need to remove the last score. A stack gives us efficient access to these recent elements.

### Algorithm

1. Initialize an empty stack to store valid scores.
2. For each operation:
   - If it's `+`, add the sum of the top two elements to the stack.
   - If it's `D`, add double the top element to the stack.
   - If it's `C`, pop the top element.
   - Otherwise, it's a number, so push it onto the stack.
3. Return the sum of all elements in the stack.

::tabs-start

```python
class Solution:
    def calPoints(self, operations: List[str]) -> int:
        stack = []
        for op in operations:
            if op == "+":
                stack.append(stack[-1] + stack[-2])
            elif op == "D":
                stack.append(2 * stack[-1])
            elif op == "C":
                stack.pop()
            else:
                stack.append(int(op))
        return sum(stack)
```

```java
public class Solution {
    public int calPoints(String[] operations) {
        Stack<Integer> stack = new Stack<>();
        for (String op : operations) {
            if (op.equals("+")) {
                int top = stack.pop();
                int newTop = top + stack.peek();
                stack.push(top);
                stack.push(newTop);
            } else if (op.equals("D")) {
                stack.push(2 * stack.peek());
            } else if (op.equals("C")) {
                stack.pop();
            } else {
                stack.push(Integer.parseInt(op));
            }
        }
        int sum = 0;
        for (int score : stack) {
            sum += score;
        }
        return sum;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} operations
   * @return {number}
   */
  calPoints(operations: string[]): number {
    const stack: number[] = [];
    for (const op of operations) {
      if (op === '+') {
        const top = stack.pop()!;
        const newTop = top + stack[stack.length - 1];
        stack.push(top);
        stack.push(newTop);
      } else if (op === 'D') {
        stack.push(2 * stack[stack.length - 1]);
      } else if (op === 'C') {
        stack.pop();
      } else {
        stack.push(parseInt(op));
      }
    }
    return stack.reduce((a, b) => a + b, 0);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Stack - II

### Intuition

This approach is similar to the first one, but we maintain a running total as we process operations instead of computing the sum at the end. Whenever we add a score, we add it to our result. When we remove a score with `C`, we subtract it. This gives us the same answer but avoids a final pass through the stack.

### Algorithm

1. Initialize an empty stack and a result variable set to `0`.
2. For each operation:
   - If it's `+`, calculate the sum of the top two elements, push it, and add to result.
   - If it's `D`, calculate double the top element, push it, and add to result.
   - If it's `C`, pop the top element and subtract it from result.
   - Otherwise, parse the number, push it, and add to result.
3. Return the result.

::tabs-start

```python
class Solution:
    def calPoints(self, operations: List[str]) -> int:
        stack, res = [], 0
        for op in operations:
            if op == "+":
                res += stack[-1] + stack[-2]
                stack.append(stack[-1] + stack[-2])
            elif op == "D":
                res += (2 * stack[-1])
                stack.append(2 * stack[-1])
            elif op == "C":
                res -= stack.pop()
            else:
                res += int(op)
                stack.append(int(op))
        return res
```

```java
public class Solution {
    public int calPoints(String[] ops) {
        int res = 0;
        Stack<Integer> stack = new Stack<>();
        for (String op : ops) {
            if (op.equals("+")) {
                int top = stack.pop();
                int newTop = top + stack.peek();
                stack.push(top);
                stack.push(newTop);
                res += newTop;
            } else if (op.equals("D")) {
                stack.push(2 * stack.peek());
                res += stack.peek();
            } else if (op.equals("C")) {
                res -= stack.pop();
            } else {
                stack.push(Integer.parseInt(op));
                res += stack.peek();
            }
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} operations
   * @return {number}
   */
  calPoints(operations: string[]): number {
    const stack: number[] = [];
    let res = 0;
    for (const op of operations) {
      if (op === '+') {
        const top = stack.pop()!;
        const newTop = top + stack[stack.length - 1];
        stack.push(top);
        stack.push(newTop);
        res += newTop;
      } else if (op === 'D') {
        stack.push(2 * stack[stack.length - 1]);
        res += stack[stack.length - 1];
      } else if (op === 'C') {
        res -= stack.pop()!;
      } else {
        stack.push(parseInt(op));
        res += stack[stack.length - 1];
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Forgetting to Convert String to Integer

When the operation is a number, it comes as a string. Forgetting to parse it as an integer causes type errors or incorrect arithmetic.

```python
# Wrong: pushing string instead of integer
stack.append(op)  # op is "5", not 5
```

### Accessing Stack Elements in Wrong Order for "+"

The `+` operation requires adding the last two scores. When popping, the first pop gives the most recent score, and the second pop gives the one before it. Getting this order confused can lead to wrong results when the operation depends on position.
