## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Sorting** - Ordering meetings by start time to process them chronologically
- **Heap / Priority Queue** - Efficiently finding the minimum element (earliest available room or end time)
- **Simulation** - Tracking state changes over time as meetings are assigned and rooms become available
- **Greedy Selection** - Choosing the optimal room based on availability and room number constraints

## 1. Sorting + Brute Force

### Intuition

Meetings must be processed in order of their start times. For each meeting, we check rooms in order from `0` to `n - 1`. If a room is free by the meeting's start time, we assign the meeting there. Otherwise, we find the room that becomes free earliest and delay the meeting until that room is available. We track how many meetings each room hosts and return the room with the most meetings, breaking ties by smallest room number.

### Algorithm

1. Sort meetings by start time.
2. Initialize arrays `rooms` (end times) and `meeting_count`, both of size `n`.
3. For each meeting `(start, end)`:
   - Scan rooms `0` to `n` - `1`. If `rooms[i]` <= `start`, assign the meeting: set `rooms[i]` = `end`, increment `meeting_count[i]`, and move to the next meeting.
   - While scanning, track `min_room` as the room with the earliest end time.
   - If no room is free, assign to `min_room`: set `rooms[min_room]` += `(end - start)` and increment `meeting_count[min_room]`.
4. Return the index with the maximum count (smallest index on ties).

::tabs-start

```python
class Solution:
    def mostBooked(self, n: int, meetings: List[List[int]]) -> int:
        meetings.sort()
        rooms = [0] * n # end time of meetings in rooms
        meeting_count = [0] * n

        for s, e in meetings:
            min_room = 0
            found = False
            for i in range(n):
                if rooms[i] <= s:
                    found = True
                    meeting_count[i] += 1
                    rooms[i] = e
                    break

                if rooms[min_room] > rooms[i]:
                    min_room = i
            if found:
                continue
            meeting_count[min_room] += 1
            rooms[min_room] += e - s

        return meeting_count.index(max(meeting_count))
```

```java
public class Solution {
    public int mostBooked(int n, int[][] meetings) {
        Arrays.sort(meetings, (a, b) -> Integer.compare(a[0], b[0]));
        long[] rooms = new long[n]; // end times of meetings in rooms
        int[] meetingCount = new int[n];

        for (int[] meeting : meetings) {
            int start = meeting[0], end = meeting[1];
            int minRoom = 0;
            boolean found = false;

            for (int i = 0; i < n; i++) {
                if (rooms[i] <= start) {
                    meetingCount[i]++;
                    rooms[i] = end;
                    found = true;
                    break;
                }
                if (rooms[minRoom] > rooms[i]) {
                    minRoom = i;
                }
            }
            if (found) continue;

            meetingCount[minRoom]++;
            rooms[minRoom] += end - start;
        }

        int maxIndex = 0;
        for (int i = 1; i < n; i++) {
            if (meetingCount[i] > meetingCount[maxIndex]) {
                maxIndex = i;
            }
        }
        return maxIndex;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} meetings
   * @return {number}
   */
  mostBooked(n: number, meetings: number[][]): number {
    meetings.sort((a, b) => a[0] - b[0]);
    const rooms: number[] = new Array(n).fill(0); // end times of meetings in rooms
    const meetingCount: number[] = new Array(n).fill(0);

    for (const [start, end] of meetings) {
      let minRoom = 0;
      let found = false;

      for (let i = 0; i < n; i++) {
        if (rooms[i] <= start) {
          meetingCount[i]++;
          rooms[i] = end;
          found = true;
          break;
        }
        if (rooms[minRoom] > rooms[i]) {
          minRoom = i;
        }
      }

      if (found) continue;
      meetingCount[minRoom]++;
      rooms[minRoom] += end - start;
    }

    return meetingCount.indexOf(Math.max(...meetingCount));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m\log m + n * m)$
- Space complexity: $O(n)$

> Where $n$ is the number of rooms and $m$ is the number of meetings.

## 2. Two Min-Heaps

### Intuition

Scanning all rooms for each meeting is slow. Instead, we use two min-heaps: one for available rooms (ordered by room number) and one for rooms in use (ordered by end time, then room number). When a meeting starts, we first move all rooms whose meetings have ended back to the available heap. If available is empty, we pop the earliest-ending room, delay the meeting, and push that room back to available. Then we pop the smallest available room, assign the meeting, and push it to the used heap.

### Algorithm

1. Sort meetings by start time.
2. Initialize a min-heap `available` with room numbers `0` to `n` - `1`.
3. Initialize an empty min-heap `used` storing `(end_time, room)`.
4. Initialize an array `count` of size `n`.
5. For each `(start, end)`:
   - While `used` is not empty and `used[0].end_time` <= `start`, pop from `used` and push the room to `available`.
   - If `available` is empty, pop `(end_time, room)` from `used`, update `end` = `end_time` + `(end - start)`, and push room to `available`.
   - Pop `room` from `available`, push `(end, room)` to `used`, and increment `count[room]`.
6. Return the index with maximum count.

::tabs-start

```python
class Solution:
    def mostBooked(self, n: int, meetings: List[List[int]]) -> int:
        meetings.sort()
        available = [i for i in range(n)]  # Min heap for available rooms
        used = []  # Min heap for used rooms [(end_time, room_number)]
        count = [0] * n  # Count of meetings for each room

        for start, end in meetings:
            while used and used[0][0] <= start:
                _, room = heapq.heappop(used)
                heapq.heappush(available, room)

            if not available:
                end_time, room = heapq.heappop(used)
                end = end_time + (end - start)
                heapq.heappush(available, room)

            room = heapq.heappop(available)
            heapq.heappush(used, (end, room))
            count[room] += 1

        return count.index(max(count))
