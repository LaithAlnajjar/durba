## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Linked List Basics** - Understanding node structure, traversal, and pointer manipulation
- **Two-Pointer Technique** - Using multiple pointers to traverse a list simultaneously (for finding the k-th node from the end)
- **Recursion** - Understanding recursive function calls and how they can track positions from both ends

## 1. Convert To Array

### Intuition

Converting the linked list to an array gives us random access to any position. The `k`-th node from the beginning is at index `k-1`, and the `k`-th node from the end is at index `n-k` (where `n` is the length). After swapping values in the array, we simply copy them back to the original nodes. This approach is simple but uses extra space.

### Algorithm

1. Traverse the linked list and store all values in an array.
2. Swap the values at positions `k-1` and `n-k`.
3. Traverse the linked list again, updating each node's value from the array.
4. Return the head.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def swapNodes(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        arr = []
        cur = head
        while cur:
            arr.append(cur.val)
            cur = cur.next

        n = len(arr)
        arr[k - 1], arr[n - k] = arr[n - k], arr[k - 1]

        cur, i = head, 0
        while cur:
            cur.val = arr[i]
            cur = cur.next
            i += 1

        return head
```

```java
/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
public class Solution {
    public ListNode swapNodes(ListNode head, int k) {
        List<Integer> arr = new ArrayList<>();
        ListNode cur = head;

        while (cur != null) {
            arr.add(cur.val);
            cur = cur.next;
        }

        int n = arr.size();
        int temp = arr.get(k - 1);
        arr.set(k - 1, arr.get(n - k));
        arr.set(n - k, temp);

        cur = head;
        int i = 0;
        while (cur != null) {
            cur.val = arr.get(i);
            cur = cur.next;
            i++;
        }

        return head;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @param {number} k
   * @return {ListNode}
   */
  swapNodes(head: ListNode | null, k: number): ListNode | null {
    let arr: number[] = [];
    let cur = head;

    while (cur) {
      arr.push(cur.val);
      cur = cur.next;
    }

    let n = arr.length;
    [arr[k - 1], arr[n - k]] = [arr[n - k], arr[k - 1]];

    cur = head;
    let i = 0;
    while (cur) {
      cur.val = arr[i];
      cur = cur.next;
      i++;
    }

    return head;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Recursion

### Intuition

Recursion naturally gives us access to positions from both ends. As we recurse, we can count from the start (using a variable incremented before the recursive call) to find the `k`-th node from the beginning. The recursive call returns a count from the end, allowing us to identify the `k`-th node from the end. Once both nodes are found, we swap their values.

### Algorithm

1. Use a recursive helper that tracks position from the start via a counter incremented on each call.
2. When the start counter equals k, save a reference to the current node as `left`.
3. The recursion returns the position from the end (incrementing on return).
4. When the end position equals k, save a reference to the current node as `right`.
5. After recursion completes, swap the values of `left` and `right`.
6. Return the head.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def swapNodes(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        left, right, startIdx = None, None, 0

        def dfs(node):
            nonlocal left, right, startIdx
            if not node:
                return 0

            startIdx += 1
            if startIdx == k:
                left = node

            endIdx = dfs(node.next) + 1
            if endIdx == k:
                right = node

            return endIdx

        dfs(head)
        if left and right:
            left.val, right.val = right.val, left.val

        return head
```

```java
/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
public class Solution {
    public ListNode swapNodes(ListNode head, int k) {
        ListNode[] left = new ListNode[1];
        ListNode[] right = new ListNode[1];
        int[] startIdx = {0};

        dfs(head, k, startIdx, left, right);

        if (left[0] != null && right[0] != null) {
            int temp = left[0].val;
            left[0].val = right[0].val;
            right[0].val = temp;
        }

        return head;
    }

    private int dfs(ListNode node, int k, int[] startIdx, ListNode[] left, ListNode[] right) {
        if (node == null) {
            return 0;
        }

        startIdx[0]++;
        if (startIdx[0] == k) {
            left[0] = node;
        }

        int endIdx = dfs(node.next, k, startIdx, left, right) + 1;
        if (endIdx == k) {
            right[0] = node;
        }

        return endIdx;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @param {number} k
   * @return {ListNode}
   */
  swapNodes(head: ListNode | null, k: number): ListNode | null {
    let left: ListNode | null = null,
      right: ListNode | null = null,
      startIdx = 0;

    const dfs = (node: ListNode | null): number => {
      if (!node) return 0;

      startIdx++;
      if (startIdx === k) left = node;

      let endIdx = dfs(node.next) + 1;
      if (endIdx === k) right = node;

      return endIdx;
    };

    dfs(head);
    if (left && right) {
      const l = left as ListNode,
        r = right as ListNode;
      [l.val, r.val] = [r.val, l.val];
    }

    return head;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$ for recursion stack.

## 3. Iteration (Two Pass)

### Intuition

With two passes, we first determine the list length, then locate both target nodes. The `k`-th node from the beginning is found by advancing `k` nodes. The `k`-th node from the end is at position `n - k + 1` from the start. In the second pass, we find both positions and swap their values.

### Algorithm

1. First pass: count the total number of nodes `n`.
2. Second pass: traverse again, keeping track of position.
   - When position equals k, save the node as `left`.
   - When position equals `n - k + 1`, save the node as `right`.
3. Swap the values of `left` and `right`.
4. Return the head.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def swapNodes(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        n = 0
        cur = head
        while cur:
            n += 1
            cur = cur.next

        left, right = None, None
        cur = head
        for i in range(1, n + 1):
            if i == k:
                left = cur
            if i == (n - k + 1):
                right = cur
            cur = cur.next

        left.val, right.val = right.val, left.val
        return head
```

```java
/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
public class Solution {
    public ListNode swapNodes(ListNode head, int k) {
        int n = 0;
        ListNode cur = head;
        while (cur != null) {
            n++;
            cur = cur.next;
        }

        ListNode left = null, right = null;
        cur = head;
        for (int i = 1; i <= n; i++) {
            if (i == k) {
                left = cur;
            }
            if (i == (n - k + 1)) {
                right = cur;
            }
            cur = cur.next;
        }

        int temp = left.val;
        left.val = right.val;
        right.val = temp;

        return head;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @param {number} k
   * @return {ListNode}
   */
  swapNodes(head: ListNode | null, k: number): ListNode | null {
    let n = 0;
    let cur = head;
    while (cur) {
      n++;
      cur = cur.next;
    }

    let left: ListNode | null = null,
      right: ListNode | null = null;
    cur = head;
    for (let i = 1; i <= n; i++) {
      if (i === k) {
        left = cur;
      }
      if (i === n - k + 1) {
        right = cur;
      }
      cur = cur!.next;
    }

    [left!.val, right!.val] = [right!.val, left!.val];
    return head;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## 4. Iteration (One Pass) - I

### Intuition

We can find both nodes in a single pass using the two-pointer technique. First, advance one pointer `k` steps to reach the `k`-th node from the start. Then, start a second pointer from the head and advance both pointers together until the first reaches the end. At that point, the second pointer will be at the `k`-th node from the end, since it trails by exactly `n - k` positions.

### Algorithm

1. Advance a pointer `cur` exactly `k - 1` steps to reach the k-th node. Save it as `left`.
2. Initialize `right` at the head.
3. Continue advancing `cur` to the end while also advancing `right`.
4. When `cur.next` is null, `right` points to the k-th node from the end.
5. Swap the values of `left` and `right`.
6. Return the head.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def swapNodes(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        cur = head
        for _ in range(k - 1):
            cur = cur.next

        left = cur
        right = head

        while cur.next:
            cur = cur.next
            right = right.next

        left.val, right.val = right.val, left.val
        return head
```

```java
/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
public class Solution {
    public ListNode swapNodes(ListNode head, int k) {
        ListNode cur = head;
        for (int i = 0; i < k - 1; i++) {
            cur = cur.next;
        }

        ListNode left = cur;
        ListNode right = head;

        while (cur.next != null) {
            cur = cur.next;
            right = right.next;
        }

        int temp = left.val;
        left.val = right.val;
        right.val = temp;

        return head;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @param {number} k
   * @return {ListNode}
   */
  swapNodes(head: ListNode | null, k: number): ListNode | null {
    let cur = head!;
    for (let i = 0; i < k - 1; i++) {
      cur = cur.next!;
    }

    let left = cur;
    let right = head!;

    while (cur.next) {
      cur = cur.next;
      right = right.next!;
    }

    [left.val, right.val] = [right.val, left.val];
    return head;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## 5. Iteration (One Pass) - II

### Intuition

This variation uses a slightly different approach: we start `right` moving only after we have found the `k`-th node. By decrementing `k` during traversal, we know exactly when we reach the `k`-th position. At that moment, we initialize `right` at the head. From then on, both pointers move together, maintaining their fixed distance until the end.

### Algorithm

1. Traverse with `cur`, decrementing k each step.
2. When k equals 1, save `cur` as `left` and set `right` to head.
3. Continue traversing. If `right` exists, advance it along with `cur`.
4. When `cur` reaches the end, `right` will be at the k-th node from the end.
5. Swap the values of `left` and `right`.
6. Return the head.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def swapNodes(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        left, right = None, None
        cur = head

        while cur:
            if right:
                right = right.next
            if k == 1:
                left = cur
                right = head
            k -= 1
            cur = cur.next

        left.val, right.val = right.val, left.val
        return head
```

```java
/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
public class Solution {
    public ListNode swapNodes(ListNode head, int k) {
        ListNode left = null, right = null, cur = head;

        while (cur != null) {
            if (right != null) {
                right = right.next;
            }
            if (k == 1) {
                left = cur;
                right = head;
            }
            k--;
            cur = cur.next;
        }

        int temp = left.val;
        left.val = right.val;
        right.val = temp;

        return head;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @param {number} k
   * @return {ListNode}
   */
  swapNodes(head: ListNode | null, k: number): ListNode | null {
    let left: ListNode | null = null,
      right: ListNode | null = null,
      cur = head;

    while (cur) {
      if (right) {
        right = right.next;
      }
      if (k === 1) {
        left = cur;
        right = head;
      }
      k--;
      cur = cur.next;
    }

    [left!.val, right!.val] = [right!.val, left!.val];
    return head;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## Common Pitfalls

### Off-By-One Errors in Position Calculation

The k-th node from the beginning is at position `k` (1-indexed), requiring `k-1` advances from the head. The k-th node from the end is at position `n-k+1` from the beginning. Confusing 0-indexed and 1-indexed counting or miscalculating the end position leads to swapping the wrong nodes. Carefully trace through a small example to verify your indexing.

### Not Starting the Second Pointer at the Right Time

In the one-pass two-pointer approach, the second pointer (`right`) must start moving from the head exactly when the first pointer reaches the k-th node. Starting too early or too late means `right` won't land on the k-th node from the end when the first pointer reaches the list's end. The gap between pointers must be exactly `k-1` nodes.

### Swapping Nodes Instead of Values

The problem asks to swap the values of two nodes, not the nodes themselves. Swapping node pointers requires updating multiple references (including the previous nodes' next pointers), which is more complex and error-prone. Simply swapping `left.val` and `right.val` is cleaner and achieves the same result for this problem.
