## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Graph Traversal (DFS/BFS)** - The problem models indices as nodes and requires checking if all nodes are connected in a single component
- **Union-Find (Disjoint Set Union)** - Optimal solutions use DSU to efficiently track and merge connected components
- **Greatest Common Divisor (GCD)** - Understanding how to compute GCD and recognizing when two numbers share common factors
- **Prime Factorization** - Breaking numbers into prime factors to efficiently determine shared factors between numbers
- **Sieve of Eratosthenes** - Precomputing smallest prime factors enables O(log n) factorization per number

## 1. Brute Force (DFS)

### Intuition

Two indices can be connected if their corresponding values share a common factor greater than `1`. We can model this as a graph where each index is a node, and edges connect pairs with GCD > 1. The problem reduces to checking if all nodes belong to a single connected component.

### Algorithm

1. Build an adjacency list where indices `i` and `j` are connected if `gcd(nums[i], nums[j]) > 1`.
2. Run DFS starting from index `0`, marking all reachable nodes.
3. After DFS, check if all nodes were visited.
4. Return `true` if all nodes are in one component, `false` otherwise.

::tabs-start

```python
class Solution:
    def canTraverseAllPairs(self, nums: List[int]) -> bool:
        n = len(nums)
        visit = [False] * n
        adj = [[] for _ in range(n)]
        for i in range(n):
            for j in range(i + 1, n):
                if math.gcd(nums[i], nums[j]) > 1:
                    adj[i].append(j)
                    adj[j].append(i)

        def dfs(node):
            visit[node] = True
            for nei in adj[node]:
                if not visit[nei]:
                    dfs(nei)

        dfs(0)
        for node in visit:
            if not node:
                return False
        return True
```

```java
public class Solution {
    public boolean canTraverseAllPairs(int[] nums) {
        int n = nums.length;
        boolean[] visit = new boolean[n];
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            adj.add(new ArrayList<>());
        }

        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                if (gcd(nums[i], nums[j]) > 1) {
                    adj.get(i).add(j);
                    adj.get(j).add(i);
                }
            }
        }

        dfs(0, adj, visit);
        for (boolean node : visit) {
            if (!node) {
                return false;
            }
        }
        return true;
    }

    private void dfs(int node, List<List<Integer>> adj, boolean[] visit) {
        visit[node] = true;
        for (int nei : adj.get(node)) {
            if (!visit[nei]) {
                dfs(nei, adj, visit);
            }
        }
    }

    private int gcd(int a, int b) {
        return b == 0 ? a : gcd(b, a % b);
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {boolean}
   */
  canTraverseAllPairs(nums: number[]): boolean {
    const n = nums.length;
    const visit: boolean[] = new Array(n).fill(false);
    const adj: number[][] = Array.from({ length: n }, () => []);

    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (gcd(nums[i], nums[j]) > 1) {
          adj[i].push(j);
          adj[j].push(i);
        }
      }
    }

    const dfs = (node: number): void => {
      visit[node] = true;
      for (const nei of adj[node]) {
        if (!visit[nei]) {
          dfs(nei);
        }
      }
    };

    dfs(0);
    return visit.every((node) => node);
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2 \log m)$
  - Each of the $O(n ^ 2)$ pairs requires an $O(\log m)$ GCD computation.
- Space complexity: $O(n ^ 2)$

> Where $n$ is the size of the array $nums$ and $m$ is the maximum value in the array.

## 2. Disjoint Set Union

### Intuition

Instead of building explicit edges between indices, we can connect indices through their prime factors. Two numbers sharing a prime factor should be in the same component. Using Union-Find, we union each index with the first occurrence of each of its prime factors. This avoids O(n^2) pairwise comparisons.

### Algorithm

1. Initialize a Union-Find structure with `n` elements.
2. Maintain a map from prime factors to the first index containing that factor.
3. For each number, factorize it by trial division.
4. For each prime factor found:
   - If seen before, union the current index with the stored index.
   - Otherwise, store the current index for this factor.
5. Check if all indices belong to one connected component.

::tabs-start

```python
class UnionFind:
    def __init__(self, n):
        self.n = n
        self.Parent = list(range(n + 1))
        self.Size = [1] * (n + 1)

    def find(self, node):
        if self.Parent[node] != node:
            self.Parent[node] = self.find(self.Parent[node])
        return self.Parent[node]

    def union(self, u, v):
        pu = self.find(u)
        pv = self.find(v)
        if pu == pv:
            return False
        self.n -= 1
        if self.Size[pu] < self.Size[pv]:
            pu, pv = pv, pu
        self.Size[pu] += self.Size[pv]
        self.Parent[pv] = pu
        return True

    def isConnected(self):
        return self.n == 1

