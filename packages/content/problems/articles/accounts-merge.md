## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Maps** - Using dictionaries to map keys to values and track relationships
- **Graph Representation** - Building adjacency lists from problem constraints
- **DFS/BFS Traversal** - Exploring all nodes in a connected component
- **Union-Find (Disjoint Set Union)** - Understanding how to efficiently merge and query sets (for optimal solution)
- **Connected Components** - Recognizing when a problem is about grouping related elements

## 1. Depth First Search

### Intuition

This is a graph connectivity problem in disguise. If two accounts share an email, they belong to the same person and should be merged. We can model this as a graph where emails are nodes, and emails within the same account are connected by edges. Finding all emails belonging to one person becomes finding all nodes in a connected component. `dfs` naturally explores an entire component, collecting all connected emails.

### Algorithm

1. Assign a unique index to each email and track which account it first appeared in.
2. Build an adjacency list connecting consecutive emails within each account.
3. For each unvisited email, run `dfs` to collect all emails in that connected component.
4. Group the collected emails by the account index of the starting email.
5. For each group, sort the emails and prepend the account name.
6. Return the merged accounts.

::tabs-start

```python
class Solution:
    def accountsMerge(self, accounts: List[List[str]]) -> List[List[str]]:
        n = len(accounts)
        emailIdx = {} # email -> id
        emails = [] # set of emails of all accounts
        emailToAcc = {} # email_index -> account_Id

        m = 0
        for accId, a in enumerate(accounts):
            for i in range(1, len(a)):
                email = a[i]
                if email in emailIdx:
                    continue
                emails.append(email)
                emailIdx[email] = m
                emailToAcc[m] = accId
                m += 1

        adj = [[] for _ in range(m)]
        for a in accounts:
            for i in range(2, len(a)):
                id1 = emailIdx[a[i]]
                id2 = emailIdx[a[i - 1]]
                adj[id1].append(id2)
                adj[id2].append(id1)

        emailGroup = defaultdict(list) # index of acc -> list of emails
        visited = [False] * m
        def dfs(node, accId):
            visited[node] = True
            emailGroup[accId].append(emails[node])
            for nei in adj[node]:
                if not visited[nei]:
                    dfs(nei, accId)

        for i in range(m):
            if not visited[i]:
                dfs(i, emailToAcc[i])

        res = []
        for accId in emailGroup:
            name = accounts[accId][0]
            res.append([name] + sorted(emailGroup[accId]))

        return res
```