```

```java
public class Solution {
    public int mostBooked(int n, int[][] meetings) {
        Arrays.sort(meetings, (a, b) -> Long.compare(a[0], b[0]));
        PriorityQueue<Integer> available = new PriorityQueue<>();
        PriorityQueue<long[]> used = new PriorityQueue<>((a, b) ->
            a[0] == b[0] ? Long.compare(a[1], b[1]) : Long.compare(a[0], b[0])
        );
        for (int i = 0; i < n; i++) {
            available.offer(i);
        }
        int[] count = new int[n];

        for (int[] meeting : meetings) {
            long start = meeting[0];
            long end = meeting[1];
            while (!used.isEmpty() && used.peek()[0] <= start) {
                int room = (int) used.poll()[1];
                available.offer(room);
            }
            if (available.isEmpty()) {
                long[] current = used.poll();
                int room = (int) current[1];
                end = current[0] + (end - start);
                available.offer(room);
            }

            int room = available.poll();
            used.offer(new long[]{end, room});
            count[room]++;
        }

        int maxRoom = 0;
        for (int i = 1; i < n; i++) {
            if (count[i] > count[maxRoom]) {
                maxRoom = i;
            }
        }
        return maxRoom;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} meetings
   * @return {number}
   */
  mostBooked(n: number, meetings: number[][]): number {
    meetings.sort((a, b) => a[0] - b[0]);
    const available = new PriorityQueue((a: number, b: number) => a - b);
    const used = new PriorityQueue((a: number[], b: number[]) =>
      a[0] === b[0] ? a[1] - b[1] : a[0] - b[0],
    );
    for (let i = 0; i < n; i++) {
      available.enqueue(i);
    }
    const count: number[] = new Array(n).fill(0);

    for (const [start, end] of meetings) {
      while (!used.isEmpty() && used.front()[0] <= start) {
        const room: number = used.dequeue()[1];
        available.enqueue(room);
      }

      let room: number;
      let newEnd = end;
      if (available.isEmpty()) {
        const [endTime, usedRoom]: number[] = used.dequeue();
        newEnd = endTime + (end - start);
        available.enqueue(usedRoom);
      }
      room = available.dequeue();
      used.enqueue([newEnd, room]);
      count[room]++;
    }

    return count.indexOf(Math.max(...count));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m\log m + m \log n)$
- Space complexity: $O(n)$

> Where $n$ is the number of rooms and $m$ is the number of meetings.

## 3. One Min-Heap

### Intuition

We can simplify to a single heap that tracks `(end_time, room)`. Initially all rooms have end time `0`. Before assigning a meeting, we update any rooms whose end time is before the meeting's start to have end time equal to the start (they become available). Then we pop the room with the smallest end time (and smallest room number on ties), assign the meeting, and push the room back with the new end time.

### Algorithm

1. Sort meetings by start time.
2. Initialize a min-heap `available` with `(0, room)` for each room `0` to `n` - `1`.
3. Initialize an array `count` of size `n`.
4. For each `(start, end)`:
   - While `available[0].end_time` < `start`, pop `(_, room)` and push `(start, room)`.
   - Pop `(end_time, room)` from the heap.
   - Push `(end_time + (end - start), room)` back to the heap.
   - Increment `count[room]`.
5. Return the index with maximum count.

::tabs-start

```python
class Solution:
    def mostBooked(self, n: int, meetings: List[List[int]]) -> int:
        meetings.sort()
        available = []
        count = [0] * n

        for i in range(n):
            heapq.heappush(available, (0, i))

        for start, end in meetings:
            while available and available[0][0] < start:
                end_time, room = heapq.heappop(available)
                heapq.heappush(available, (start, room))

            end_time, room = heapq.heappop(available)
            heapq.heappush(available, (end_time + (end - start), room))
            count[room] += 1

        return count.index(max(count))
```

```java
public class Solution {
    public int mostBooked(int n, int[][] meetings) {
        Arrays.sort(meetings, (a, b) -> Integer.compare(a[0], b[0]));
        PriorityQueue<long[]> available = new PriorityQueue<>((a, b) ->
            a[0] == b[0] ? Long.compare(a[1], b[1]) : Long.compare(a[0], b[0])
        );
        for (int i = 0; i < n; i++) {
            available.offer(new long[]{0, i});
        }
        int[] count = new int[n];

        for (int[] meeting : meetings) {
            int start = meeting[0], end = meeting[1];
            while (!available.isEmpty() && available.peek()[0] < start) {
                long[] earliest = available.poll();
                available.offer(new long[]{start, earliest[1]});
            }

            long[] room = available.poll();
            long endTime = room[0] + (end - start);
            available.offer(new long[]{endTime, room[1]});
            count[(int) room[1]]++;
        }

        int maxRoom = 0;
        for (int i = 1; i < n; i++) {
            if (count[i] > count[maxRoom]) {
                maxRoom = i;
            }
        }
        return maxRoom;
    }
}
```

```typescript
class Solution {
  /**
   * @param {number} n
   * @param {number[][]} meetings
   * @return {number}
   */
  mostBooked(n: number, meetings: number[][]): number {
    meetings.sort((a, b) => a[0] - b[0]);
    const available = new PriorityQueue((a: number[], b: number[]) =>
      a[0] === b[0] ? a[1] - b[1] : a[0] - b[0],
    );
    for (let i = 0; i < n; i++) {
      available.enqueue([0, i]);
    }
    const count: number[] = new Array(n).fill(0);

    for (const [start, end] of meetings) {
      while (!available.isEmpty() && available.front()[0] < start) {
        const [endTime, room]: number[] = available.dequeue();
        available.enqueue([start, room]);
      }

      const [endTime, room]: number[] = available.dequeue();
      available.enqueue([endTime + (end - start), room]);
      count[room]++;
    }

    return count.indexOf(Math.max(...count));
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity:
  - $O(m \log m + m \log n)$ time in average case.
  - $O(m \log m + m * n \log n)$ time in worst case.
- Space complexity: $O(n)$

> Where $n$ is the number of rooms and $m$ is the number of meetings.

## Common Pitfalls

### Forgetting to Sort Meetings by Start Time

Meetings must be processed in chronological order. Without sorting, you cannot correctly determine which room becomes available first or when meetings need to be delayed.

### Integer Overflow When Calculating Delayed End Times

When meetings are delayed, end times can grow very large. Using `int` instead of `long` can cause overflow. Always use `long` or equivalent 64-bit integer types for end times.

### Incorrect Tie-Breaking for Room Selection

When multiple rooms are available, you must choose the room with the smallest index. When multiple rooms become free at the same time, you must also prefer the smaller index. Failing to implement this tie-breaking correctly leads to wrong answers.

### Not Preserving Meeting Duration When Delaying

When a meeting is delayed because no room is available, the meeting duration must remain the same. The new end time should be `earliest_available_time + (original_end - original_start)`, not simply the original end time.

### Confusing Available vs Used Room Logic with Two Heaps

When using two heaps, it is easy to forget to move rooms from the used heap back to the available heap when their meetings end. Always check and transfer rooms whose end time is at or before the current meeting's start time before attempting to assign a room.
