## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting** - Sorting arrays of pairs/tuples by custom criteria
- **Stack** - Using a stack to track and merge elements based on conditions
- **Time-Distance Calculations** - Computing arrival times from position, speed, and target

## 1. Stack

### Intuition

Cars that start closer to the target are processed first.  
For each car, we compute the **time** it will take to reach the target.  
If a car behind reaches the target **no faster** than the car in front, it will eventually catch up and join the same fleet.  
So we only keep the car’s time if it forms a **new** fleet; otherwise, it merges with the previous one.  
Using a stack helps us easily compare each car’s time with the fleet ahead of it.

### Algorithm

1. Pair each car's position with its speed.
2. Sort the cars in descending order of position (closest to target first).
3. For each car:
   - Compute the time it takes to reach the target.
   - Push this time onto a stack.
   - If the new car’s time is **less than or equal** to the time before it,  
     it catches up and merges with that fleet → pop it from the stack.
4. The number of remaining times in the stack equals the number of fleets.
5. Return the stack size.

::tabs-start

```python
class Solution:
    def carFleet(self, target: int, position: List[int], speed: List[int]) -> int:
        pair = [(p, s) for p, s in zip(position, speed)]
        pair.sort(reverse=True)
        stack = []
        for p, s in pair:  # Reverse Sorted Order
            stack.append((target - p) / s)
            if len(stack) >= 2 and stack[-1] <= stack[-2]:
                stack.pop()
        return len(stack)
```

```java
public class Solution {
    public int carFleet(int target, int[] position, int[] speed) {
        int[][] pair = new int[position.length][2];
        for (int i = 0; i < position.length; i++) {
            pair[i][0] = position[i];
            pair[i][1] = speed[i];
        }
        Arrays.sort(pair, (a, b) -> Integer.compare(b[0], a[0]));
        Stack<Double> stack = new Stack<>();
        for (int[] p : pair) {
            stack.push((double) (target - p[0]) / p[1]);
            if (stack.size() >= 2 &&
                stack.peek() <= stack.get(stack.size() - 2))
            {
                stack.pop();
            }
        }
        return stack.size();
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} target
   * @param {number[]} position
   * @param {number[]} speed
   * @return {number}
   */
  carFleet(target: number, position: number[], speed: number[]): number {
    let pair = position.map((p, i) => [p, speed[i]]);
    pair.sort((a, b) => b[0] - a[0]);
    let stack: number[] = [];
    for (let [p, s] of pair) {
      stack.push((target - p) / s);
      if (stack.length >= 2 && stack[stack.length - 1] <= stack[stack.length - 2]) {
        stack.pop();
      }
    }
    return stack.length;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 2. Iteration

### Intuition

After sorting cars from closest to the target to farthest, we calculate how long each one needs to reach the target.  
A car forms a **new fleet** only if it takes **longer** than the fleet in front of it.  
If it takes the same time or less, it will eventually catch up and merge into that fleet.  
So instead of using a stack, we just keep track of the most recent fleet time.

### Algorithm

1. Pair each car’s position with its speed and sort descending by position.
2. Start with the first car forming the first fleet.
3. Keep track of the fleet's time (`prevTime`) - the time of the car closest to the target.
4. For each remaining car:
   - Compute its time to reach the target.
   - If this time is greater than `prevTime`, it cannot catch up and forms a new fleet.
     - Increase fleet count.
     - Update `prevTime` to this new time.
   - Otherwise, it merges with the existing fleet and do nothing.
5. Return the number of fleets.

::tabs-start

```python
class Solution:
    def carFleet(self, target: int, position: List[int], speed: List[int]) -> int:
        pair = [(p, s) for p, s in zip(position, speed)]
        pair.sort(reverse=True)

        fleets = 1
        prevTime = (target - pair[0][0]) / pair[0][1]
        for i in range(1, len(pair)):
            currCar = pair[i]
            currTime = (target - currCar[0]) / currCar[1]
            if currTime > prevTime:
                fleets += 1
                prevTime = currTime
        return fleets
```

```java
public class Solution {
    public int carFleet(int target, int[] position, int[] speed) {
        int n = position.length;
        int[][] pair = new int[n][2];
        for (int i = 0; i < n; i++) {
            pair[i][0] = position[i];
            pair[i][1] = speed[i];
        }
        Arrays.sort(pair, (a, b) -> Integer.compare(b[0], a[0]));

        int fleets = 1;
        double prevTime = (double)(target - pair[0][0]) / pair[0][1];
        for (int i = 1; i < n; i++) {
            double currTime = (double)(target - pair[i][0]) / pair[i][1];
            if (currTime > prevTime) {
                fleets++;
                prevTime = currTime;
            }
        }
        return fleets;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} target
   * @param {number[]} position
   * @param {number[]} speed
   * @return {number}
   */
  carFleet(target: number, position: number[], speed: number[]): number {
    let pair = position.map((p, i) => [p, speed[i]]);
    pair.sort((a, b) => b[0] - a[0]);

    let fleets = 1;
    let prevTime = (target - pair[0][0]) / pair[0][1];
    for (let i = 1; i < pair.length; i++) {
      let currTime = (target - pair[i][0]) / pair[i][1];
      if (currTime > prevTime) {
        fleets++;
        prevTime = currTime;
      }
    }
    return fleets;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Sorting in the Wrong Order

Sorting cars by position in ascending order (farthest from target first) instead of descending order causes incorrect fleet merging. Cars must be processed from closest to the target first, since a car behind can only merge with the fleet ahead of it.

```python
# Wrong: ascending order
pair.sort()
# Correct: descending order (closest to target first)
pair.sort(reverse=True)
```

### Using Strict Less Than for Fleet Merging

Using `<` instead of `<=` when comparing arrival times misses the case where two cars arrive at exactly the same time. If a car behind arrives at the same time or earlier than the car ahead, it joins that fleet.

```python
# Wrong: misses equal arrival times
if stack[-1] < stack[-2]:
# Correct: cars arriving at same time merge
if stack[-1] <= stack[-2]:
```

### Integer Division Instead of Float Division

In languages like Java or C++, dividing two integers results in integer division, which truncates the decimal part. Since arrival times are often fractional, this leads to incorrect comparisons and wrong fleet counts.

```java
// Wrong: integer division truncates
int time = (target - position) / speed;
// Correct: cast to double for precise time
double time = (double)(target - position) / speed;
```
