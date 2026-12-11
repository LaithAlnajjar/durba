## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Stack Data Structure** - Essential for storing operands and applying operators in LIFO order
- **String Parsing** - Converting string tokens to integers and identifying operators
- **Basic Arithmetic Operations** - Handling addition, subtraction, multiplication, and integer division with truncation toward zero
- **Postfix Expression Evaluation** - Understanding that operators apply to the two most recent operands

## 1. Brute Force

### Intuition

Reverse Polish Notation (RPN) evaluates expressions without parentheses by applying each operator to the two most recent numbers.  
The brute-force idea is to repeatedly scan the list until we find an operator.  
When we do, we take the two numbers before it, compute the result, and replace all three tokens with the result.  
We continue compressing the list this way until only one value remains—the final answer.  
This approach works but is slow because we repeatedly rebuild and rescan the list.

### Algorithm

1. While more than one token exists:
   - Scan the list from left to right.
   - When an operator is found:
     - Take the two numbers immediately before it.
     - Apply the operator to compute a result.
     - Replace the pattern `[number, number, operator]` with the computed value.
     - Restart scanning.
2. When only one token is left, return it as the final result.

::tabs-start

```python
class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        while len(tokens) > 1:
            for i in range(len(tokens)):
                if tokens[i] in "+-*/":
                    a = int(tokens[i-2])
                    b = int(tokens[i-1])
                    if tokens[i] == '+':
                        result = a + b
                    elif tokens[i] == '-':
                        result = a - b
                    elif tokens[i] == '*':
                        result = a * b
                    elif tokens[i] == '/':
                        result = int(a / b)
                    tokens = tokens[:i-2] + [str(result)] + tokens[i+1:]
                    break
        return int(tokens[0])
```

```java
public class Solution {
    public int evalRPN(String[] tokens) {
        List<String> tokenList = new ArrayList<>(Arrays.asList(tokens));

        while (tokenList.size() > 1) {
            for (int i = 0; i < tokenList.size(); i++) {
                String token = tokenList.get(i);

                if ("+-*/".contains(token)) {
                    int a = Integer.parseInt(tokenList.get(i - 2));
                    int b = Integer.parseInt(tokenList.get(i - 1));
                    int result = 0;

                    if (token.equals("+")) {
                        result = a + b;
                    } else if (token.equals("-")) {
                        result = a - b;
                    } else if (token.equals("*")) {
                        result = a * b;
                    } else if (token.equals("/")) {
                        result = a / b;
                    }

                    tokenList.set(i - 2, String.valueOf(result));
                    tokenList.remove(i);
                    tokenList.remove(i - 1);
                    break;
                }
            }
        }
        return Integer.parseInt(tokenList.get(0));
    }
}
```

```typescript
class Solution {
  evalRPN(tokens: string[]): number {
    while (tokens.length > 1) {
      for (let i = 0; i < tokens.length; i++) {
        if ('+-*/'.includes(tokens[i])) {
          const a = parseInt(tokens[i - 2]);
          const b = parseInt(tokens[i - 1]);
          let result = 0;
          if (tokens[i] === '+') result = a + b;
          else if (tokens[i] === '-') result = a - b;
          else if (tokens[i] === '*') result = a * b;
          else if (tokens[i] === '/') result = Math.trunc(a / b);

          tokens.splice(i - 2, 3, result.toString());
          break;
        }
      }
    }
    return parseInt(tokens[0]);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 2. Doubly Linked List

### Intuition

In Reverse Polish Notation, every operator works on the two most recent numbers before it.  
A doubly linked list lets us move **both left and right** easily, so when we find an operator, we can quickly reach the two numbers before it.

The idea is:

- Build a doubly linked list of all tokens (numbers and operators).
- Walk through the list:
  - When we see an operator, we look at the previous two nodes (the two operands),
    compute the result, and **replace those three nodes** (`left`, `right`, `operator`)
    with a single node containing the result.
- We keep doing this until we've processed all operators and are left with just one value.

This behaves like the usual RPN evaluation but uses linked list navigation instead of a stack.

### Algorithm

1. Create a doubly linked list from the tokens in order.
2. Set a pointer `curr` to the head of the list.
3. While the list still needs evaluation:
   - If `curr` is an operator:
     - Let the two nodes before `curr` be the `left` and `right` operands.
     - Compute the result of `left (op) right`.
     - Replace the three nodes (`left`, `right`, `operator`) with a single node holding the result:
       - Relink the `prev` and `next` pointers around them.
       - Set `curr` to this result node.
   - Move `curr` to the next node and continue.
4. When only one node with a number remains, return its value as the final result.

::tabs-start

```python
class DoublyLinkedList:
    def __init__(self, val, next=None, prev=None):
        self.val = val
        self.next = next
        self.prev = prev