class Solution:
    def canTraverseAllPairs(self, nums: List[int]) -> bool:
        uf = UnionFind(len(nums))

        factor_index = {}  # f -> index of value with factor f
        for i, n in enumerate(nums):
            f = 2
            while f * f <= n:
                if n % f == 0:
                    if f in factor_index:
                        uf.union(i, factor_index[f])
                    else:
                        factor_index[f] = i
                    while n % f == 0:
                        n = n // f
                f += 1
            if n > 1:
                if n in factor_index:
                    uf.union(i, factor_index[n])
                else:
                    factor_index[n] = i

        return uf.isConnected()
```

```java
class UnionFind {
    private int n;
    private int[] Parent;
    private int[] Size;

    public UnionFind(int n) {
        this.n = n;
        this.Parent = new int[n + 1];
        this.Size = new int[n + 1];
        for (int i = 0; i <= n; i++) {
            this.Parent[i] = i;
            this.Size[i] = 1;
        }
    }

    public int find(int node) {
        if (Parent[node] != node) {
            Parent[node] = find(Parent[node]);
        }
        return Parent[node];
    }

    public boolean union(int u, int v) {
        int pu = find(u);
        int pv = find(v);
        if (pu == pv) return false;
        n--;
        if (Size[pu] < Size[pv]) {
            int temp = pu;
            pu = pv;
            pv = temp;
        }
        Size[pu] += Size[pv];
        Parent[pv] = pu;
        return true;
    }

    public boolean isConnected() {
        return n == 1;
    }
}

public class Solution {
    public boolean canTraverseAllPairs(int[] nums) {
        int n = nums.length;
        UnionFind uf = new UnionFind(n);
        Map<Integer, Integer> factorIndex = new HashMap<>();

        for (int i = 0; i < n; i++) {
            int num = nums[i];
            int f = 2;
            while (f * f <= num) {
                if (num % f == 0) {
                    if (factorIndex.containsKey(f)) {
                        uf.union(i, factorIndex.get(f));
                    } else {
                        factorIndex.put(f, i);
                    }
                    while (num % f == 0) {
                        num /= f;
                    }
                }
                f++;
            }
            if (num > 1) {
                if (factorIndex.containsKey(num)) {
                    uf.union(i, factorIndex.get(num));
                } else {
                    factorIndex.put(num, i);
                }
            }
        }

        return uf.isConnected();
    }
}
```

```typescript
class UnionFind {
  private Parent: number[];
  private Size: number[];
  private n: number;

  /**
   * @constructor
   * @param {number} n
   */
  constructor(n: number) {
    this.Parent = Array.from({ length: n + 1 }, (_, i) => i);
    this.Size = Array(n + 1).fill(1);
    this.n = n;
  }

  /**
   * @param {number} node
   * @return {number}
   */
  find(node: number): number {
    if (this.Parent[node] !== node) {
      this.Parent[node] = this.find(this.Parent[node]);
    }
    return this.Parent[node];
  }

  /**
   * @param {number} u
   * @param {number} v
   * @return {boolean}
   */
  union(u: number, v: number): boolean {
    let pu = this.find(u);
    let pv = this.find(v);
    if (pu === pv) return false;
    this.n--;
    if (this.Size[pu] < this.Size[pv]) {
      [pu, pv] = [pv, pu];
    }
    this.Size[pu] += this.Size[pv];
    this.Parent[pv] = pu;
    return true;
  }

