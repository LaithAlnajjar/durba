## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Hash Maps** - Mapping user IDs to their tweets and follow relationships
- **Hash Sets** - Tracking followee relationships with O(1) add/remove/lookup
- **Heap / Priority Queue** - Merging k sorted lists efficiently to find top-k elements
- **Sorting** - Custom comparators for ordering tweets by timestamp

## 1. Sorting

### Intuition

Each user has their own tweets, and they also see tweets from all the people they follow.  
To build the news feed:

1. Collect all tweets from the user.
2. Collect all tweets from every followee.
3. Combine these tweets into one list.
4. Sort them by timestamp (most recent first).
5. Return the first `10` tweet IDs.

This works because sorting guarantees we always pick the latest `10` tweets, regardless of who posted them.

### Algorithm

1. Maintain:
   - `tweetMap[user]` -> list of `(time, tweetId)`
   - `followMap[user]` -> set of users they follow
   - `time` -> increases every time someone posts a tweet

2. **postTweet(user, tweetId)**
   - Store `(current_time, tweetId)` in that user's list
   - Increment global `time`

3. **getNewsFeed(user)**
   - Start with the user's tweets
   - Add tweets from all followees
   - Sort the combined list by time descending
   - Return first `10` tweet IDs

4. **follow(follower, followee)**
   - Add followee to follower's follow-set (ignore if same user)

5. **unfollow(follower, followee)**
   - Remove followee from follow-set if present

::tabs-start

```python
class Twitter:

    def __init__(self):
        self.time = 0
        self.followMap = defaultdict(set)
        self.tweetMap = defaultdict(list)

    def postTweet(self, userId: int, tweetId: int) -> None:
        self.tweetMap[userId].append((self.time, tweetId))
        self.time += 1

    def getNewsFeed(self, userId: int) -> List[int]:
        feed = self.tweetMap[userId][:]
        for followeeId in self.followMap[userId]:
            feed.extend(self.tweetMap[followeeId])

        feed.sort(key=lambda x: -x[0])
        return [tweetId for _, tweetId in feed[:10]]

    def follow(self, followerId: int, followeeId: int) -> None:
        if followerId != followeeId:
            self.followMap[followerId].add(followeeId)

    def unfollow(self, followerId: int, followeeId: int) -> None:
        self.followMap[followerId].discard(followeeId)
```

```java
public class Twitter {
    private int time;
    private Map<Integer, Set<Integer>> followMap;
    private Map<Integer, List<int[]>> tweetMap;

    public Twitter() {
        time = 0;
        followMap = new HashMap<>();
        tweetMap = new HashMap<>();
    }

    public void postTweet(int userId, int tweetId) {
        tweetMap.putIfAbsent(userId, new ArrayList<>());
        tweetMap.get(userId).add(new int[]{time++, tweetId});
    }

    public List<Integer> getNewsFeed(int userId) {
        List<int[]> feed = new ArrayList<>(tweetMap.getOrDefault(userId, new ArrayList<>()));
        for (int followeeId : followMap.getOrDefault(userId, new HashSet<>())) {
            feed.addAll(tweetMap.getOrDefault(followeeId, new ArrayList<>()));
        }
        feed.sort((a, b) -> b[0] - a[0]);
        List<Integer> res = new ArrayList<>();
        for (int i = 0; i < Math.min(10, feed.size()); i++) {
            res.add(feed.get(i)[1]);
        }
        return res;
    }

    public void follow(int followerId, int followeeId) {
        if (followerId != followeeId) {
            followMap.putIfAbsent(followerId, new HashSet<>());
            followMap.get(followerId).add(followeeId);
        }
    }

    public void unfollow(int followerId, int followeeId) {
        followMap.getOrDefault(followerId, new HashSet<>()).remove(followeeId);
    }
}
```