class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        head = DoublyLinkedList(tokens[0])
        curr = head

        for i in range(1, len(tokens)):
            curr.next = DoublyLinkedList(tokens[i], prev=curr)
            curr = curr.next

        while head is not None:
            if head.val in "+-*/":
                l = int(head.prev.prev.val)
                r = int(head.prev.val)
                if head.val == '+':
                    res = l + r
                elif head.val == '-':
                    res = l - r
                elif head.val == '*':
                    res = l * r
                else:
                    res = int(l / r)

                head.val = str(res)
                head.prev = head.prev.prev.prev
                if head.prev is not None:
                    head.prev.next = head

            ans = int(head.val)
            head = head.next

        return ans
```

```java
public class DoublyLinkedList {
    String val;
    DoublyLinkedList next;
    DoublyLinkedList prev;

    DoublyLinkedList(String val, DoublyLinkedList next, DoublyLinkedList prev) {
        this.val = val;
        this.next = next;
        this.prev = prev;
    }
}

public class Solution {
    public int evalRPN(String[] tokens) {
        DoublyLinkedList head = new DoublyLinkedList(tokens[0], null, null);
        DoublyLinkedList curr = head;

        for (int i = 1; i < tokens.length; i++) {
            curr.next = new DoublyLinkedList(tokens[i], null, curr);
            curr = curr.next;
        }

        int ans = 0;
        while (head != null) {
            if ("+-*/".contains(head.val)) {
                int l = Integer.parseInt(head.prev.prev.val);
                int r = Integer.parseInt(head.prev.val);
                int res = 0;
                if (head.val.equals("+")) {
                    res = l + r;
                } else if (head.val.equals("-")) {
                    res = l - r;
                } else if (head.val.equals("*")) {
                    res = l * r;
                } else {
                    res = l / r;
                }

                head.val = String.valueOf(res);
                head.prev = head.prev.prev.prev;
                if (head.prev != null) {
                    head.prev.next = head;
                }
            }

            ans = Integer.parseInt(head.val);
            head = head.next;
        }

        return ans;
    }
}
```

```typescript
class DoublyLinkedList {
  val: string;
  next: DoublyLinkedList | null;
  prev: DoublyLinkedList | null;

  constructor(
    val: string,
    next: DoublyLinkedList | null = null,
    prev: DoublyLinkedList | null = null,
  ) {
    this.val = val;
    this.next = next;
    this.prev = prev;
  }
}

