## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Breadth-First Search (BFS)** - Finding the shortest path in an unweighted graph using level-order traversal
- **Graph Representation** - Building adjacency lists and understanding implicit graphs where nodes are words
- **Hash Maps and Hash Sets** - For O(1) word lookups and tracking visited nodes
- **String Manipulation** - Generating neighbor words by changing one character at a time
- **Queue Data Structure** - Essential for implementing BFS traversal

## 1. Breadth First Search - I

### Intuition

This problem can be modeled as finding the shortest path in an unweighted graph where each word is a node and edges connect words that differ by exactly one character. We precompute the adjacency list by comparing all pairs of words. BFS naturally finds the shortest path because it explores all nodes at distance `k` before any node at distance `k+1`.

### Algorithm

1. Create a mapping from each word to its index in the word list.
2. Build an adjacency list by comparing all word pairs; connect words that differ by exactly one character.
3. Find all words that differ by one character from beginWord and add them to the BFS queue.
4. Process the queue level by level, incrementing the distance counter at each level.
5. When endWord is found, return the current distance. If the queue empties, return 0.

::tabs-start

```python
class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:
        if (endWord not in wordList) or (beginWord == endWord):
            return 0

        n, m = len(wordList), len(wordList[0])
        adj = [[] for _ in range(n)]
        mp = {}
        for i in range(n):
            mp[wordList[i]] = i

        for i in range(n):
            for j in range(i + 1, n):
                cnt = 0
                for k in range(m):
                    if wordList[i][k] != wordList[j][k]:
                        cnt += 1
                if cnt == 1:
                    adj[i].append(j)
                    adj[j].append(i)

        q, res = deque(), 1
        visit = set()
        for i in range(m):
            for c in range(97, 123):
                if chr(c) == beginWord[i]:
                    continue
                word = beginWord[:i] + chr(c) + beginWord[i + 1:]
                if word in mp and mp[word] not in visit:
                    q.append(mp[word])
                    visit.add(mp[word])

        while q:
            res += 1
            for i in range(len(q)):
                node = q.popleft()
                if wordList[node] == endWord:
                    return res
                for nei in adj[node]:
                    if nei not in visit:
                        visit.add(nei)
                        q.append(nei)

        return 0
```