```typescript
class Twitter {
  private time: number;
  private followMap: Map<number, Set<number>>;
  private tweetMap: Map<number, number[][]>;

  constructor() {
    this.time = 0;
    this.followMap = new Map();
    this.tweetMap = new Map();
  }

  /**
   * @param {number} userId
   * @param {number} tweetId
   * @return {void}
   */
  postTweet(userId: number, tweetId: number): void {
    if (!this.tweetMap.has(userId)) this.tweetMap.set(userId, []);
    this.tweetMap.get(userId)!.push([this.time++, tweetId]);
  }

  /**
   * @param {number} userId
   * @return {number[]}
   */
  getNewsFeed(userId: number): number[] {
    let feed = [...(this.tweetMap.get(userId) || [])];
    (this.followMap.get(userId) || new Set<number>()).forEach((followeeId) => {
      feed.push(...(this.tweetMap.get(followeeId) || []));
    });
    feed.sort((a, b) => b[0] - a[0]);
    return feed.slice(0, 10).map((x) => x[1]);
  }

  /**
   * @param {number} followerId
   * @param {number} followeeId
   * @return {void}
   */
  follow(followerId: number, followeeId: number): void {
    if (followerId !== followeeId) {
      if (!this.followMap.has(followerId)) this.followMap.set(followerId, new Set());
      this.followMap.get(followerId)!.add(followeeId);
    }
  }

  /**
   * @param {number} followerId
   * @param {number} followeeId
   * @return {void}
   */
  unfollow(followerId: number, followeeId: number): void {
    if (this.followMap.has(followerId)) {
      this.followMap.get(followerId)!.delete(followeeId);
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * m + t\log t)$ for each $getNewsFeed()$ call and $O(1)$ for remaining methods.
- Space complexity: $O(N * m + N * M)$

> Where $n$ is the total number of $followeeIds$ associated with the $userId$, $m$ is the maximum number of tweets by any user, $t$ is the total number of tweets associated with the $userId$ and its $followeeIds$, $N$ is the total number of $userIds$ and $M$ is the maximum number of followees for any user.

## 2. Heap

### Intuition

Each user can follow many people, and each of those people may have many tweets.  
Instead of combining **all** tweets and sorting them (which is slow), we only need the **`10` most recent tweets**.

We use a **min-heap** (priority queue) because:

- We start by pushing the latest tweet from each followee.
- Smaller `count` means the tweet is more recent.
- When we pop a tweet, we push the next older tweet from that same user.
- We repeat this until we collect `10` tweets.
- One user can still contribute many tweets if they are the most recent.

This ensures:

- We never sort huge lists.
- The heap always contains at most “number of followees” entries.
- We only perform work proportional to the `10` tweets we need.

### Algorithm

1. Maintain:
   - `tweetMap[user]` -> list of `(time, tweetId)`, sorted by recency
   - `followMap[user]` -> set of followees
   - `count` -> a decreasing timestamp for ordering tweets

2. **postTweet(user, tweetId)**
   - Store `(count, tweetId)` in the user's list
   - Decrease `count` (more negative = more recent)

3. **getNewsFeed(user)**
   - Make sure user follows themselves
   - For each followee:
     - Push their most recent tweet into a min-heap:
       `[time, tweetId, followeeId, nextIndex]`
     - This is only the starting state of the merge, not the final candidate set.
   - While heap is not empty and result has < `10` tweets:
     - Pop the most recent tweet
     - Add tweetId to the result
     - If the followee has older tweets, push the next one into the heap
   - Return the collected tweets

4. **follow(follower, followee)**
   - Add followee to the follower's follow-set

5. **unfollow(follower, followee)**
   - Remove followee if present

::tabs-start

```python
class Twitter:
    def __init__(self):
        self.count = 0
        self.tweetMap = defaultdict(list)  # userId -> list of [count, tweetIds]
        self.followMap = defaultdict(set)  # userId -> set of followeeId

    def postTweet(self, userId: int, tweetId: int) -> None:
        self.tweetMap[userId].append([self.count, tweetId])
        self.count -= 1

    def getNewsFeed(self, userId: int) -> List[int]:
        res = []
        minHeap = []

        self.followMap[userId].add(userId)
        for followeeId in self.followMap[userId]:
            if followeeId in self.tweetMap:
                index = len(self.tweetMap[followeeId]) - 1
                count, tweetId = self.tweetMap[followeeId][index]
                heapq.heappush(minHeap, [count, tweetId, followeeId, index - 1])

        while minHeap and len(res) < 10:
            count, tweetId, followeeId, index = heapq.heappop(minHeap)
            res.append(tweetId)
            if index >= 0:
                count, tweetId = self.tweetMap[followeeId][index]
                heapq.heappush(minHeap, [count, tweetId, followeeId, index - 1])
        return res

    def follow(self, followerId: int, followeeId: int) -> None:
        self.followMap[followerId].add(followeeId)

    def unfollow(self, followerId: int, followeeId: int) -> None:
        if followeeId in self.followMap[followerId]:
            self.followMap[followerId].remove(followeeId)
