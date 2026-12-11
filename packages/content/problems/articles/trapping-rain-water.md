## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Arrays** - Basic array traversal and element access
- **Prefix and Suffix Arrays** - Precomputing running maximums from both directions
- **Two Pointers** - Using left and right pointers that move toward each other based on conditions
- **Stack** - Using a monotonic stack to track indices and compute bounded regions

## 1. Brute Force

### Intuition

For each position, the water trapped above it depends on the **tallest bar to its left** and the **tallest bar to its right**.
If we know these two values, the water at index `i` is:

`min(leftMax, rightMax) - height[i]`

The brute-force method recomputes the left maximum and right maximum for every index by scanning the array each time.

### Algorithm

1. If the input list is empty, return `0`.
2. Let `n` be the length of the array and initialize `res = 0`.
3. For each index `i`:
   - Compute `leftMax` by scanning from index `0` to `i`.
   - Compute `rightMax` by scanning from index `i + 1` to the end.
   - Add `min(leftMax, rightMax) - height[i]` to `res`.
4. After processing all positions, return `res`.

::tabs-start

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        if not height:
            return 0
        n = len(height)
        res = 0

        for i in range(n):
            leftMax = rightMax = height[i]

            for j in range(i):
                leftMax = max(leftMax, height[j])
            for j in range(i + 1, n):
                rightMax = max(rightMax, height[j])

            res += min(leftMax, rightMax) - height[i]
        return res