  /**
   * @return {number}
   */
  isConnected(): boolean {
    return this.n === 1;
  }
}

class Solution {
  /**
   * @param {number[]} nums
   * @return {boolean}
   */
  canTraverseAllPairs(nums: number[]): boolean {
    const n = nums.length;
    const uf = new UnionFind(n);
    const factor_index = new Map<number, number>();

    for (let i = 0; i < n; i++) {
      let num = nums[i];
      let f = 2;
      while (f * f <= num) {
        if (num % f === 0) {
          if (factor_index.has(f)) {
            uf.union(i, factor_index.get(f)!);
          } else {
            factor_index.set(f, i);
          }
          while (num % f === 0) {
            num = Math.floor(num / f);
          }
        }
        f++;
      }
      if (num > 1) {
        if (factor_index.has(num)) {
          uf.union(i, factor_index.get(num)!);
        } else {
          factor_index.set(num, i);
        }
      }
    }

    return uf.isConnected();
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n\sqrt {m})$
- Space complexity: $O(n \log m)$

> Where $n$ is the size of the array $nums$ and $m$ is the maximum value in the array.

## 3. Sieve of Eratosthenes + DSU

### Intuition

We can speed up factorization by precomputing the smallest prime factor (SPF) for each number using the Sieve of Eratosthenes. With SPF, we can factorize any number in O(log m) time. We then use Union-Find to connect each index directly to virtual nodes representing primes.

### Algorithm

1. Handle edge cases: single element returns `true`; any value of `1` returns `false`.
2. Build a sieve array where `sieve[x]` stores the smallest prime factor of `x`.
3. Initialize Union-Find with size `n + MAX + 1` (indices + virtual prime nodes).
4. For each index, factorize its value using the sieve and union the index with `N + prime` for each prime factor.
5. Verify all indices share the same root in Union-Find.

::tabs-start

```python
class UnionFind:
    def __init__(self, n):
        self.Parent = list(range(n + 1))
        self.Size = [1] * (n + 1)

    def find(self, node):
        if self.Parent[node] != node:
            self.Parent[node] = self.find(self.Parent[node])
        return self.Parent[node]

    def union(self, u, v):
        pu = self.find(u)
        pv = self.find(v)
        if pu == pv:
            return False
        if self.Size[pu] < self.Size[pv]:
            pu, pv = pv, pu
        self.Size[pu] += self.Size[pv]
        self.Parent[pv] = pu
        return True

class Solution:
    def canTraverseAllPairs(self, nums: List[int]) -> bool:
        N = len(nums)
        if N == 1:
            return True
        if any(num == 1 for num in nums):
            return False

        MAX = max(nums)
        sieve = [0] * (MAX + 1)
        p = 2
        while p * p <= MAX:
            if sieve[p] == 0:
                for composite in range(p * p, MAX + 1, p):
                    sieve[composite] = p
            p += 1

        uf = UnionFind(N + MAX + 1)
        for i in range(N):
            num = nums[i]
            if sieve[num] == 0:  # num is prime
                uf.union(i, N + num)
                continue

            while num > 1:
                prime = sieve[num] if sieve[num] != 0 else num
                uf.union(i, N + prime)
                while num % prime == 0:
                    num //= prime

        root = uf.find(0)
        for i in range(1, N):
            if uf.find(i) != root:
                return False
        return True
```

```java
class UnionFind {
    private int[] Parent;
    private int[] Size;

    public UnionFind(int n) {
        Parent = new int[n + 1];
        Size = new int[n + 1];
        for (int i = 0; i <= n; i++) {
            Parent[i] = i;
            Size[i] = 1;
        }
    }

    public int find(int node) {
        if (Parent[node] != node) {
            Parent[node] = find(Parent[node]);
        }
        return Parent[node];
    }

    public boolean union(int u, int v) {
        int pu = find(u);
        int pv = find(v);
        if (pu == pv) {
            return false;
        }
        if (Size[pu] < Size[pv]) {
            int temp = pu;
            pu = pv;
            pv = temp;
        }
        Size[pu] += Size[pv];
        Parent[pv] = pu;
        return true;
    }
}

public class Solution {
    public boolean canTraverseAllPairs(int[] nums) {
        int N = nums.length;
        if (N == 1) {
            return true;
        }
        int MAX = 0;
        for (int num : nums) {
            MAX = Math.max(MAX, num);
            if (num == 1) {
                return false;
            }
        }

        int[] sieve = new int[MAX + 1];
        for (int p = 2; p * p <= MAX; p++) {
            if (sieve[p] == 0) {
                for (int composite = p * p; composite <= MAX; composite += p) {
                    sieve[composite] = p;
                }
            }
        }

        UnionFind uf = new UnionFind(N + MAX + 1);
        for (int i = 0; i < N; i++) {
            int num = nums[i];
            if (sieve[num] == 0) { // num is prime
                uf.union(i, N + num);
                continue;
            }

            while (num > 1) {
                int prime = sieve[num] != 0 ? sieve[num] : num;
                uf.union(i, N + prime);
                while (num % prime == 0) {
                    num /= prime;
                }
            }
        }

        int root = uf.find(0);
        for (int i = 1; i < N; i++) {
            if (uf.find(i) != root) {
                return false;
            }
        }
        return true;
    }
}
```

```typescript
class UnionFind {
  private Parent: number[];
  private Size: number[];

  /**
   * @constructor
   * @param {number} n
   */
  constructor(n: number) {
    this.Parent = Array.from({ length: n + 1 }, (_, i) => i);
    this.Size = Array(n + 1).fill(1);
  }

  /**
   * @param {number} node
   * @return {number}
   */
  find(node: number): number {
    if (this.Parent[node] !== node) {
      this.Parent[node] = this.find(this.Parent[node]);
    }
    return this.Parent[node];
  }

  /**
   * @param {number} u
   * @param {number} v
   * @return {boolean}
   */
  union(u: number, v: number): boolean {
    let pu = this.find(u);
    let pv = this.find(v);
    if (pu === pv) return false;
    if (this.Size[pu] < this.Size[pv]) {
      [pu, pv] = [pv, pu];
    }
    this.Size[pu] += this.Size[pv];
    this.Parent[pv] = pu;
    return true;
  }
}

class Solution {
  /**
   * @param {number[]} nums
   * @return {boolean}
   */
  canTraverseAllPairs(nums: number[]): boolean {
    const N = nums.length;
    if (N === 1) return true;
    if (nums.includes(1)) return false;

    const MAX = Math.max(...nums);
    const sieve: number[] = Array(MAX + 1).fill(0);
    for (let p = 2; p * p <= MAX; p++) {
      if (sieve[p] === 0) {
        for (let composite = p * p; composite <= MAX; composite += p) {
          sieve[composite] = p;
        }
      }
    }

    const uf = new UnionFind(N + MAX + 1);
    for (let i = 0; i < N; i++) {
      let num = nums[i];
      if (sieve[num] === 0) {
        // num is prime
        uf.union(i, N + num);
        continue;
      }

      while (num > 1) {
        const prime = sieve[num] !== 0 ? sieve[num] : num;
        uf.union(i, N + prime);
        while (num % prime === 0) {
          num = Math.floor(num / prime);
        }
      }
    }

    const root = uf.find(0);
    for (let i = 1; i < N; i++) {
      if (uf.find(i) !== root) {
        return false;
      }
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n \log m)$
- Space complexity: $O(n + m)$

> Where $n$ is the size of the array $nums$ and $m$ is the maximum value in the array.

## 4. Sieve of Eratosthenes + DFS

### Intuition

Rather than Union-Find, we can build an explicit graph connecting indices to virtual prime nodes and use DFS for connectivity. Each index connects to nodes representing its prime factors, and primes connect back to indices. A single DFS from index `0` should reach all indices if they form one component.

### Algorithm

1. Handle edge cases: single element returns `true`; any value of `1` returns `false`.
2. Build a sieve array for smallest prime factors.
3. Construct an adjacency list where each index `i` connects to `N + prime` for each of its prime factors, and vice versa.
4. Run DFS from index `0`, visiting all reachable nodes.
5. Return `true` if all indices (`0` to `N-1`) were visited.

::tabs-start

```python
class Solution:
    def canTraverseAllPairs(self, nums: List[int]) -> bool:
        N = len(nums)
        if N == 1:
            return True
        if any(num == 1 for num in nums):
            return False