```

```java
public class Twitter {

    private int count;
    private Map<Integer, List<int[]>> tweetMap;
    private Map<Integer, Set<Integer>> followMap;

    public Twitter() {
        count = 0;
        tweetMap = new HashMap<>();
        followMap = new HashMap<>();
    }

    public void postTweet(int userId, int tweetId) {
        tweetMap.computeIfAbsent(userId, k -> new ArrayList<>()).add(new int[]{count--, tweetId});
    }

    public List<Integer> getNewsFeed(int userId) {
        List<Integer> res = new ArrayList<>();
        PriorityQueue<int[]> minHeap = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));

        followMap.computeIfAbsent(userId, k -> new HashSet<>()).add(userId);
        for (int followeeId : followMap.get(userId)) {
            if (tweetMap.containsKey(followeeId)) {
                List<int[]> tweets = tweetMap.get(followeeId);
                int index = tweets.size() - 1;
                int[] tweet = tweets.get(index);
                minHeap.offer(new int[]{tweet[0], tweet[1], followeeId, index});
            }
        }

        while (!minHeap.isEmpty() && res.size() < 10) {
            int[] curr = minHeap.poll();
            res.add(curr[1]);
            int index = curr[3];
            if (index > 0) {
                int[] tweet = tweetMap.get(curr[2]).get(index - 1);
                minHeap.offer(new int[]{tweet[0], tweet[1], curr[2], index - 1});
            }
        }
        return res;
    }

    public void follow(int followerId, int followeeId) {
        followMap.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);
    }

    public void unfollow(int followerId, int followeeId) {
        followMap.computeIfPresent(followerId, (k, v) -> {
            v.remove(followeeId);
            return v;
        });
    }
}
```

```typescript
class Twitter {
  private count: number;
  private tweetMap: Map<number, number[][]>;
  private followMap: Map<number, Set<number>>;

  constructor() {
    this.count = 0;
    this.tweetMap = new Map(); // userId -> array of [count, tweetId]
    this.followMap = new Map(); // userId -> set of followeeIds
  }

  /**
   * @param {number} userId
   * @param {number} tweetId
   * @return {void}
   */
  postTweet(userId: number, tweetId: number): void {
    if (!this.tweetMap.has(userId)) {
      this.tweetMap.set(userId, []);
    }
    this.tweetMap.get(userId)!.push([this.count, tweetId]);
    this.count -= 1;
  }

  /**
   * @param {number} userId
   * @return {number[]}
   */
  getNewsFeed(userId: number): number[] {
    const res: number[] = [];
    if (!this.followMap.has(userId)) {
      this.followMap.set(userId, new Set());
    }
    this.followMap.get(userId)!.add(userId);
    const minHeap = new PriorityQueue((a: number[], b: number[]) => a[0] - b[0]);

    for (const followeeId of this.followMap.get(userId)!) {
      if (this.tweetMap.has(followeeId)) {
        const tweets = this.tweetMap.get(followeeId)!;
        const index = tweets.length - 1;
        const [count, tweetId] = tweets[index];
        minHeap.enqueue([count, tweetId, followeeId, index - 1]);
      }
    }

    while (!minHeap.isEmpty() && res.length < 10) {
      const [count, tweetId, followeeId, nextIndex]: number[] = minHeap.dequeue();
      res.push(tweetId);
      if (nextIndex >= 0) {
        const [olderCount, olderTweetId] = this.tweetMap.get(followeeId)![nextIndex];
        minHeap.enqueue([olderCount, olderTweetId, followeeId, nextIndex - 1]);
      }
    }

    return res;
  }

  /**
   * @param {number} followerId
   * @param {number} followeeId
   * @return {void}
   */
  follow(followerId: number, followeeId: number): void {
    if (!this.followMap.has(followerId)) {
      this.followMap.set(followerId, new Set());
    }
    this.followMap.get(followerId)!.add(followeeId);
  }

