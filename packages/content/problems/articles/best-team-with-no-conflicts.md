## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting** - Used to order players by score/age to simplify conflict detection
- **Dynamic Programming (Memoization)** - Required for the top-down recursive approach with caching
- **Dynamic Programming (Tabulation)** - Used in the bottom-up iterative approach
- **Segment Trees** - Optional for the O(n log n) optimization to efficiently query maximum values

## 1. Dynamic Programming (Top-Down)

### Intuition

A conflict happens when a younger player has a higher score than an older player. To handle this cleanly, we sort players by score (and by age as a tiebreaker). After sorting, as we iterate through players in order, we only need to check if a new player's age is compatible with the last player we picked. If the current player has an equal or higher age than the last picked player, there is no conflict since the scores are already in non-decreasing order. We use recursion with memoization to explore all valid team combinations and find the maximum total score.

### Algorithm

1. Create pairs of (score, age) for each player and sort them by score, then by age.
2. Use a recursive function `dfs(i, j)` where `i` is the current player index and `j` is the index of the last picked player.
3. At each step, we can either skip the current player or include them if their age is greater than or equal to the last picked player's age.
4. Memoize results using a dictionary or 2D array to avoid recomputation.
5. Return the maximum score achievable starting from index `0` with no prior selection.

::tabs-start

```python
class Solution:
    def bestTeamScore(self, scores: List[int], ages: List[int]) -> int:
        pairs = [[scores[i], ages[i]] for i in range(len(scores))]
        pairs.sort()
        dp = {}

        def dfs(i, j):
            if i == len(pairs):
                return 0
            if (i, j) in dp:
                return dp[(i, j)]

            mScore, mAge = pairs[j] if j >= 0 else [0, 0]
            score, age = pairs[i]
            res = 0
            if not (score > mScore and age < mAge):
                res = dfs(i + 1, i) + score  # add score
            dp[(i, j)] = max(res, dfs(i + 1, j))  # skip score
            return dp[(i, j)]

        return dfs(0, -1)
```

```java
public class Solution {
    private int[][] pairs;
    private int[][] dp;

    public int bestTeamScore(int[] scores, int[] ages) {
        int n = scores.length;
        pairs = new int[n][2];
        for (int i = 0; i < n; i++) {
            pairs[i][0] = scores[i];
            pairs[i][1] = ages[i];
        }
        Arrays.sort(pairs, (a, b) -> a[0] == b[0] ? Integer.compare(a[1], b[1]) : Integer.compare(a[0], b[0]));

        dp = new int[n][n + 1];
        for (int[] row : dp) {
            Arrays.fill(row, -1);
        }

        return dfs(0, -1);
    }

    private int dfs(int i, int j) {
        if (i == pairs.length) {
            return 0;
        }
        if (dp[i][j + 1] != -1) {
            return dp[i][j + 1];
        }

        int mScore = j >= 0 ? pairs[j][0] : 0;
        int mAge = j >= 0 ? pairs[j][1] : 0;
        int score = pairs[i][0];
        int age = pairs[i][1];

        int res = 0;
        if (!(score > mScore && age < mAge)) {
            res = dfs(i + 1, i) + score;
        }
        dp[i][j + 1] = Math.max(res, dfs(i + 1, j));
        return dp[i][j + 1];
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} scores
   * @param {number[]} ages
   * @return {number}
   */
  bestTeamScore(scores: number[], ages: number[]): number {
    const n = scores.length;
    const pairs: number[][] = [];
    for (let i = 0; i < n; i++) {
      pairs.push([scores[i], ages[i]]);
    }
    pairs.sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]));

    const dp: number[][] = Array.from({ length: n }, () => new Array(n + 1).fill(-1));

    const dfs = (i: number, j: number): number => {
      if (i === n) {
        return 0;
      }
      if (dp[i][j + 1] !== -1) {
        return dp[i][j + 1];
      }

      const [mScore, mAge] = j >= 0 ? pairs[j] : [0, 0];
      const [score, age] = pairs[i];

      let res = 0;
      if (!(score > mScore && age < mAge)) {
        res = dfs(i + 1, i) + score;
      }
      dp[i][j + 1] = Math.max(res, dfs(i + 1, j));
      return dp[i][j + 1];
    };

    return dfs(0, -1);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n ^ 2)$

## 2. Dynamic Programming (Bottom-Up)

### Intuition

Instead of recursion, we can build the solution iteratively. After sorting players by score, for each player we look at all previous players and check if we can extend their team. If the current player's age is greater than or equal to a previous player's age, we can add the current player to that team without causing a conflict. We track the maximum score ending at each player position.

### Algorithm

1. Create pairs of (score, age) for each player and sort them by score, then by age.
2. Initialize a `dp` array where `dp[i]` represents the maximum score of a valid team ending with player `i`.
3. For each player `i`, iterate through all previous players `j`. If `age[i] >= age[j]`, update `dp[i] = max(dp[i], score[i] + dp[j])`.
4. Return the maximum value in the `dp` array.

::tabs-start

```python
class Solution:
    def bestTeamScore(self, scores: List[int], ages: List[int]) -> int:
        pairs = [[scores[i], ages[i]] for i in range(len(scores))]
        pairs.sort()
        dp = [pairs[i][0] for i in range(len(pairs))]

        for i in range(len(pairs)):
            mScore, mAge = pairs[i]
            for j in range(i):
                score, age = pairs[j]
                if mAge >= age:
                    dp[i] = max(dp[i], mScore + dp[j])

        return max(dp)