```java
public class Solution {
    private Map<String, Integer> emailIdx = new HashMap<>(); // email -> id
    private List<String> emails = new ArrayList<>(); // set of emails of all accounts
    private Map<Integer, Integer> emailToAcc = new HashMap<>(); // email_index -> account_Id
    private List<List<Integer>> adj;
    private Map<Integer, List<String>> emailGroup = new HashMap<>(); // index of acc -> list of emails
    private boolean[] visited;

    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        int n = accounts.size();
        int m = 0;

        // Build email index and mappings
        for (int accId = 0; accId < n; accId++) {
            List<String> account = accounts.get(accId);
            for (int i = 1; i < account.size(); i++) {
                String email = account.get(i);
                if (!emailIdx.containsKey(email)) {
                    emails.add(email);
                    emailIdx.put(email, m);
                    emailToAcc.put(m, accId);
                    m++;
                }
            }
        }

        // Build adjacency list
        adj = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            adj.add(new ArrayList<>());
        }
        for (List<String> account : accounts) {
            for (int i = 2; i < account.size(); i++) {
                int id1 = emailIdx.get(account.get(i));
                int id2 = emailIdx.get(account.get(i - 1));
                adj.get(id1).add(id2);
                adj.get(id2).add(id1);
            }
        }

        // Initialize visited array
        visited = new boolean[m];

        // DFS traversal
        for (int i = 0; i < m; i++) {
            if (!visited[i]) {
                int accId = emailToAcc.get(i);
                emailGroup.putIfAbsent(accId, new ArrayList<>());
                dfs(i, accId);
            }
        }

        // Build result
        List<List<String>> res = new ArrayList<>();
        for (int accId : emailGroup.keySet()) {
            List<String> group = emailGroup.get(accId);
            Collections.sort(group);
            List<String> merged = new ArrayList<>();
            merged.add(accounts.get(accId).get(0));
            merged.addAll(group);
            res.add(merged);
        }

        return res;
    }

    private void dfs(int node, int accId) {
        visited[node] = true;
        emailGroup.get(accId).add(emails.get(node));
        for (int neighbor : adj.get(node)) {
            if (!visited[neighbor]) {
                dfs(neighbor, accId);
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[][]} accounts
   * @return {string[][]}
   */
  accountsMerge(accounts: string[][]): string[][] {
    const emailIdx = new Map<string, number>(); // email -> id
    const emails: string[] = []; // set of emails of all accounts
    const emailToAcc = new Map<number, number>(); // email_index -> account_Id
    const adj: number[][] = [];
    const emailGroup = new Map<number, string[]>(); // index of acc -> list of emails
    let visited: boolean[] = [];

    const n = accounts.length;
    let m = 0;

    // Build email index and mappings
    for (let accId = 0; accId < n; accId++) {
      const account = accounts[accId];
      for (let i = 1; i < account.length; i++) {
        const email = account[i];
        if (!emailIdx.has(email)) {
          emails.push(email);
          emailIdx.set(email, m);
          emailToAcc.set(m, accId);
          m++;
        }
      }
    }

    // Build adjacency list
    for (let i = 0; i < m; i++) {
      adj.push([]);
    }
    for (const account of accounts) {
      for (let i = 2; i < account.length; i++) {
        const id1 = emailIdx.get(account[i])!;
        const id2 = emailIdx.get(account[i - 1])!;
        adj[id1].push(id2);
        adj[id2].push(id1);
      }
    }

    // Initialize visited array
    visited = Array(m).fill(false);

    // DFS traversal
    const dfs = (node: number, accId: number): void => {
      visited[node] = true;
      emailGroup.get(accId)!.push(emails[node]);
      for (const neighbor of adj[node]) {
        if (!visited[neighbor]) {
          dfs(neighbor, accId);
        }
      }
    };

    for (let i = 0; i < m; i++) {
      if (!visited[i]) {
        const accId = emailToAcc.get(i)!;
        if (!emailGroup.has(accId)) {
          emailGroup.set(accId, []);
        }
        dfs(i, accId);
      }
    }

    // Build result
    const res: string[][] = [];
    for (const [accId, group] of emailGroup.entries()) {
      group.sort();
      const merged = [accounts[accId][0], ...group];
      res.push(merged);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((n * m)\log (n * m))$
- Space complexity: $O(n * m)$

> Where $n$ is the number of accounts and $m$ is the number of emails.

## 2. Breadth First Search

### Intuition

`bfs` provides an alternative way to explore connected components. Starting from any unvisited email, we use a queue to visit all reachable emails level by level. Each email we dequeue gets added to the current component, and its unvisited neighbors are enqueued. The result is the same as `dfs`, but `bfs` uses iteration with a queue instead of recursion.

### Algorithm

1. Assign a unique index to each email and track which account it first appeared in.
2. Build an adjacency list connecting consecutive emails within each account.
3. For each unvisited email, start `bfs`:
   - Initialize a queue with the starting email and mark it visited.
   - While the queue is not empty, dequeue an email, add it to the current group, and enqueue its unvisited neighbors.
4. Group the collected emails by the account index of the starting email.
5. For each group, sort the emails and prepend the account name.
6. Return the merged accounts.

::tabs-start

```python
class Solution:
    def accountsMerge(self, accounts: List[List[str]]) -> List[List[str]]:
        n = len(accounts)
        emailIdx = {} # email -> id
        emails = [] # set of emails of all accounts
        emailToAcc = {} # email_index -> account_Id

        m = 0
        for accId, a in enumerate(accounts):
            for i in range(1, len(a)):
                email = a[i]
                if email in emailIdx:
                    continue
                emails.append(email)
                emailIdx[email] = m
                emailToAcc[m] = accId
                m += 1

        adj = [[] for _ in range(m)]
        for a in accounts:
            for i in range(2, len(a)):
                id1 = emailIdx[a[i]]
                id2 = emailIdx[a[i - 1]]
                adj[id1].append(id2)
                adj[id2].append(id1)

        emailGroup = defaultdict(list) # index of acc -> list of emails
        visited = [False] * m

        def bfs(start, accId):
            queue = deque([start])
            visited[start] = True
            while queue:
                node = queue.popleft()
                emailGroup[accId].append(emails[node])
                for nei in adj[node]:
                    if not visited[nei]:
                        visited[nei] = True
                        queue.append(nei)

        for i in range(m):
            if not visited[i]:
                bfs(i, emailToAcc[i])

        res = []
        for accId in emailGroup:
            name = accounts[accId][0]
            res.append([name] + sorted(emailGroup[accId]))

        return res