```java
public class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        if (!wordList.contains(endWord) || beginWord.equals(endWord)) {
            return 0;
        }

        int n = wordList.size();
        int m = wordList.get(0).length();
        List<List<Integer>> adj = new ArrayList<>(n);
        for (int i = 0; i < n; i++) {
            adj.add(new ArrayList<>());
        }

        Map<String, Integer> mp = new HashMap<>();
        for (int i = 0; i < n; i++) {
            mp.put(wordList.get(i), i);
        }

        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int cnt = 0;
                for (int k = 0; k < m; k++) {
                    if (wordList.get(i).charAt(k) != wordList.get(j).charAt(k)) {
                        cnt++;
                    }
                }
                if (cnt == 1) {
                    adj.get(i).add(j);
                    adj.get(j).add(i);
                }
            }
        }

        Queue<Integer> q = new LinkedList<>();
        int res = 1;
        Set<Integer> visit = new HashSet<>();

        for (int i = 0; i < m; i++) {
            for (char c = 'a'; c <= 'z'; c++) {
                if (c == beginWord.charAt(i)) {
                    continue;
                }
                String word = beginWord.substring(0, i) + c + beginWord.substring(i + 1);
                if (mp.containsKey(word) && !visit.contains(mp.get(word))) {
                    q.add(mp.get(word));
                    visit.add(mp.get(word));
                }
            }
        }

        while (!q.isEmpty()) {
            res++;
            int size = q.size();
            for (int i = 0; i < size; i++) {
                int node = q.poll();
                if (wordList.get(node).equals(endWord)) {
                    return res;
                }
                for (int nei : adj.get(node)) {
                    if (!visit.contains(nei)) {
                        visit.add(nei);
                        q.add(nei);
                    }
                }
            }
        }

        return 0;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} beginWord
   * @param {string} endWord
   * @param {string[]} wordList
   * @return {number}
   */
  ladderLength(beginWord: string, endWord: string, wordList: string[]): number {
    if (!wordList.includes(endWord) || beginWord === endWord) {
      return 0;
    }

    const n = wordList.length;
    const m = wordList[0].length;
    const adj: number[][] = Array.from({ length: n }, () => []);
    const mp = new Map<string, number>();

    for (let i = 0; i < n; i++) {
      mp.set(wordList[i], i);
    }

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let cnt = 0;
        for (let k = 0; k < m; k++) {
          if (wordList[i][k] !== wordList[j][k]) {
            cnt++;
          }
        }
        if (cnt === 1) {
          adj[i].push(j);
          adj[j].push(i);
        }
      }
    }

    const q = new Queue();
    let res = 1;
    const visit = new Set<number>();

    for (let i = 0; i < m; i++) {
      for (let c = 97; c < 123; c++) {
        if (String.fromCharCode(c) === beginWord[i]) {
          continue;
        }
        const word = beginWord.slice(0, i) + String.fromCharCode(c) + beginWord.slice(i + 1);
        if (mp.has(word) && !visit.has(mp.get(word)!)) {
          q.push(mp.get(word));
          visit.add(mp.get(word)!);
        }
      }
    }

    while (!q.isEmpty()) {
      res++;
      let size = q.size();
      for (let i = 0; i < size; i++) {
        let node: number = q.pop();
        if (wordList[node] === endWord) {
          return res;
        }
        for (let nei of adj[node]) {
          if (!visit.has(nei)) {
            visit.add(nei);
            q.push(nei);
          }
        }
      }
    }

    return 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2 * m)$
- Space complexity: $O(n ^ 2)$

> Where $n$ is the number of words and $m$ is the length of the word.

## 2. Breadth First Search - II

### Intuition

Instead of precomputing the entire adjacency graph, we can generate neighbors on the fly. For each word, we try replacing each character with all 26 letters. If the resulting word exists in our word set, it is a valid neighbor. This approach trades precomputation time for potentially more neighbor generation during `BFS`.

### Algorithm

1. Convert the word list to a set for O(1) lookups.
2. Start BFS from beginWord with distance counter set to 0.
3. For each word in the current level, generate all possible words by changing one character at a time.
4. If a generated word is in the word set, add it to the queue and remove it from the set to mark as visited.
5. Return the distance when endWord is found, or 0 if the queue empties.

::tabs-start

```python
class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:
        if (endWord not in wordList) or (beginWord == endWord):
            return 0
        words, res = set(wordList), 0
        q = deque([beginWord])
        while q:
            res += 1
            for _ in range(len(q)):
                node = q.popleft()
                if node == endWord:
                    return res
                for i in range(len(node)):
                    for c in range(97, 123):
                        if chr(c) == node[i]:
                            continue
                        nei = node[:i] + chr(c) + node[i + 1:]
                        if nei in words:
                            q.append(nei)
                            words.remove(nei)
        return 0
```

```java
public class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        if (!wordList.contains(endWord) || beginWord.equals(endWord)) return 0;
        Set<String> words = new HashSet<>(wordList);
        int res = 0;
        Queue<String> q = new LinkedList<>();
        q.offer(beginWord);

        while (!q.isEmpty()) {
            res++;
            for (int i = q.size(); i > 0; i--) {
                String node = q.poll();
                if (node.equals(endWord)) return res;
                for (int j = 0; j < node.length(); j++) {
                    for (char c = 'a'; c <= 'z'; c++) {
                        if (c == node.charAt(j)) continue;
                        String nei = node.substring(0, j) + c + node.substring(j + 1);
                        if (words.contains(nei)) {
                            q.offer(nei);
                            words.remove(nei);
                        }
                    }
                }
            }
        }
        return 0;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} beginWord
   * @param {string} endWord
   * @param {string[]} wordList
   * @return {number}
   */
  ladderLength(beginWord: string, endWord: string, wordList: string[]): number {
    const words = new Set<string>(wordList);
    if (!words.has(endWord) || beginWord === endWord) {
      return 0;
    }
    let res = 0;
    const q = new Queue([beginWord]);

    while (!q.isEmpty()) {
      res++;
      let len = q.size();
      for (let i = 0; i < len; i++) {
        const node: string = q.pop();
        if (node === endWord) return res;
        for (let j = 0; j < node.length; j++) {
          for (let c = 97; c < 123; c++) {
            if (String.fromCharCode(c) === node[j]) {
              continue;
            }
            const nei = node.slice(0, j) + String.fromCharCode(c) + node.slice(j + 1);
            if (words.has(nei)) {
              q.push(nei);
              words.delete(nei);
            }
          }
        }
      }
    }
    return 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m ^ 2 * n)$