```

```java
public class Solution {
    public int bestTeamScore(int[] scores, int[] ages) {
        int n = scores.length;
        int[][] pairs = new int[n][2];
        for (int i = 0; i < n; i++) {
            pairs[i][0] = scores[i];
            pairs[i][1] = ages[i];
        }
        Arrays.sort(pairs, (a, b) -> a[0] == b[0] ? Integer.compare(a[1], b[1]) : Integer.compare(a[0], b[0]));

        int[] dp = new int[n];
        for (int i = 0; i < n; i++) {
            dp[i] = pairs[i][0];
        }

        for (int i = 0; i < n; i++) {
            int mScore = pairs[i][0], mAge = pairs[i][1];
            for (int j = 0; j < i; j++) {
                int score = pairs[j][0], age = pairs[j][1];
                if (mAge >= age) {
                    dp[i] = Math.max(dp[i], mScore + dp[j]);
                }
            }
        }

        int maxScore = 0;
        for (int score : dp) {
            maxScore = Math.max(maxScore, score);
        }
        return maxScore;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} scores
   * @param {number[]} ages
   * @return {number}
   */
  bestTeamScore(scores: number[], ages: number[]): number {
    const n = scores.length;
    const pairs: number[][] = [];
    for (let i = 0; i < n; i++) {
      pairs.push([scores[i], ages[i]]);
    }
    pairs.sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]));

    const dp: number[] = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      dp[i] = pairs[i][0];
    }

    for (let i = 0; i < n; i++) {
      const [mScore, mAge] = pairs[i];
      for (let j = 0; j < i; j++) {
        const [score, age] = pairs[j];
        if (mAge >= age) {
          dp[i] = Math.max(dp[i], mScore + dp[j]);
        }
      }
    }

    return Math.max(...dp);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(n)$

## 3. Dynamic Programming (Segment Tree)

### Intuition

The bottom-up approach has O(n^2) complexity because we check all previous players for each new player. We can optimize this using a segment tree. Since we only care about players with ages less than or equal to the current player's age, we can query the segment tree for the maximum `dp` value among all ages in the range `[0, current_age]`. After processing each player, we update the segment tree with the new `dp` value at that age index.

### Algorithm

1. Create pairs of (score, age) for each player and sort them by score, then by age.
2. Compress the ages to consecutive indices (coordinate compression) for efficient segment tree usage.
3. Build a segment tree that supports range maximum queries and point updates.
4. For each player in sorted order, query the segment tree for the maximum score among all ages less than or equal to the current age.
5. Update the current player's `dp` value as the query result plus their score.
6. Update the segment tree at the current age index with this `dp` value.
7. Track and return the overall maximum score.

::tabs-start

```python
class SegmentTree:
    def __init__(self, N):
        self.n = N
        while (self.n & (self.n - 1)) != 0:
            self.n += 1
        self.build()

    def build(self):
        self.tree = [0] * (2 * self.n)

    def update(self, i, val):
        pos = self.n + i
        self.tree[pos] = max(self.tree[pos], val)
        pos >>= 1
        while pos >= 1:
            self.tree[pos] = max(self.tree[pos << 1], self.tree[pos << 1 | 1])
            pos >>= 1

    def query(self, l, r):
        res = 0
        l += self.n
        r += self.n + 1
        while l < r:
            if l & 1:
                res = max(res, self.tree[l])
                l += 1
            if r & 1:
                r -= 1
                res = max(res, self.tree[r])
            l >>= 1
            r >>= 1
        return res

class Solution:
    def bestTeamScore(self, scores: list[int], ages: list[int]) -> int:
        pairs = [[scores[i], ages[i]] for i in range(len(scores))]
        pairs.sort()

        dp = [pairs[i][0] for i in range(len(pairs))]
        unique_ages = sorted({ age for _, age in pairs })
        ageId = { val: idx for idx, val in enumerate(unique_ages) }

        segtree = SegmentTree(len(pairs))

        res = 0
        for i in range(len(pairs)):
            mScore, mAge = pairs[i]
            idx = ageId[mAge]
            j = segtree.query(0, idx)
            dp[i] = j + mScore
            segtree.update(idx, dp[i])
            res = max(res, dp[i])

        return res
```