```

```java
public class Solution {
    public int trap(int[] height) {
        if (height == null || height.length == 0) {
            return 0;
        }
        int n = height.length;
        int res = 0;

        for (int i = 0; i < n; i++) {
            int leftMax = height[i];
            int rightMax = height[i];

            for (int j = 0; j < i; j++) {
                leftMax = Math.max(leftMax, height[j]);
            }
            for (int j = i + 1; j < n; j++) {
                rightMax = Math.max(rightMax, height[j]);
            }

            res += Math.min(leftMax, rightMax) - height[i];
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} height
   * @return {number}
   */
  trap(height: number[]): number {
    if (!height.length) {
      return 0;
    }
    let n = height.length;
    let res = 0;

    for (let i = 0; i < n; i++) {
      let leftMax = height[i];
      let rightMax = height[i];

      for (let j = 0; j < i; j++) {
        leftMax = Math.max(leftMax, height[j]);
      }
      for (let j = i + 1; j < n; j++) {
        rightMax = Math.max(rightMax, height[j]);
      }

      res += Math.min(leftMax, rightMax) - height[i];
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(1)$

## 2. Prefix & Suffix Arrays

### Intuition

Instead of recomputing the tallest bar to the left and right for every index, we can precompute these values once.
We build two arrays:

- `leftMax[i]` = tallest bar from the start up to index `i`
- `rightMax[i]` = tallest bar from the end up to index `i`

Once we have these, the trapped water at position `i` is simply:

`min(leftMax[i], rightMax[i]) - height[i]`

This removes the repeated work from the brute-force approach and makes the solution more efficient and easier to understand.

### Algorithm

1. If the array is empty, return `0`.
2. Create two arrays:
   - `leftMax` of size `n`
   - `rightMax` of size `n`
3. Fill `leftMax`:
   - `leftMax[0] = height[0]`
   - For each `i` from `1` to `n - 1`,
     `leftMax[i] = max(leftMax[i - 1], height[i])`
4. Fill `rightMax`:
   - `rightMax[n - 1] = height[n - 1]`
   - For each `i` from `n - 2` down to `0`,
     `rightMax[i] = max(rightMax[i + 1], height[i])`
5. Compute trapped water:
   - For each index `i`, add `min(leftMax[i], rightMax[i]) - height[i]` to the result.
6. Return the total trapped water.

::tabs-start

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        n = len(height)
        if n == 0:
            return 0

        leftMax = [0] * n
        rightMax = [0] * n

        leftMax[0] = height[0]
        for i in range(1, n):
            leftMax[i] = max(leftMax[i - 1], height[i])

        rightMax[n - 1] = height[n - 1]
        for i in range(n - 2, -1, -1):
            rightMax[i] = max(rightMax[i + 1], height[i])

        res = 0
        for i in range(n):
            res += min(leftMax[i], rightMax[i]) - height[i]
        return res
```

```java
public class Solution {
    public int trap(int[] height) {
        int n = height.length;
        if (n == 0) {
            return 0;
        }

        int[] leftMax = new int[n];
        int[] rightMax = new int[n];

        leftMax[0] = height[0];
        for (int i = 1; i < n; i++) {
            leftMax[i] = Math.max(leftMax[i - 1], height[i]);
        }

        rightMax[n - 1] = height[n - 1];
        for (int i = n - 2; i >= 0; i--) {
            rightMax[i] = Math.max(rightMax[i + 1], height[i]);
        }

        int res = 0;
        for (int i = 0; i < n; i++) {
            res += Math.min(leftMax[i], rightMax[i]) - height[i];
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} height
   * @return {number}
   */
  trap(height: number[]): number {
    let n = height.length;
    if (n === 0) {
      return 0;
    }

    let leftMax: number[] = new Array(n).fill(0);
    let rightMax: number[] = new Array(n).fill(0);

    leftMax[0] = height[0];
    for (let i = 1; i < n; i++) {
      leftMax[i] = Math.max(leftMax[i - 1], height[i]);
    }

    rightMax[n - 1] = height[n - 1];
    for (let i = n - 2; i >= 0; i--) {
      rightMax[i] = Math.max(rightMax[i + 1], height[i]);
    }

    let res = 0;
    for (let i = 0; i < n; i++) {
      res += Math.min(leftMax[i], rightMax[i]) - height[i];
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Stack

### Intuition

The stack helps us find places where water can collect.
When we see a bar that is taller than the bar on top of the stack, it means we've found a **right wall** for a container.
The bar we pop is the **bottom**, and the new top of the stack becomes the **left wall**.
With a left wall, bottom, and right wall, we can calculate how much water fits in between.
We keep doing this as long as the current bar keeps forming valid containers.

### Algorithm

1. Create an empty stack and set `res = 0`.
2. Loop through each index `i`:
   - While the stack is not empty and `height[i]` is taller than the bar at the stack's top:
     - Pop the top index — that's the **bottom**.
     - If the stack is not empty:
       - Compute the trapped water between the new top (left wall) and the current bar (right wall).
       - Add it to `res`.
   - Push the current index onto the stack.
3. Return `res` after the loop finishes.

::tabs-start

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        if not height:
            return 0
        stack = []
        res = 0

        for i in range(len(height)):
            while stack and height[i] >= height[stack[-1]]:
                mid = height[stack.pop()]
                if stack:
                    right = height[i]
                    left = height[stack[-1]]
                    h = min(right, left) - mid
                    w = i - stack[-1] - 1
                    res += h * w
            stack.append(i)
        return res
```

```java
public class Solution {
    public int trap(int[] height) {
        if (height.length == 0) {
            return 0;
        }

        Stack<Integer> stack = new Stack<>();
        int res = 0;

        for (int i = 0; i < height.length; i++) {
            while (!stack.isEmpty() && height[i] >= height[stack.peek()]) {
                int mid = height[stack.pop()];
                if (!stack.isEmpty()) {
                    int right = height[i];
                    int left = height[stack.peek()];
                    int h = Math.min(right, left) - mid;
                    int w = i - stack.peek() - 1;
                    res += h * w;
                }
            }
            stack.push(i);
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} height
   * @return {number}
   */
  trap(height: number[]): number {
    if (height.length === 0) {
      return 0;
    }

    const stack: number[] = [];
    let res = 0;

    for (let i = 0; i < height.length; i++) {
      while (stack.length > 0 && height[i] >= height[stack[stack.length - 1]]) {
        const mid = height[stack.pop()!];
        if (stack.length > 0) {
          const right = height[i];
          const left = height[stack[stack.length - 1]];
          const h = Math.min(right, left) - mid;
          const w = i - stack[stack.length - 1] - 1;
          res += h * w;
        }
      }
      stack.push(i);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 4. Two Pointers

### Intuition

Water at any position depends on the **shorter** wall between the left and right sides.
So if the left wall is shorter, the right wall can't help us—water is limited by the left side.
That means we safely move the **left pointer** inward and calculate how much water can be trapped there.
Similarly, if the right wall is shorter, we move the **right pointer** left.

As we move the pointers, we keep track of the highest wall seen so far on each side (`leftMax` and `rightMax`).
The water at each position is simply:

`max wall on that side – height at that position`

### Algorithm

1. Set two pointers:
   - `l` at the start
   - `r` at the end
     Track `leftMax` and `rightMax` as the tallest walls seen.
2. While `l < r`:
   - If `leftMax < rightMax`:
     - Move `l` right.
     - Update `leftMax`.
     - Add `leftMax - height[l]` to the result.
   - Else:
     - Move `r` left.
     - Update `rightMax`.
     - Add `rightMax - height[r]` to the result.
3. Return the total trapped water.

::tabs-start

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        if not height:
            return 0

        l, r = 0, len(height) - 1
        leftMax, rightMax = height[l], height[r]
        res = 0
        while l < r:
            if leftMax < rightMax:
                l += 1
                leftMax = max(leftMax, height[l])
                res += leftMax - height[l]
            else:
                r -= 1
                rightMax = max(rightMax, height[r])
                res += rightMax - height[r]
        return res
```

```java
public class Solution {
    public int trap(int[] height) {
        if (height == null || height.length == 0) {
            return 0;
        }

        int l = 0, r = height.length - 1;
        int leftMax = height[l], rightMax = height[r];
        int res = 0;
        while (l < r) {
            if (leftMax < rightMax) {
                l++;
                leftMax = Math.max(leftMax, height[l]);
                res += leftMax - height[l];
            } else {
                r--;
                rightMax = Math.max(rightMax, height[r]);
                res += rightMax - height[r];
            }
        }
        return res;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} height
   * @return {number}
   */
  trap(height: number[]): number {
    if (!height || height.length === 0) {
      return 0;
    }

    let l = 0;
    let r = height.length - 1;
    let leftMax = height[l];
    let rightMax = height[r];
    let res = 0;
    while (l < r) {
      if (leftMax < rightMax) {
        l++;
        leftMax = Math.max(leftMax, height[l]);
        res += leftMax - height[l];
      } else {
        r--;
        rightMax = Math.max(rightMax, height[r]);
        res += rightMax - height[r];
      }
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## Common Pitfalls

### Calculating Water at Boundary Bars

The leftmost and rightmost bars can never hold water above them since there's no wall on one side to contain it. Including them in water calculations gives wrong results.

### Using Current Bar Height Instead of Max Heights

Water at each position depends on the minimum of the maximum heights to its left and right, minus the current height. Using the current bar's height in the max comparison instead of tracking running maximums is incorrect.

```python
# Wrong: comparing current height directly
water = min(height[l], height[r]) - height[i]
# Correct: use maximum heights seen so far
water = min(leftMax, rightMax) - height[i]
```

### Negative Water Values

When the current bar is taller than the limiting wall, the water calculation yields a negative value. This happens at peaks and should contribute zero water, not negative.

```python
# Wrong: can add negative water
res += leftMax - height[i]
# Correct: ensure non-negative
res += max(0, min(leftMax, rightMax) - height[i])
```

### Wrong Pointer Movement in Two Pointers

In the two-pointer approach, always move the pointer on the side with the smaller max height. Moving the wrong pointer breaks the invariant that the smaller side determines the water level.