        MAX = max(nums)
        sieve = [0] * (MAX + 1)
        p = 2
        while p * p <= MAX:
            if sieve[p] == 0:
                for composite in range(p * p, MAX + 1, p):
                    sieve[composite] = p
            p += 1

        adj = defaultdict(list)
        for i in range(N):
            num = nums[i]
            if sieve[num] == 0:  # num is prime
                adj[i].append(N + num)
                adj[N + num].append(i)
                continue

            while num > 1:
                prime = sieve[num] if sieve[num] != 0 else num
                adj[i].append(N + prime)
                adj[N + prime].append(i)
                while num % prime == 0:
                    num //= prime

        visited = set()
        def dfs(node):
            visited.add(node)
            for nei in adj[node]:
                if nei not in visited:
                    dfs(nei)

        dfs(0)
        for i in range(N):
            if i not in visited:
                return False
        return True
```

```java
public class Solution {
    public boolean canTraverseAllPairs(int[] nums) {
        int N = nums.length;
        if (N == 1) return true;
        for (int num : nums) {
            if (num == 1) return false;
        }

        int MAX = Arrays.stream(nums).max().getAsInt();
        int[] sieve = new int[MAX + 1];
        for (int p = 2; p * p <= MAX; p++) {
            if (sieve[p] == 0) {
                for (int composite = p * p; composite <= MAX; composite += p) {
                    sieve[composite] = p;
                }
            }
        }

        Map<Integer, List<Integer>> adj = new HashMap<>();
        for (int i = 0; i < N; i++) {
            int num = nums[i];
            adj.putIfAbsent(i, new ArrayList<>());

            if (sieve[num] == 0) {
                adj.putIfAbsent(N + num, new ArrayList<>());
                adj.get(i).add(N + num);
                adj.get(N + num).add(i);
                continue;
            }

            while (num > 1) {
                int prime = (sieve[num] == 0) ? num : sieve[num];
                adj.putIfAbsent(N + prime, new ArrayList<>());
                adj.get(i).add(N + prime);
                adj.get(N + prime).add(i);
                while (num % prime == 0) num /= prime;
            }
        }

        Set<Integer> visited = new HashSet<>();
        dfs(0, adj, visited);
        for (int i = 0; i < N; i++) {
            if (!visited.contains(i)) return false;
        }
        return true;
    }