```

```java
public class Solution {
    private Map<String, Integer> emailIdx = new HashMap<>(); // email -> id
    private List<String> emails = new ArrayList<>(); // set of emails of all accounts
    private Map<Integer, Integer> emailToAcc = new HashMap<>(); // email_index -> account_Id
    private List<List<Integer>> adj;
    private Map<Integer, List<String>> emailGroup = new HashMap<>(); // index of acc -> list of emails
    private boolean[] visited;

    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        int n = accounts.size();
        int m = 0;

        // Build email index and mappings
        for (int accId = 0; accId < n; accId++) {
            List<String> account = accounts.get(accId);
            for (int i = 1; i < account.size(); i++) {
                String email = account.get(i);
                if (!emailIdx.containsKey(email)) {
                    emails.add(email);
                    emailIdx.put(email, m);
                    emailToAcc.put(m, accId);
                    m++;
                }
            }
        }

        // Build adjacency list
        adj = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            adj.add(new ArrayList<>());
        }
        for (List<String> account : accounts) {
            for (int i = 2; i < account.size(); i++) {
                int id1 = emailIdx.get(account.get(i));
                int id2 = emailIdx.get(account.get(i - 1));
                adj.get(id1).add(id2);
                adj.get(id2).add(id1);
            }
        }

        // Initialize visited array
        visited = new boolean[m];

        // BFS traversal
        for (int i = 0; i < m; i++) {
            if (!visited[i]) {
                int accId = emailToAcc.get(i);
                emailGroup.putIfAbsent(accId, new ArrayList<>());
                bfs(i, accId);
            }
        }

        // Build result
        List<List<String>> res = new ArrayList<>();
        for (int accId : emailGroup.keySet()) {
            List<String> group = emailGroup.get(accId);
            Collections.sort(group);
            List<String> merged = new ArrayList<>();
            merged.add(accounts.get(accId).get(0));
            merged.addAll(group);
            res.add(merged);
        }

        return res;
    }

    private void bfs(int start, int accId) {
        Queue<Integer> queue = new LinkedList<>();
        queue.offer(start);
        visited[start] = true;

        while (!queue.isEmpty()) {
            int node = queue.poll();
            emailGroup.get(accId).add(emails.get(node));
            for (int neighbor : adj.get(node)) {
                if (!visited[neighbor]) {
                    visited[neighbor] = true;
                    queue.offer(neighbor);
                }
            }
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {string[][]} accounts
   * @return {string[][]}
   */
  accountsMerge(accounts: string[][]): string[][] {
    const emailIdx = new Map<string, number>(); // email -> id
    const emails: string[] = []; // set of emails of all accounts
    const emailToAcc = new Map<number, number>(); // email_index -> account_Id
    const adj: number[][] = [];
    const emailGroup = new Map<number, string[]>(); // index of acc -> list of emails
    let visited: boolean[] = [];

    const n = accounts.length;
    let m = 0;

    // Build email index and mappings
    for (let accId = 0; accId < n; accId++) {
      const account = accounts[accId];
      for (let i = 1; i < account.length; i++) {
        const email = account[i];
        if (!emailIdx.has(email)) {
          emails.push(email);
          emailIdx.set(email, m);
          emailToAcc.set(m, accId);
          m++;
        }
      }
    }

    // Build adjacency list
    for (let i = 0; i < m; i++) {
      adj.push([]);
    }
    for (const account of accounts) {
      for (let i = 2; i < account.length; i++) {
        const id1 = emailIdx.get(account[i])!;
        const id2 = emailIdx.get(account[i - 1])!;
        adj[id1].push(id2);
        adj[id2].push(id1);
      }
    }

    // Initialize visited array
    visited = Array(m).fill(false);

    // BFS traversal
    const bfs = (start: number, accId: number): void => {
      const queue = new Queue([start]);
      visited[start] = true;

      while (!queue.isEmpty()) {
        const node: number = queue.pop();
        emailGroup.get(accId)!.push(emails[node]);
        for (const neighbor of adj[node]) {
          if (!visited[neighbor]) {
            visited[neighbor] = true;
            queue.push(neighbor);
          }
        }
      }
    };

    for (let i = 0; i < m; i++) {
      if (!visited[i]) {
        const accId = emailToAcc.get(i)!;
        if (!emailGroup.has(accId)) {
          emailGroup.set(accId, []);
        }
        bfs(i, accId);
      }
    }

    // Build result
    const res: string[][] = [];
    for (const [accId, group] of emailGroup.entries()) {
      group.sort();
      const merged = [accounts[accId][0], ...group];
      res.push(merged);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((n * m)\log (n * m))$
- Space complexity: $O(n * m)$

> Where $n$ is the number of accounts and $m$ is the number of emails.

## 3. Disjoint Set Union

### Intuition

Union-Find (Disjoint Set Union) is designed for exactly this type of problem: grouping elements into disjoint sets and merging sets efficiently. Instead of building a graph and traversing it, we assign each account an ID and union accounts that share an email. When we see an email for the first time, we record which account it belongs to. If we see it again, we union the current account with the one that first owned it. After processing all accounts, we group emails by their account's root representative.

### Algorithm

1. Initialize Union-Find with one node per account.
2. Create a map from email to the first account index that contains it.
3. For each account's emails:
   - If the email was seen before, union the current account with the previous owner.
   - Otherwise, record the current account as the owner.
4. For each email, find the root of its owning account and group emails by `root`.
5. For each group, sort the emails and prepend the account name.
6. Return the merged accounts.

::tabs-start

```python
class UnionFind:
    def __init__(self, n):
        self.par = [i for i in range(n)]
        self.rank = [1] * n

    def find(self, x):
        while x != self.par[x]:
            self.par[x] = self.par[self.par[x]]
            x = self.par[x]
        return x

    def union(self, x1, x2):
        p1, p2 = self.find(x1), self.find(x2)
        if p1 == p2:
            return False
        if self.rank[p1] > self.rank[p2]:
            self.par[p2] = p1
            self.rank[p1] += self.rank[p2]
        else:
            self.par[p1] = p2
            self.rank[p2] += self.rank[p1]
        return True

class Solution:
    def accountsMerge(self, accounts: List[List[str]]) -> List[List[str]]:
        uf = UnionFind(len(accounts))
        emailToAcc = {}  # email -> index of acc

        for i, a in enumerate(accounts):
            for e in a[1:]:
                if e in emailToAcc:
                    uf.union(i, emailToAcc[e])
                else:
                    emailToAcc[e] = i

        emailGroup = defaultdict(list)  # index of acc -> list of emails
        for e, i in emailToAcc.items():
            leader = uf.find(i)
            emailGroup[leader].append(e)

        res = []
        for i, emails in emailGroup.items():
            name = accounts[i][0]
            res.append([name] + sorted(emailGroup[i]))
        return res
```

```java
class UnionFind {
    private int[] parent;
    private int[] rank;

    public UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            rank[i] = 1;
        }
    }

    public int find(int x) {
        if (x != parent[x]) {
            parent[x] = find(parent[x]);
        }
        return parent[x];
    }

    public boolean union(int x1, int x2) {
        int p1 = find(x1);
        int p2 = find(x2);
        if (p1 == p2) {
            return false;
        }
        if (rank[p1] > rank[p2]) {
            parent[p2] = p1;
            rank[p1] += rank[p2];
        } else {
            parent[p1] = p2;
            rank[p2] += rank[p1];
        }
        return true;
    }
}

public class Solution {
    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        int n = accounts.size();
        UnionFind uf = new UnionFind(n);
        Map<String, Integer> emailToAcc = new HashMap<>(); // email -> index of acc

        // Build union-find structure
        for (int i = 0; i < n; i++) {
            List<String> account = accounts.get(i);
            for (int j = 1; j < account.size(); j++) {
                String email = account.get(j);
                if (emailToAcc.containsKey(email)) {
                    uf.union(i, emailToAcc.get(email));
                } else {
                    emailToAcc.put(email, i);
                }
            }
        }

        // Group emails by leader account
        Map<Integer, List<String>> emailGroup = new HashMap<>(); // index of acc -> list of emails
        for (Map.Entry<String, Integer> entry : emailToAcc.entrySet()) {
            String email = entry.getKey();
            int accId = entry.getValue();
            int leader = uf.find(accId);
            emailGroup.putIfAbsent(leader, new ArrayList<>());
            emailGroup.get(leader).add(email);
        }

        // Build result
        List<List<String>> res = new ArrayList<>();
        for (Map.Entry<Integer, List<String>> entry : emailGroup.entrySet()) {
            int accId = entry.getKey();
            List<String> emails = entry.getValue();
            Collections.sort(emails);
            List<String> merged = new ArrayList<>();
            merged.add(accounts.get(accId).get(0)); // Add account name
            merged.addAll(emails);
            res.add(merged);
        }

        return res;
    }
}
```

```typescript
class UnionFind {
  private parent: number[];
  private rank: number[];

  /**
   * @constructor
   * @param {number} n
   */
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(1);
  }

  /**
   * @param {number} x
   * @return {number}
   */
  find(x: number): number {
    if (x !== this.parent[x]) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  /**
   * @param {number} x1
   * @param {number} x2
   * @return {boolean}
   */
  union(x1: number, x2: number): boolean {
    const p1 = this.find(x1);
    const p2 = this.find(x2);
    if (p1 === p2) {
      return false;
    }
    if (this.rank[p1] > this.rank[p2]) {
      this.parent[p2] = p1;
      this.rank[p1] += this.rank[p2];
    } else {
      this.parent[p1] = p2;
      this.rank[p2] += this.rank[p1];
    }
    return true;
  }
}

class Solution {
  /**
   * @param {string[][]} accounts
   * @return {string[][]}
   */
  accountsMerge(accounts: string[][]): string[][] {
    const n = accounts.length;
    const uf = new UnionFind(n);
    const emailToAcc = new Map<string, number>(); // email -> index of acc

    // Build union-find structure
    for (let i = 0; i < n; i++) {
      for (let j = 1; j < accounts[i].length; j++) {
        const email = accounts[i][j];
        if (emailToAcc.has(email)) {
          uf.union(i, emailToAcc.get(email)!);
        } else {
          emailToAcc.set(email, i);
        }
      }
    }

    // Group emails by leader account
    const emailGroup = new Map<number, string[]>(); // index of acc -> list of emails
    for (const [email, accId] of emailToAcc.entries()) {
      const leader = uf.find(accId);
      if (!emailGroup.has(leader)) {
        emailGroup.set(leader, []);
      }
      emailGroup.get(leader)!.push(email);
    }

    // Build result
    const res: string[][] = [];
    for (const [accId, emails] of emailGroup.entries()) {
      emails.sort();
      const merged = [accounts[accId][0], ...emails];
      res.push(merged);
    }

    return res;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O((n * m)\log (n * m))$
- Space complexity: $O(n * m)$

> Where $n$ is the number of accounts and $m$ is the number of emails.

## Common Pitfalls

### Treating Same Name as Same Person

Two accounts with the same name are NOT necessarily the same person. They are only the same person if they share at least one email. Merging accounts based solely on name will produce incorrect results.

```python
# Wrong: merging by name
if accounts[i][0] == accounts[j][0]:
    merge(i, j)
# Correct: merge only when emails overlap
if email in emailToAccount:
    union(i, emailToAccount[email])
```

### Forgetting to Sort Emails in Output

The problem requires emails in each merged account to be sorted in lexicographical order. Forgetting this step will produce results in arbitrary order that may fail validation.

### Using Wrong Account Name After Merging

When merging accounts, you must use the name from one of the original accounts in the merged group. A common mistake is losing track of which account's name to use, especially in Union-Find where you need to get the name from the representative's original account.