- Space complexity: $O(m ^ 2 * n)$

> Where $n$ is the number of words and $m$ is the length of the word.

## 3. Breadth First Search - III

### Intuition

We can use wildcard patterns to efficiently group words that are one character apart. For each word, create patterns by replacing each character with a wildcard. Words sharing the same pattern are neighbors. This precomputation allows `O(1)` neighbor lookup during `BFS`, as we only need to check the pattern buckets.

### Algorithm

1. For each word in the list (including beginWord), generate patterns by replacing each character with '\*' and group words by these patterns.
2. Start BFS from beginWord, maintaining a visited set.
3. For the current word, generate its patterns and look up all words in corresponding pattern buckets.
4. Add unvisited neighbors to the queue and mark them visited.
5. Return the level count when endWord is reached, or 0 if unreachable.

::tabs-start

```python
class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:
        if endWord not in wordList:
            return 0

        nei = collections.defaultdict(list)
        wordList.append(beginWord)
        for word in wordList:
            for j in range(len(word)):
                pattern = word[:j] + "*" + word[j + 1 :]
                nei[pattern].append(word)

        visit = set([beginWord])
        q = deque([beginWord])
        res = 1
        while q:
            for i in range(len(q)):
                word = q.popleft()
                if word == endWord:
                    return res
                for j in range(len(word)):
                    pattern = word[:j] + "*" + word[j + 1 :]
                    for neiWord in nei[pattern]:
                        if neiWord not in visit:
                            visit.add(neiWord)
                            q.append(neiWord)
            res += 1
        return 0
```

