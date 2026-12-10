## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Maps** - Using dictionaries to store and retrieve point counts in O(1) time
- **Coordinate Geometry** - Understanding axis-aligned squares and diagonal relationships between corners
- **Nested Hash Maps** - Using two-level hash maps to efficiently query points by x-coordinate then y-coordinate

## 1. Hash Map - I

### Intuition

We are asked to count how many **axis-aligned squares** can be formed using a given point as one corner and previously added points as the other three corners.

Key observations about an axis-aligned square:

- All sides are parallel to the x-axis and y-axis
- If `(px, py)` is one corner and `(x, y)` is the **diagonal opposite corner**, then:
  - `|px - x| == |py - y|` (equal side lengths)
  - `x != px` and `y != py` (otherwise it would not form a square)
- The other two required corners must be:
  - `(x, py)`
  - `(px, y)`

So the idea is:

- Fix the query point `(px, py)`
- Try every previously added point `(x, y)` as a **possible diagonal**
- If it forms a valid square diagonal, multiply how many times the other two required points exist

A hash map lets us quickly check how many times a specific point was added.

### Algorithm

**Data Structures**

- `ptsCount`: a hash map storing how many times each point appears
- `pts`: a list of all added points (including duplicates)

**`add(point)`**

1. Increment the count of `point` in `ptsCount`
2. Append `point` to the list `pts`

**`count(point)`**

1. Initialize `res = 0`
2. Let `(px, py)` be the query point
3. For every stored point `(x, y)` in `pts`:
   - Check if `(x, y)` can be the **diagonal opposite corner**:
     - `|px - x| == |py - y|`
     - `x != px` and `y != py`
   - If not valid, skip
4. If valid:
   - The other two corners must be `(x, py)` and `(px, y)`
   - Add to the result:
     - `ptsCount[(x, py)] * ptsCount[(px, y)]`
5. Return `res`

::tabs-start

```python
class CountSquares:
    def __init__(self):
        self.ptsCount = defaultdict(int)
        self.pts = []

    def add(self, point: List[int]) -> None:
        self.ptsCount[tuple(point)] += 1
        self.pts.append(point)

    def count(self, point: List[int]) -> int:
        res = 0
        px, py = point
        for x, y in self.pts:
            if (abs(py - y) != abs(px - x)) or x == px or y == py:
                continue
            res += self.ptsCount.get((x, py), 0) * self.ptsCount.get((px, y), 0)
        return res
```

```java
public class CountSquares {
    private Map<List<Integer>, Integer> ptsCount;
    private List<List<Integer>> pts;

    public CountSquares() {
        ptsCount = new HashMap<>();
        pts = new ArrayList<>();
    }

    public void add(int[] point) {
        List<Integer> p = Arrays.asList(point[0], point[1]);
        ptsCount.put(p, ptsCount.getOrDefault(p, 0) + 1);
        pts.add(p);
    }

    public int count(int[] point) {
        int res = 0;
        int px = point[0], py = point[1];
        for (List<Integer> pt : pts) {
            int x = pt.get(0), y = pt.get(1);
            if (Math.abs(py - y) != Math.abs(px - x) || x == px || y == py) {
                continue;
            }
            res += ptsCount.getOrDefault(Arrays.asList(x, py), 0) *
                   ptsCount.getOrDefault(Arrays.asList(px, y), 0);
        }
        return res;
    }
}
```

```typescript
class CountSquares {
  private ptsCount: Map<string, number>;
  private pts: number[][];

  constructor() {
    this.ptsCount = new Map();
    this.pts = [];
  }

  /**
   * @param {number[]} point
   * @return {void}
   */
  add(point: number[]): void {
    const p = point.join(',');
    this.ptsCount.set(p, (this.ptsCount.get(p) || 0) + 1);
    this.pts.push(point);
  }

  /**
   * @param {number[]} point
   * @return {number}
   */
  count(point: number[]): number {
    let res = 0;
    const [px, py] = point;
    for (const [x, y] of this.pts) {
      if (Math.abs(py - y) !== Math.abs(px - x) || x === px || y === py) {
        continue;
      }
      res += (this.ptsCount.get(`${x},${py}`) || 0) * (this.ptsCount.get(`${px},${y}`) || 0);
    }
    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for $add()$, $O(n)$ for $count()$.
- Space complexity: $O(n)$

## 2. Hash Map - II

### Intuition

We want to count how many **axis-aligned squares** can be formed using the given query point `(x1, y1)` as one corner.

For an axis-aligned square:

- One side is vertical and one side is horizontal
- If we pick another point `(x1, y2)` on the **same vertical line** (same `x1`), then:
  - the side length is `side = y2 - y1`
  - this determines where the square’s other x-coordinates must be:
    - `x3 = x1 + side` (square to the right)
    - `x4 = x1 - side` (square to the left)

So for each possible vertical partner `(x1, y2)`, we can form up to **two squares**:

1. Square to the **right** needs points:
   - `(x3, y1)` and `(x3, y2)`
2. Square to the **left** needs points:
   - `(x4, y1)` and `(x4, y2)`

Because points can be added multiple times, the total number of squares is the product of the counts of the required points.

This version uses a nested hash map:

- `ptsCount[x][y]` = how many times point `(x, y)` was added
  which makes counting fast and avoids storing a list of all points.

### Algorithm

**Data Structure**

- `ptsCount`: nested hash map
  - outer key: x-coordinate
  - inner key: y-coordinate
  - value: count of that point

**`add(point)`**

1. Let the point be `(x, y)`.
2. Increment `ptsCount[x][y]`.

**`count(point)`**

1. Initialize `res = 0`.
2. Let the query point be `(x1, y1)`.
3. Iterate over all `y2` such that a point `(x1, y2)` exists (same x-coordinate):
4. Compute the side length:
   - `side = y2 - y1`
   - If `side == 0`, skip (same point, no square)
5. Compute possible horizontal positions:
   - `x3 = x1 + side` (right square)
   - `x4 = x1 - side` (left square)
6. Add squares formed to the **right**:
   - `ptsCount[x1][y2] * ptsCount[x3][y1] * ptsCount[x3][y2]`
7. Add squares formed to the **left**:
   - `ptsCount[x1][y2] * ptsCount[x4][y1] * ptsCount[x4][y2]`
8. Return `res`.

::tabs-start

```python
class CountSquares:

    def __init__(self):
        self.ptsCount = defaultdict(lambda: defaultdict(int))

    def add(self, point: List[int]) -> None:
        self.ptsCount[point[0]][point[1]] += 1

    def count(self, point: List[int]) -> int:
        res = 0
        x1, y1 = point
        column = self.ptsCount.get(x1, {})
        for y2, cnt in column.items():
            side = y2 - y1
            if side == 0:
                continue

            x3, x4 = x1 + side, x1 - side
            for x in (x3, x4):
                counts = self.ptsCount.get(x, {})
                res += cnt * counts.get(y1, 0) * counts.get(y2, 0)
        return res