    private void dfs(int node, Map<Integer, List<Integer>> adj, Set<Integer> visited) {
        visited.add(node);
        for (int neighbor : adj.get(node)) {
            if (!visited.contains(neighbor)) {
                dfs(neighbor, adj, visited);
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {boolean}
   */
  canTraverseAllPairs(nums: number[]): boolean {
    const N = nums.length;
    if (N === 1) return true;
    if (nums.includes(1)) return false;

    const MAX = Math.max(...nums);
    const sieve: number[] = new Array(MAX + 1).fill(0);
    for (let p = 2; p * p <= MAX; p++) {
      if (sieve[p] === 0) {
        for (let composite = p * p; composite <= MAX; composite += p) {
          sieve[composite] = p;
        }
      }
    }

    const adj = new Map<number, number[]>();
    for (let i = 0; i < N; i++) {
      if (!adj.has(i)) adj.set(i, []);
      let num = nums[i];

      if (sieve[num] === 0) {
        if (!adj.has(N + num)) adj.set(N + num, []);
        adj.get(i)!.push(N + num);
        adj.get(N + num)!.push(i);
        continue;
      }

      while (num > 1) {
        const prime = sieve[num] === 0 ? num : sieve[num];
        if (!adj.has(N + prime)) adj.set(N + prime, []);
        adj.get(i)!.push(N + prime);
        adj.get(N + prime)!.push(i);
        while (num % prime === 0) num = Math.floor(num / prime);
      }
    }

    const visited = new Set<number>();
    const dfs = (node: number): void => {
      visited.add(node);
      for (const neighbor of adj.get(node) || []) {
        if (!visited.has(neighbor)) {
          dfs(neighbor);
        }
      }
    };

    dfs(0);
    for (let i = 0; i < N; i++) {
      if (!visited.has(i)) return false;
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n \log m)$
- Space complexity: $O(n + m)$

> Where $n$ is the size of the array $nums$ and $m$ is the maximum value in the array.

## 5. Sieve of Eratosthenes + BFS

### Intuition

BFS provides an iterative alternative to DFS for checking graph connectivity. We build the same graph structure connecting indices to prime nodes, then use a queue to explore all reachable nodes starting from index `0`.

### Algorithm

1. Handle edge cases: single element returns `true`; any value of `1` returns `false`.
2. Build a sieve array for smallest prime factors.
3. Construct an adjacency list connecting indices to their prime factor nodes (offset by `N`).
4. Initialize a queue with index `0` and a visited set.
5. Process nodes via BFS, adding unvisited neighbors to the queue.
6. Return `true` if all indices (`0` to `N-1`) were visited.

::tabs-start

```python
class Solution:
    def canTraverseAllPairs(self, nums: List[int]) -> bool:
        N = len(nums)
        if N == 1:
            return True
        if any(num == 1 for num in nums):
            return False

        MAX = max(nums)
        sieve = [0] * (MAX + 1)
        p = 2
        while p * p <= MAX:
            if sieve[p] == 0:
                for composite in range(p * p, MAX + 1, p):
                    sieve[composite] = p
            p += 1

        adj = defaultdict(list)
        for i in range(N):
            num = nums[i]
            if sieve[num] == 0:  # num is prime
                adj[i].append(N + num)
                adj[N + num].append(i)
                continue

            while num > 1:
                prime = sieve[num] if sieve[num] != 0 else num
                adj[i].append(N + prime)
                adj[N + prime].append(i)
                while num % prime == 0:
                    num //= prime

        visited = set()
        queue = deque([0])
        visited.add(0)
        while queue:
            node = queue.popleft()
            for nei in adj[node]:
                if nei not in visited:
                    visited.add(nei)
                    queue.append(nei)

        for i in range(N):
            if i not in visited:
                return False
        return True
```

```java
public class Solution {
    public boolean canTraverseAllPairs(int[] nums) {
        int N = nums.length;
        if (N == 1) return true;
        for (int num : nums) {
            if (num == 1) return false;
        }

        int MAX = Arrays.stream(nums).max().getAsInt();
        int[] sieve = new int[MAX + 1];
        int p = 2;
        while (p * p <= MAX) {
            if (sieve[p] == 0) {
                for (int composite = p * p; composite <= MAX; composite += p) {
                    sieve[composite] = p;
                }
            }
            p++;
        }

        Map<Integer, List<Integer>> adj = new HashMap<>();
        for (int i = 0; i < N; i++) {
            int num = nums[i];
            if (sieve[num] == 0) { // num is prime
                adj.computeIfAbsent(i, k -> new ArrayList<>()).add(N + num);
                adj.computeIfAbsent(N + num, k -> new ArrayList<>()).add(i);
                continue;
            }

            while (num > 1) {
                int prime = (sieve[num] != 0) ? sieve[num] : num;
                adj.computeIfAbsent(i, k -> new ArrayList<>()).add(N + prime);
                adj.computeIfAbsent(N + prime, k -> new ArrayList<>()).add(i);
                while (num % prime == 0) {
                    num /= prime;
                }
            }
        }

        Set<Integer> visited = new HashSet<>();
        Queue<Integer> queue = new LinkedList<>();
        queue.add(0);
        visited.add(0);

        while (!queue.isEmpty()) {
            int node = queue.poll();
            for (int nei : adj.getOrDefault(node, new ArrayList<>())) {
                if (!visited.contains(nei)) {
                    visited.add(nei);
                    queue.add(nei);
                }
            }
        }

        for (int i = 0; i < N; i++) {
            if (!visited.contains(i)) {
                return false;
            }
        }
        return true;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number[]} nums
   * @return {boolean}
   */
  canTraverseAllPairs(nums: number[]): boolean {
    const N = nums.length;
    if (N === 1) return true;
    if (nums.includes(1)) return false;

    const MAX = Math.max(...nums);
    const sieve: number[] = Array(MAX + 1).fill(0);
    let p = 2;
    while (p * p <= MAX) {
      if (sieve[p] === 0) {
        for (let composite = p * p; composite <= MAX; composite += p) {
          sieve[composite] = p;
        }
      }
      p++;
    }

    const adj = new Map<number, number[]>();
    for (let i = 0; i < N; i++) {
      let num = nums[i];
      if (sieve[num] === 0) {
        // num is prime
        if (!adj.has(i)) adj.set(i, []);
        if (!adj.has(N + num)) adj.set(N + num, []);
        adj.get(i)!.push(N + num);
        adj.get(N + num)!.push(i);
        continue;
      }

      while (num > 1) {
        const prime = sieve[num] !== 0 ? sieve[num] : num;
        if (!adj.has(i)) adj.set(i, []);
        if (!adj.has(N + prime)) adj.set(N + prime, []);
        adj.get(i)!.push(N + prime);
        adj.get(N + prime)!.push(i);
        while (num % prime === 0) {
          num = Math.floor(num / prime);
        }
      }
    }

    const visited = new Set<number>();
    const queue = new Queue([0]);
    visited.add(0);

    while (!queue.isEmpty()) {
      const node: number = queue.pop();
      if (adj.has(node)) {
        for (const nei of adj.get(node)!) {
          if (!visited.has(nei)) {
            visited.add(nei);
            queue.push(nei);
          }
        }
      }
    }

    for (let i = 0; i < N; i++) {
      if (!visited.has(i)) {
        return false;
      }
    }
    return true;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n \log m)$
- Space complexity: $O(n + m)$

> Where $n$ is the size of the array $nums$ and $m$ is the maximum value in the array.

## Common Pitfalls

### Not Handling the Value 1 as a Special Case

The number 1 has no prime factors greater than 1, so it cannot share a common factor with any other number. If the array contains 1 and has more than one element, the answer is always `false`. Failing to check for this edge case will cause incorrect results or infinite loops during factorization.

### Forgetting the Single Element Case

When the array has only one element, all pairs are trivially traversable (there are no pairs to check). This should return `true` regardless of the value. Missing this base case leads to incorrect behavior, especially if your factorization or union-find logic assumes at least two elements.

### Incorrect Prime Factorization

When factorizing numbers, you must completely divide out each prime factor before moving to the next. A common bug is incrementing the factor without fully removing it, causing duplicate unions or missed factors. Use a `while` loop to divide out each prime completely: `while (num % prime == 0) num /= prime`.

### Off-by-One Errors in Virtual Prime Nodes

When using Union-Find with virtual nodes for primes (offset by `N`), ensure consistent indexing. Array indices run from `0` to `N-1`, while prime nodes are at positions `N + prime`. Mixing up these offsets or forgetting to add `N` when accessing prime nodes causes incorrect unions and false connectivity results.

### Memory Issues with Large Prime Values

When the maximum value in the array is large (up to 10^5 or 10^6), allocating arrays sized by the maximum value can consume significant memory. Ensure your sieve and Union-Find structures are appropriately sized as `N + MAX + 1` to accommodate both indices and virtual prime nodes without out-of-bounds errors.