```java
public class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        if (!wordList.contains(endWord)) {
            return 0;
        }

        Map<String, List<String>> nei = new HashMap<>();
        wordList.add(beginWord);
        for (String word : wordList) {
            for (int j = 0; j < word.length(); j++) {
                String pattern = word.substring(0, j) + "*" + word.substring(j + 1);
                nei.computeIfAbsent(pattern, k -> new ArrayList<>()).add(word);
            }
        }

        Set<String> visit = new HashSet<>();
        Queue<String> q = new LinkedList<>();
        q.offer(beginWord);
        int res = 1;
        while (!q.isEmpty()) {
            int size = q.size();
            for (int i = 0; i < size; i++) {
                String word = q.poll();
                if (word.equals(endWord)) {
                    return res;
                }
                for (int j = 0; j < word.length(); j++) {
                    String pattern = word.substring(0, j) + "*" + word.substring(j + 1);
                    for (String neiWord : nei.getOrDefault(pattern, Collections.emptyList())) {
                        if (!visit.contains(neiWord)) {
                            visit.add(neiWord);
                            q.offer(neiWord);
                        }
                    }
                }
            }
            res++;
        }
        return 0;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} beginWord
   * @param {string} endWord
   * @param {string[]} wordList
   * @return {number}
   */
  ladderLength(beginWord: string, endWord: string, wordList: string[]): number {
    if (!wordList.includes(endWord)) {
      return 0;
    }

    const nei: { [key: string]: string[] } = {};
    wordList.push(beginWord);
    for (const word of wordList) {
      for (let j = 0; j < word.length; ++j) {
        const pattern = word.substring(0, j) + '*' + word.substring(j + 1);
        if (!nei[pattern]) {
          nei[pattern] = [];
        }
        nei[pattern].push(word);
      }
    }

    const visit = new Set<string>([beginWord]);
    const q = new Queue([beginWord]);
    let res = 1;
    while (!q.isEmpty()) {
      const size = q.size();
      for (let i = 0; i < size; ++i) {
        const word: string = q.pop();
        if (word === endWord) {
          return res;
        }
        for (let j = 0; j < word.length; ++j) {
          const pattern = word.substring(0, j) + '*' + word.substring(j + 1);
          for (const neiWord of nei[pattern]) {
            if (!visit.has(neiWord)) {
              visit.add(neiWord);
              q.push(neiWord);
            }
          }
        }
      }
      ++res;
    }
    return 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m ^ 2 * n)$
- Space complexity: $O(m ^ 2 * n)$

> Where $n$ is the number of words and $m$ is the length of the word.

## 4. Meet In The Middle (BFS)

### Intuition

Standard `BFS` explores exponentially more nodes as distance increases. By running two `BFS` searches simultaneously from `beginWord` and `endWord`, we can meet in the middle, effectively halving the search depth and dramatically reducing the search space. At each step, we expand the smaller frontier to balance the workload.

### Algorithm

1. Initialize two queues: one from beginWord and one from endWord.
2. Maintain two maps tracking the distance from each end for visited words.
3. Always expand the smaller queue to minimize work.
4. For each word, generate neighbors by changing one character at a time.
5. If a neighbor is already visited by the other search, return the sum of both distances.
6. Otherwise, if unvisited by the current search, add to queue and record distance.

::tabs-start

```python
class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:
        if endWord not in wordList or beginWord == endWord:
            return 0
        m = len(wordList[0])
        wordSet = set(wordList)
        qb, qe = deque([beginWord]), deque([endWord])
        fromBegin, fromEnd = {beginWord: 1}, {endWord: 1}

        while qb and qe:
            if len(qb) > len(qe):
                qb, qe = qe, qb
                fromBegin, fromEnd = fromEnd, fromBegin
            for _ in range(len(qb)):
                word = qb.popleft()
                steps = fromBegin[word]
                for i in range(m):
                    for c in range(97, 123):
                        if chr(c) == word[i]:
                            continue
                        nei = word[:i] + chr(c) + word[i + 1:]
                        if nei not in wordSet:
                            continue
                        if nei in fromEnd:
                            return steps + fromEnd[nei]
                        if nei not in fromBegin:
                            fromBegin[nei] = steps + 1
                            qb.append(nei)
        return 0