```

```java
public class CountSquares {
    private Map<Integer, Map<Integer, Integer>> ptsCount;

    public CountSquares() {
        ptsCount = new HashMap<>();
    }

    public void add(int[] point) {
        int x = point[0], y = point[1];
        ptsCount.putIfAbsent(x, new HashMap<>());
        ptsCount.get(x).put(y, ptsCount.get(x).getOrDefault(y, 0) + 1);
    }

    public int count(int[] point) {
        int res = 0, x1 = point[0], y1 = point[1];

        if (!ptsCount.containsKey(x1)) return res;

        for (int y2 : ptsCount.get(x1).keySet()) {
            int side = y2 - y1;
            if (side == 0) continue;

            int x3 = x1 + side, x4 = x1 - side;
            res += ptsCount.get(x1).get(y2) *
                   ptsCount.getOrDefault(x3, new HashMap<>()).getOrDefault(y1, 0) *
                   ptsCount.getOrDefault(x3, new HashMap<>()).getOrDefault(y2, 0);

            res += ptsCount.get(x1).get(y2) *
                   ptsCount.getOrDefault(x4, new HashMap<>()).getOrDefault(y1, 0) *
                   ptsCount.getOrDefault(x4, new HashMap<>()).getOrDefault(y2, 0);
        }

        return res;
    }
}
```

```typescript
class CountSquares {
  private ptsCount: Map<number, Map<number, number>>;

  constructor() {
    this.ptsCount = new Map();
  }

  /**
   * @param {number[]} point
   * @return {void}
   */
  add(point: number[]): void {
    const [x, y] = point;
    if (!this.ptsCount.has(x)) this.ptsCount.set(x, new Map());
    const yCount = this.ptsCount.get(x)!;
    yCount.set(y, (yCount.get(y) || 0) + 1);
  }

  /**
   * @param {number[]} point
   * @return {number}
   */
  count(point: number[]): number {
    let res = 0;
    const [x1, y1] = point;
    if (!this.ptsCount.has(x1)) return res;

    const x1Points = this.ptsCount.get(x1)!;
    for (const [y2, cnt] of x1Points) {
      const side = y2 - y1;
      if (side === 0) continue;

      const x3 = x1 + side;
      const x4 = x1 - side;

      res += cnt * (this.ptsCount.get(x3)?.get(y1) || 0) * (this.ptsCount.get(x3)?.get(y2) || 0);

      res += cnt * (this.ptsCount.get(x4)?.get(y1) || 0) * (this.ptsCount.get(x4)?.get(y2) || 0);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(1)$ for $add()$, $O(n)$ for $count()$.
- Space complexity: $O(n)$

## Common Pitfalls

### Inserting Missing Points During Queries

C++ `operator[]` and Python `defaultdict[key]` insert missing entries. Use non-inserting lookups in `count()` so storage grows only when `add()` is called and later queries scan only points that were actually added.

### Forgetting to Check Both Diagonal Conditions

A common mistake is only checking that the side lengths are equal (`|px - x| == |py - y|`) without also verifying that the points are not on the same horizontal or vertical line. Both conditions are necessary for a valid square diagonal.

```python
# Wrong: Missing the x != px and y != py checks
if abs(py - y) == abs(px - x):  # Accepts invalid diagonals
    ...

# Correct: Must also ensure points form a true diagonal
if abs(py - y) == abs(px - x) and x != px and y != py:
    ...
```

### Not Handling Duplicate Points

The problem allows adding the same point multiple times. Using a set instead of a counter for point tracking will lose count information, causing incorrect results when the same point appears multiple times. The number of squares should multiply by the count of each required corner point.

### Confusing Diagonal vs Adjacent Corners

When iterating through stored points to find potential squares, some solutions incorrectly look for adjacent corners instead of diagonal corners. Given the query point `(px, py)` and a candidate diagonal `(x, y)`, the other two corners must be `(x, py)` and `(px, y)`, not `(px + side, py)` and `(px, py + side)`.