```java
class SegmentTree {
    private int n;
    private int[] tree;

    public SegmentTree(int N) {
        n = N;
        while ((n & (n - 1)) != 0) {
            n++;
        }
        build();
    }

    private void build() {
        tree = new int[2 * n];
    }

    public void update(int i, int val) {
        int pos = n + i;
        tree[pos] = Math.max(tree[pos], val);
        pos >>= 1;
        while (pos >= 1) {
            tree[pos] = Math.max(tree[pos << 1], tree[pos << 1 | 1]);
            pos >>= 1;
        }
    }

    public int query(int l, int r) {
        int res = 0;
        l += n;
        r += n + 1;
        while (l < r) {
            if ((l & 1) == 1) {
                res = Math.max(res, tree[l]);
                l++;
            }
            if ((r & 1) == 1) {
                r--;
                res = Math.max(res, tree[r]);
            }
            l >>= 1;
            r >>= 1;
        }
        return res;
    }
}

public class Solution {
    public int bestTeamScore(int[] scores, int[] ages) {
        int n = scores.length;
        int[][] pairs = new int[n][2];
        for (int i = 0; i < n; i++) {
            pairs[i][0] = scores[i];
            pairs[i][1] = ages[i];
        }
        Arrays.sort(pairs, (a, b) -> a[0] == b[0] ? Integer.compare(a[1], b[1]) : Integer.compare(a[0], b[0]));

        int[] dp = new int[n];
        for (int i = 0; i < n; i++) {
            dp[i] = pairs[i][0];
        }

        Set<Integer> uniqueAgesSet = new TreeSet<>();
        for (int[] pair : pairs) {
            uniqueAgesSet.add(pair[1]);
        }
        List<Integer> uniqueAges = new ArrayList<>(uniqueAgesSet);
        Map<Integer, Integer> ageId = new HashMap<>();
        for (int i = 0; i < uniqueAges.size(); i++) {
            ageId.put(uniqueAges.get(i), i);
        }

        SegmentTree segtree = new SegmentTree(uniqueAges.size());

        int res = 0;
        for (int i = 0; i < n; i++) {
            int mScore = pairs[i][0];
            int mAge = pairs[i][1];
            int idx = ageId.get(mAge);
            int j = segtree.query(0, idx);
            dp[i] = j + mScore;
            segtree.update(idx, dp[i]);
            res = Math.max(res, dp[i]);
        }

        return res;
    }
}
```

```typescript
class SegmentTree {
  private n: number;
  private tree: number[];

  /**
   * @constructor
   * @param {number} N
   */
  constructor(N: number) {
    this.n = N;
    while ((this.n & (this.n - 1)) !== 0) {
      this.n++;
    }
    this.tree = [];
    this.build();
  }

  /**
   * @return {void}
   */
  build(): void {
    this.tree = new Array(2 * this.n).fill(0);
  }

  /**
   * @param {number} i
   * @param {number} val
   * @return {void}
   */
  update(i: number, val: number): void {
    let pos = this.n + i;
    this.tree[pos] = Math.max(this.tree[pos], val);
    pos >>= 1;
    while (pos >= 1) {
      this.tree[pos] = Math.max(this.tree[pos << 1], this.tree[(pos << 1) | 1]);
      pos >>= 1;
    }
  }

  /**
   * @param {number} l
   * @param {number} r
   * @return {number}
   */
  query(l: number, r: number): number {
    let res = 0;
    l += this.n;
    r += this.n + 1;
    while (l < r) {
      if (l & 1) {
        res = Math.max(res, this.tree[l]);
        l++;
      }
      if (r & 1) {
        r--;
        res = Math.max(res, this.tree[r]);
      }
      l >>= 1;
      r >>= 1;
    }
    return res;
  }
}

class Solution {
  /**
   * @param {number[]} scores
   * @param {number[]} ages
   * @return {number}
   */
  bestTeamScore(scores: number[], ages: number[]): number {
    const n = scores.length;
    const pairs: number[][] = [];

    for (let i = 0; i < n; i++) {
      pairs.push([scores[i], ages[i]]);
    }
    pairs.sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]));

    const dp: number[] = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      dp[i] = pairs[i][0];
    }

    const uniqueAges = [...new Set(pairs.map((p) => p[1]))].sort((a, b) => a - b);
    const ageId = new Map<number, number>();
    uniqueAges.forEach((val, idx) => ageId.set(val, idx));

    const segtree = new SegmentTree(uniqueAges.length);

    let res = 0;

    for (let i = 0; i < n; i++) {
      const [mScore, mAge] = pairs[i];
      const idx = ageId.get(mAge)!;
      const j = segtree.query(0, idx);
      dp[i] = j + mScore;
      segtree.update(idx, dp[i]);
      res = Math.max(res, dp[i]);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## Common Pitfalls

### Sorting by Age Instead of Score

The problem requires sorting by score (with age as a tiebreaker) so that we only need to check if ages are compatible. Sorting by age first leads to a more complex conflict check and often incorrect results.

```python
# Wrong: pairs.sort(key=lambda x: x[1])  # sorting by age
# Correct: pairs.sort()  # sort by score first, then age
```

### Misunderstanding the Conflict Condition

A conflict occurs when a younger player has a strictly higher score than an older player. The condition is NOT simply "different ages with different scores." Players with the same age never conflict, regardless of scores.

### Forgetting to Include the Player's Own Score

When computing the DP value for a player, you must add their own score to the best team score from compatible previous players. Forgetting to add the current player's score gives an answer that is always one player short.