```

```java
public class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        if (!wordList.contains(endWord) || beginWord.equals(endWord))
            return 0;
        int m = wordList.get(0).length();
        Set<String> wordSet = new HashSet<>(wordList);
        Queue<String> qb = new LinkedList<>(), qe = new LinkedList<>();
        Map<String, Integer> fromBegin = new HashMap<>();
        Map<String, Integer> fromEnd = new HashMap<>();
        qb.add(beginWord);
        qe.add(endWord);
        fromBegin.put(beginWord, 1);
        fromEnd.put(endWord, 1);

        while (!qb.isEmpty() && !qe.isEmpty()) {
            if (qb.size() > qe.size()) {
                Queue<String> tempQ = qb;
                qb = qe;
                qe = tempQ;
                Map<String, Integer> tempMap = fromBegin;
                fromBegin = fromEnd;
                fromEnd = tempMap;
            }
            int size = qb.size();
            for (int k = 0; k < size; k++) {
                String word = qb.poll();
                int steps = fromBegin.get(word);
                for (int i = 0; i < m; i++) {
                    for (char c = 'a'; c <= 'z'; c++) {
                        if (c == word.charAt(i))
                            continue;
                        String nei = word.substring(0, i) +
                                     c + word.substring(i + 1);
                        if (!wordSet.contains(nei))
                            continue;
                        if (fromEnd.containsKey(nei))
                            return steps + fromEnd.get(nei);
                        if (!fromBegin.containsKey(nei)) {
                            fromBegin.put(nei, steps + 1);
                            qb.add(nei);
                        }
                    }
                }
            }
        }
        return 0;
    }
}
```

```typescript
class Solution {
  /**
   * @param {string} beginWord
   * @param {string} endWord
   * @param {string[]} wordList
   * @return {number}
   */
  ladderLength(beginWord: string, endWord: string, wordList: string[]): number {
    if (!wordList.includes(endWord) || beginWord === endWord) {
      return 0;
    }
    const m = wordList[0].length;
    const wordSet = new Set<string>(wordList);
    let qb = new Queue([beginWord]);
    let qe = new Queue([endWord]);
    let fromBegin: { [key: string]: number } = { [beginWord]: 1 };
    let fromEnd: { [key: string]: number } = { [endWord]: 1 };

    while (!qb.isEmpty() && !qe.isEmpty()) {
      if (qb.size() > qe.size()) {
        [qb, qe] = [qe, qb];
        [fromBegin, fromEnd] = [fromEnd, fromBegin];
      }
      const size = qb.size();
      for (let k = 0; k < size; k++) {
        const word: string = qb.pop();
        const steps = fromBegin[word];
        for (let i = 0; i < m; i++) {
          for (let c = 97; c <= 122; c++) {
            if (String.fromCharCode(c) === word[i]) continue;
            const nei = word.slice(0, i) + String.fromCharCode(c) + word.slice(i + 1);
            if (!wordSet.has(nei)) continue;
            if (fromEnd[nei] !== undefined) return steps + fromEnd[nei];
            if (fromBegin[nei] === undefined) {
              fromBegin[nei] = steps + 1;
              qb.push(nei);
            }
          }
        }
      }
    }
    return 0;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m ^ 2 * n)$
- Space complexity: $O(m ^ 2 * n)$

> Where $n$ is the number of words and $m$ is the length of the word.

## Common Pitfalls

### Returning Distance Instead of Word Count

The problem asks for the number of words in the transformation sequence, not the number of transformations (edges). Off-by-one errors occur when returning the edge count instead of the node count.

```python
# Wrong: returns number of transformations
res = 0  # starts at 0, counts edges
while q:
    res += 1
    # ...
    if word == endWord:
        return res  # off by one

# Correct: count includes beginWord
res = 1  # starts at 1, counts nodes
```

### Forgetting to Check if endWord Exists in wordList

If the endWord is not in the word list, transformation is impossible. Skipping this check leads to unnecessary BFS traversal and potential incorrect results.

```python
# Wrong: missing check
def ladderLength(beginWord, endWord, wordList):
    # starts BFS immediately...

# Correct: check first
if endWord not in wordList:
    return 0
```

### Not Marking Words as Visited Before Adding to Queue

Adding a word to the queue without immediately marking it visited allows the same word to be added multiple times from different neighbors, causing duplicate processing and incorrect distance calculations.

```python
# Wrong: mark visited when dequeuing
node = q.popleft()
visit.add(node)  # too late, duplicates already in queue

# Correct: mark visited when enqueuing
if nei in words and nei not in visit:
    visit.add(nei)  # mark immediately
    q.append(nei)
```

### Comparing Characters at Same Position in Neighbor Generation

When generating neighbor words by changing one character, forgetting to skip the original character at each position generates the same word as a "neighbor."

```python
# Wrong: includes original word as neighbor
for c in 'abcdefghijklmnopqrstuvwxyz':
    nei = word[:i] + c + word[i+1:]  # when c == word[i]

# Correct: skip the original character
for c in 'abcdefghijklmnopqrstuvwxyz':
    if c == word[i]:
        continue
    nei = word[:i] + c + word[i+1:]
```

### Using DFS Instead of BFS for Shortest Path

DFS finds _a_ path but not necessarily the shortest. BFS guarantees the shortest path in an unweighted graph by exploring all nodes at distance k before distance k+1.

```python
# Wrong: DFS may find longer path first
def dfs(word, depth):
    if word == endWord:
        return depth
    for nei in getNeighbors(word):
        result = dfs(nei, depth + 1)
        if result:
            return result  # not necessarily shortest

# Correct: BFS guarantees shortest path
while q:
    word = q.popleft()
    if word == endWord:
        return distance[word]  # guaranteed shortest
```