  /**
   * @param {number} followerId
   * @param {number} followeeId
   * @return {void}
   */
  unfollow(followerId: number, followeeId: number): void {
    if (this.followMap.has(followerId)) {
      this.followMap.get(followerId)!.delete(followeeId);
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$ for each $getNewsFeed()$ call and $O(1)$ for remaining methods.
- Space complexity: $O(N * m + N * M + n)$

> Where $n$ is the total number of $followeeIds$ associated with the $userId$, $m$ is the maximum number of tweets by any user, $N$ is the total number of $userIds$ and $M$ is the maximum number of followees for any user.

## 3. Heap (Optimal)

### Intuition

The basic heap solution looks at **all tweets of all followees**, which is fast enough but can be improved.

Key observation:

- Each user only cares about the **latest `10` tweets**, because the news feed returns at most `10` items.
- So for each user, instead of storing _all_ tweets, store only their **`10` most recent** tweets.
- This reduces:
  - Memory usage
  - Heap operations
  - Time per query

The trick:

- When a user posts a tweet, append it with a decreasing timestamp (`count`) and keep only the last `10` tweets.
- When getting the news feed:
  - If the user follows many people (>= `10`), keep only the `10` followees with the newest latest tweet by using a max-heap of size `10`.
  - This is safe: if a followee's newest tweet is already too old, none of their older tweets can make the final `10`.
  - Otherwise, push the latest tweet from each followee into a min-heap and keep expanding from the same user after each pop.
- In both cases, we never process more than **`10` tweets per followee**, and never extract more than **`10` results**.

This makes the method very fast even when users post a lot of tweets.

### Algorithm

1. **postTweet(user, tweetId)**
   - Insert `(timestamp, tweetId)` at the end of that user's list.
   - If the list grows beyond `10`, remove the oldest tweet.
   - Decrease global timestamp so newer tweets have smaller values.

2. **getNewsFeed(user)**
   Steps:
   - Ensure user follows themselves.
   - If followees >= `10`:
     - Build a **max-heap** that keeps only the `10` newest latest tweets from followees.
     - Move them into a **min-heap** for final processing.
     - After popping a tweet, push the next older tweet from that same followee.
   - Else:
     - Push the newest tweet from each followee into a min-heap.
   - Repeatedly pop from the heap:
     - Add the tweet to the result
     - Push the next tweet from the same followee (if exists)
     - Stop after `10` tweets
   - Return the collected tweets.

3. **follow(follower, followee)**
   - Add followee to follower's follow-set

4. **unfollow(follower, followee)**
   - Remove the followee if present

::tabs-start

```python
class Twitter:

    def __init__(self):
        self.count = 0
        self.tweetMap = defaultdict(list)  # userId -> list of [count, tweetIds]
        self.followMap = defaultdict(set)  # userId -> set of followeeId

    def postTweet(self, userId: int, tweetId: int) -> None:
        self.tweetMap[userId].append([self.count, tweetId])
        if len(self.tweetMap[userId]) > 10:
            self.tweetMap[userId].pop(0)
        self.count -= 1

    def getNewsFeed(self, userId: int) -> List[int]:
        res = []
        minHeap = []
        self.followMap[userId].add(userId)
        if len(self.followMap[userId]) >= 10:
            maxHeap = []
            for followeeId in self.followMap[userId]:
                if followeeId in self.tweetMap:
                    index = len(self.tweetMap[followeeId]) - 1
                    count, tweetId = self.tweetMap[followeeId][index]
                    heapq.heappush(maxHeap, [-count, tweetId, followeeId, index - 1])
                    if len(maxHeap) > 10:
                        heapq.heappop(maxHeap)
            while maxHeap:
                count, tweetId, followeeId, index = heapq.heappop(maxHeap)
                heapq.heappush(minHeap, [-count, tweetId, followeeId, index])
        else:
            for followeeId in self.followMap[userId]:
                if followeeId in self.tweetMap:
                    index = len(self.tweetMap[followeeId]) - 1
                    count, tweetId = self.tweetMap[followeeId][index]
                    heapq.heappush(minHeap, [count, tweetId, followeeId, index - 1])

        while minHeap and len(res) < 10:
            count, tweetId, followeeId, index = heapq.heappop(minHeap)
            res.append(tweetId)
            if index >= 0:
                count, tweetId = self.tweetMap[followeeId][index]
                heapq.heappush(minHeap, [count, tweetId, followeeId, index - 1])

        return res

    def follow(self, followerId: int, followeeId: int) -> None:
        self.followMap[followerId].add(followeeId)

    def unfollow(self, followerId: int, followeeId: int) -> None:
        if followeeId in self.followMap[followerId]:
            self.followMap[followerId].remove(followeeId)
```

```java
public class Twitter {

    private int count;
    private Map<Integer, List<int[]>> tweetMap;
    private Map<Integer, Set<Integer>> followMap;

    public Twitter() {
        this.count = 0;
        this.tweetMap = new HashMap<>();
        this.followMap = new HashMap<>();
    }

    public void postTweet(int userId, int tweetId) {
        tweetMap.computeIfAbsent(userId, k -> new ArrayList<>())
                .add(new int[]{count, tweetId});
        if (tweetMap.get(userId).size() > 10) {
            tweetMap.get(userId).remove(0);
        }
        count--;
    }

    public List<Integer> getNewsFeed(int userId) {
        List<Integer> res = new ArrayList<>();
        PriorityQueue<int[]> minHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(a[0], b[0])
        );
        followMap.computeIfAbsent(userId, k -> new HashSet<>()).add(userId);
        if (followMap.get(userId).size() >= 10) {
            PriorityQueue<int[]> maxHeap = new PriorityQueue<>(
                (a, b) -> Integer.compare(a[0], b[0])
            );
            for (int followeeId : followMap.get(userId)) {
                if (!tweetMap.containsKey(followeeId)) continue;
                List<int[]> tweets = tweetMap.get(followeeId);
                int index = tweets.size() - 1;
                int[] tweet = tweets.get(index);
                maxHeap.offer(new int[]{-tweet[0], tweet[1], followeeId, index - 1});
                if (maxHeap.size() > 10) {
                    maxHeap.poll();
                }
            }
            while (!maxHeap.isEmpty()) {
                int[] top = maxHeap.poll();
                minHeap.offer(new int[]{-top[0], top[1], top[2], top[3]});
            }
        } else {
            for (int followeeId : followMap.get(userId)) {
                if (!tweetMap.containsKey(followeeId)) continue;
                List<int[]> tweets = tweetMap.get(followeeId);
                int index = tweets.size() - 1;
                int[] tweet = tweets.get(index);
                minHeap.offer(new int[]{tweet[0], tweet[1], followeeId, index - 1});
            }
        }

        while (!minHeap.isEmpty() && res.size() < 10) {
            int[] top = minHeap.poll();
            res.add(top[1]);
            int nextIndex = top[3];
            if (nextIndex >= 0) {
                List<int[]> tweets = tweetMap.get(top[2]);
                int[] nextTweet = tweets.get(nextIndex);
                minHeap.offer(new int[]{nextTweet[0], nextTweet[1], top[2], nextIndex - 1});
            }
        }
        return res;
    }

    public void follow(int followerId, int followeeId) {
        followMap.computeIfAbsent(followerId, k -> new HashSet<>()).add(followeeId);
    }

    public void unfollow(int followerId, int followeeId) {
        if (followMap.containsKey(followerId)) {
            followMap.get(followerId).remove(followeeId);
        }
    }
}
```

```typescript
class Twitter {
  private count: number;
  private tweetMap: Map<number, number[][]>;
  private followMap: Map<number, Set<number>>;

  constructor() {
    this.count = 0;
    this.tweetMap = new Map();
    this.followMap = new Map();
  }

  /**
   * @param {number} userId
   * @param {number} tweetId
   * @return {void}
   */
  postTweet(userId: number, tweetId: number): void {
    if (!this.tweetMap.has(userId)) {
      this.tweetMap.set(userId, []);
    }
    const tweets = this.tweetMap.get(userId)!;
    tweets.push([this.count, tweetId]);
    if (tweets.length > 10) {
      tweets.shift();
    }
    this.count--;
  }

  /**
   * @param {number} userId
   * @return {number[]}
   */
  getNewsFeed(userId: number): number[] {
    const res: number[] = [];
    if (!this.followMap.has(userId)) {
      this.followMap.set(userId, new Set());
    }
    this.followMap.get(userId)!.add(userId);
    const minHeap = new PriorityQueue((a: number[], b: number[]) => a[0] - b[0]);

    if (this.followMap.get(userId)!.size >= 10) {
      const maxHeap = new PriorityQueue((a: number[], b: number[]) => a[0] - b[0]);
      for (const followeeId of this.followMap.get(userId)!) {
        if (!this.tweetMap.has(followeeId)) continue;
        const tweets = this.tweetMap.get(followeeId)!;
        const idx = tweets.length - 1;
        const [cnt, tId] = tweets[idx];
        maxHeap.enqueue([-cnt, tId, followeeId, idx - 1]);
        if (maxHeap.size() > 10) {
          maxHeap.dequeue();
        }
      }
      while (maxHeap.size() > 0) {
        const [negCount, tId, fId, idx]: number[] = maxHeap.dequeue();
        minHeap.enqueue([-negCount, tId, fId, idx]);
      }
    } else {
      for (const followeeId of this.followMap.get(userId)!) {
        if (!this.tweetMap.has(followeeId)) continue;
        const tweets = this.tweetMap.get(followeeId)!;
        const idx = tweets.length - 1;
        const [cnt, tId] = tweets[idx];
        minHeap.enqueue([cnt, tId, followeeId, idx - 1]);
      }
    }

    while (minHeap.size() > 0 && res.length < 10) {
      const [cnt, tId, fId, idx]: number[] = minHeap.dequeue();
      res.push(tId);
      if (idx >= 0) {
        const [olderCount, olderTId] = this.tweetMap.get(fId)![idx];
        minHeap.enqueue([olderCount, olderTId, fId, idx - 1]);
      }
    }
    return res;
  }

  /**
   * @param {number} followerId
   * @param {number} followeeId
   * @return {void}
   */
  follow(followerId: number, followeeId: number): void {
    if (!this.followMap.has(followerId)) {
      this.followMap.set(followerId, new Set());
    }
    this.followMap.get(followerId)!.add(followeeId);
  }

  /**
   * @param {number} followerId
   * @param {number} followeeId
   * @return {void}
   */
  unfollow(followerId: number, followeeId: number): void {
    if (this.followMap.has(followerId)) {
      this.followMap.get(followerId)!.delete(followeeId);
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$ for each $getNewsFeed()$ call and $O(1)$ for remaining methods.
- Space complexity: $O(N * m + N * M + n)$

> Where $n$ is the total number of $followeeIds$ associated with the $userId$, $m$ is the maximum number of tweets by any user ($m$ can be at most $10$), $N$ is the total number of $userIds$ and $M$ is the maximum number of followees for any user.

## Common Pitfalls

### Forgetting to Include User's Own Tweets

When building the news feed, a user should see their own tweets in addition to tweets from people they follow. A common mistake is only iterating through followees without including the user themselves.

```python
# Wrong - missing user's own tweets
for followeeId in self.followMap[userId]:
    # Only gets followees' tweets

# Correct - include user in the feed
self.followMap[userId].add(userId)  # Add self before iterating
for followeeId in self.followMap[userId]:
    # Now includes user's own tweets
```

### Using Wrong Heap Type or Direction

The heap-based solution requires careful attention to whether you need a min-heap or max-heap. Since we want the most recent tweets (highest timestamp), using a min-heap requires negating timestamps, while a max-heap extracts them directly.

```python
# With min-heap, negate count to get max behavior
heapq.heappush(minHeap, [count, tweetId, ...])  # count is negative

# Common mistake: forgetting to negate when using min-heap
heapq.heappush(minHeap, [self.time, tweetId, ...])  # Wrong if time is positive
```

### Allowing Self-Follow in Follow Method

While the news feed logic may internally add the user to their own follow set, the `follow()` method should prevent explicit self-following to avoid duplicate entries or unexpected behavior.

```python
# Wrong - allows self-follow
def follow(self, followerId: int, followeeId: int) -> None:
    self.followMap[followerId].add(followeeId)

# Correct - prevent self-follow
def follow(self, followerId: int, followeeId: int) -> None:
    if followerId != followeeId:
        self.followMap[followerId].add(followeeId)
```