class Solution {
  /**
   * @param {string[]} tokens
   * @return {number}
   */
  evalRPN(tokens: string[]): number {
    let head: DoublyLinkedList | null = new DoublyLinkedList(tokens[0]);
    let curr = head;

    for (let i = 1; i < tokens.length; i++) {
      curr.next = new DoublyLinkedList(tokens[i], null, curr);
      curr = curr.next;
    }

    let ans = 0;
    while (head !== null) {
      if ('+-*/'.includes(head.val)) {
        let l = parseInt(head.prev!.prev!.val);
        let r = parseInt(head.prev!.val);
        let res = 0;
        if (head.val === '+') {
          res = l + r;
        } else if (head.val === '-') {
          res = l - r;
        } else if (head.val === '*') {
          res = l * r;
        } else {
          res = Math.trunc(l / r);
        }

        head.val = res.toString();
        head.prev = head.prev!.prev!.prev;
        if (head.prev !== null) {
          head.prev.next = head;
        }
      }

      ans = parseInt(head.val);
      head = head.next;
    }

    return ans;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Recursion

### Intuition

Reverse Polish Notation works naturally with recursion because every operator applies to the **two most recent values** that come before it.  
If we process the expression from the end, every time we see:

- a **number** → it is simply returned as a value
- an **operator** → we recursively evaluate the two values that belong to it

This creates a natural evaluation tree:

- Each operator becomes a recursive call,
- Each number becomes a base case,
- And the final return value is the fully evaluated expression.

This approach is clean, elegant, and mirrors the structure of RPN itself.

### Algorithm

1. Start from the end of the token list.
2. Recursively:
   - Pop a token.
   - If it is a number, return it.
   - If it is an operator:
     - Recursively compute the `right` operand.
     - Recursively compute the `left` operand.
     - Apply the operator to both results.
     - Return the computed value.
3. The first completed call returns the final answer.

::tabs-start

```python
class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        def dfs():
            token = tokens.pop()
            if token not in "+-*/":
                return int(token)

            right = dfs()
            left = dfs()

            if token == '+':
                return left + right
            elif token == '-':
                return left - right
            elif token == '*':
                return left * right
            elif token == '/':
                return int(left / right)

        return dfs()
```

```java
public class Solution {
    public int evalRPN(String[] tokens) {
        List<String> tokenList = new ArrayList<>(Arrays.asList(tokens));
        return dfs(tokenList);
    }

    private int dfs(List<String> tokens) {
        String token = tokens.remove(tokens.size() - 1);

        if (!"+-*/".contains(token)) {
            return Integer.parseInt(token);
        }

        int right = dfs(tokens);
        int left = dfs(tokens);

        switch (token) {
            case "+":
                return left + right;
            case "-":
                return left - right;
            case "*":
                return left * right;
            case "/":
                return left / right;
        }

        return 0;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} tokens
   * @return {number}
   */
  evalRPN(tokens: string[]): number {
    /**
     * @return {number}
     */
    const dfs = (): number => {
      const token = tokens.pop()!;
      if (!'+-*/'.includes(token)) {
        return parseInt(token);
      }

      const right = dfs();
      const left = dfs();

      if (token === '+') {
        return left + right;
      } else if (token === '-') {
        return left - right;
      } else if (token === '*') {
        return left * right;
      } else {
        return Math.trunc(left / right);
      }
    };

    return dfs();
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Stack

### Intuition

A stack fits Reverse Polish Notation perfectly because the most recent numbers are always the ones used next.  
As we scan the tokens:

- When we see a **number**, we push it onto the stack.
- When we see an **operator**, we pop the top two numbers, apply the operation, and push the result back.

This way, the stack always holds the intermediate results, and the final remaining value is the answer.  
It is clean, efficient, and directly follows how RPN is meant to be evaluated.

### Algorithm

1. Create an empty stack.
2. For each token:
   - If it is a **number**, convert it to an integer and push it onto the stack.
   - If it is an **operator**:
     - Pop the top two numbers.
     - Apply the operator in the correct order.
     - Push the result back onto the stack.
3. After processing all tokens, the stack contains exactly one value — return it.

::tabs-start

```python
class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        stack = []
        for c in tokens:
            if c == "+":
                stack.append(stack.pop() + stack.pop())
            elif c == "-":
                a, b = stack.pop(), stack.pop()
                stack.append(b - a)
            elif c == "*":
                stack.append(stack.pop() * stack.pop())
            elif c == "/":
                a, b = stack.pop(), stack.pop()
                stack.append(int(float(b) / a))
            else:
                stack.append(int(c))
        return stack[0]
```

```java
class Solution {
    public int evalRPN(String[] tokens) {
        Stack<Integer> stack = new Stack<>();
        for (String c : tokens) {
            if (c.equals("+")) {
                stack.push(stack.pop() + stack.pop());
            } else if (c.equals("-")) {
                int a = stack.pop();
                int b = stack.pop();
                stack.push(b - a);
            } else if (c.equals("*")) {
                stack.push(stack.pop() * stack.pop());
            } else if (c.equals("/")) {
                int a = stack.pop();
                int b = stack.pop();
                stack.push(b / a);
            } else {
                stack.push(Integer.parseInt(c));
            }
        }
        return stack.pop();
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[]} tokens
   * @return {number}
   */
  evalRPN(tokens: string[]): number {
    const stack: number[] = [];
    for (const c of tokens) {
      if (c === '+') {
        stack.push(stack.pop()! + stack.pop()!);
      } else if (c === '-') {
        const a = stack.pop()!;
        const b = stack.pop()!;
        stack.push(b - a);
      } else if (c === '*') {
        stack.push(stack.pop()! * stack.pop()!);
      } else if (c === '/') {
        const a = stack.pop()!;
        const b = stack.pop()!;
        stack.push(Math.trunc(b / a));
      } else {
        stack.push(parseInt(c));
      }
    }
    return stack.pop()!;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Wrong Operand Order for Subtraction and Division

For subtraction and division, the order matters: the second-to-last operand is the left operand, and the last operand is the right operand. When you pop from a stack, the first pop gives you the right operand (b), and the second pop gives you the left operand (a). Computing `b - a` or `b / a` instead of `a - b` or `a / b` will produce incorrect results.

### Incorrect Integer Division Truncation

Division in RPN truncates toward zero, not toward negative infinity. In languages like Python 2 or when using floor division, `-7 / 2` gives `-4`, but the correct RPN result is `-3`. You must use truncation toward zero, such as `int(a / b)` in Python 3 or `Math.trunc()` in JavaScript.

### Treating Negative Numbers as Operators

Tokens like `"-3"` are valid negative numbers, not the subtraction operator followed by `"3"`. When checking if a token is an operator, you cannot simply check if the first character is `-`. Instead, check if the token equals exactly `"+"`, `"-"`, `"*"`, or `"/"`, or verify that the token has length 1 when it starts with an operator character.
