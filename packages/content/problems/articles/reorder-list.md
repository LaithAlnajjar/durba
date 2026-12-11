## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Linked List Fundamentals** - Understanding singly linked list structure and pointer manipulation
- **Fast and Slow Pointers** - Using two pointers moving at different speeds to find the middle of a list
- **Linked List Reversal** - Reversing a linked list in-place using iterative pointer swapping
- **Merging Linked Lists** - Interleaving nodes from two separate lists into one

## 1. Brute Force

### Intuition

To reorder the linked list in the pattern:

**L0 → Ln → L1 → L(n−1) → L2 → ...**

A straightforward approach is to **store all nodes in an array**.
Once stored, we can easily access nodes from both the start and end using two pointers.
By alternately linking nodes from the front (index `i`) and back (index `j`), we can reshape the list in the required order.

### Algorithm

1. Traverse the linked list and push every node into an array called `nodes`.
2. Initialize two pointers:
   - `i = 0` (start)
   - `j = len(nodes) - 1` (end)
3. While `i < j`:
   - Link `nodes[i].next` to `nodes[j]`; increment `i`.
   - If `i >= j`, break the loop.
   - Link `nodes[j].next` to `nodes[i]`; decrement `j`.
4. After the loop, set `nodes[i].next = None` to terminate the list.
5. The reordered list is constructed in-place.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next

class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        if not head:
            return

        nodes = []
        cur = head
        while cur:
            nodes.append(cur)
            cur = cur.next

        i, j = 0, len(nodes) - 1
        while i < j:
            nodes[i].next = nodes[j]
            i += 1
            if i >= j:
                break
            nodes[j].next = nodes[i]
            j -= 1

        nodes[i].next = None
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
    public void reorderList(ListNode head) {
        if (head == null) {
            return;
        }

        List<ListNode> nodes = new ArrayList<>();
        ListNode cur = head;
        while (cur != null) {
            nodes.add(cur);
            cur = cur.next;
        }

        int i = 0, j = nodes.size() - 1;
        while (i < j) {
            nodes.get(i).next = nodes.get(j);
            i++;
            if (i >= j) {
                break;
            }
            nodes.get(j).next = nodes.get(i);
            j--;
        }

        nodes.get(i).next = null;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @return {void}
   */
  reorderList(head: ListNode | null): void {
    if (!head) return;

    const nodes: ListNode[] = [];
    let cur: ListNode | null = head;
    while (cur) {
      nodes.push(cur);
      cur = cur.next;
    }

    let i = 0,
      j = nodes.length - 1;
    while (i < j) {
      nodes[i].next = nodes[j];
      i++;
      if (i >= j) break;
      nodes[j].next = nodes[i];
      j--;
    }

    nodes[i].next = null;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 2. Recursion

### Intuition

This recursive approach reorders the list by pairing nodes from the **front** and **back** during the recursion unwind phase.

The idea is:

- Move to the end of the list using recursion.
- On the way back up (unwinding), connect the current node from the end (`cur`) to the corresponding node from the front (`root`).
- Advance the front pointer (`root`) step-by-step as recursion unwinds.
- Stop when the pointers meet or cross.

Recursion naturally processes the list from back to front, making it convenient to match front and back nodes without using extra lists.

### Algorithm

1. Define a recursive function `rec(root, cur)`:
   - `cur` moves to the end of the list via recursion.
   - `root` marks the current front node during unwinding.
2. In the base case:
   - If `cur` is `None`, return the front pointer (`root`).
3. Recursively call `rec` on `cur.next` to reach the tail.
4. During unwinding:
   - If `root` meets or crosses `cur`, set `cur.next = None` to finish and stop further links.
   - Otherwise:
     - Temporarily save `root.next` in `tmp`.
     - Link `root.next → cur`.
     - Link `cur.next → tmp`.
5. Return the next node (`tmp`) as the updated front pointer.
6. Start recursion with `rec(head, head.next)`.

This reorders the list in place without extra storage.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next

class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:

        def rec(root: ListNode, cur: ListNode) -> ListNode:
            if not cur:
                return root

            root = rec(root, cur.next)
            if not root:
                return None

            tmp = None
            if root == cur or root.next == cur:
                cur.next = None
            else:
                tmp = root.next
                root.next = cur
                cur.next = tmp

            return tmp

        head = rec(head, head.next)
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
    public void reorderList(ListNode head) {
        head = rec(head, head.next);
    }

    private ListNode rec(ListNode root, ListNode cur) {
        if (cur == null) {
            return root;
        }

        root = rec(root, cur.next);
        if (root == null) {
            return null;
        }

        ListNode tmp = null;
        if (root == cur || root.next == cur) {
            cur.next = null;
        } else {
            tmp = root.next;
            root.next = cur;
            cur.next = tmp;
        }

        return tmp;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @return {void}
   */
  reorderList(head: ListNode | null): void {
    head = this.rec(head!, head!.next);
  }

  /**
   * @param {ListNode} root
   * @param {ListNode} cur
   * @return {ListNode}
   */
  rec(root: ListNode | null, cur: ListNode | null): ListNode | null {
    if (cur === null) {
      return root;
    }

    root = this.rec(root, cur.next);
    if (root === null) {
      return null;
    }

    let tmp: ListNode | null = null;
    if (root === cur || root.next === cur) {
      cur.next = null;
    } else {
      tmp = root.next;
      root.next = cur;
      cur.next = tmp;
    }

    return tmp;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(n)$

## 3. Reverse And Merge

### Intuition

To reorder the list into the pattern
**L1 → Ln → L2 → Ln−1 → L3 → Ln−2 → ...**,
we can break the problem into **three simple steps**:

1. **Find the middle** of the linked list using `slow` and `fast` pointers.
   This splits the list into two halves.

2. **Reverse the second half** of the list.
   Doing this makes it easy to merge nodes from the front and back alternately.

3. **Merge the two halves** one-by-one:
   Take one node from the first half (`first`), then one from the reversed second half (`second`), and repeat.

This method is clean, intuitive, and uses only `O(1)` extra space.

### Algorithm

1. **Find the middle**:
   - Use `slow` and `fast` pointers.
   - When `fast` reaches the end, `slow` will be at the midpoint.

2. **Reverse the second half**:
   - Start from `slow.next`.
   - Reverse it using the standard linked-list reversal approach with `prev` and `tmp` variables.

3. **Merge the two lists**:
   - Take a node from `first` half.
   - Take a node from the reversed `second` half.
   - Continue until `second` is exhausted.

This produces the desired reordered list in-place with no extra memory.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next

class Solution:
    def reorderList(self, head: Optional[ListNode]) -> None:
        slow, fast = head, head.next
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next

        second = slow.next
        prev = slow.next = None
        while second:
            tmp = second.next
            second.next = prev
            prev = second
            second = tmp

        first, second = head, prev
        while second:
            tmp1, tmp2 = first.next, second.next
            first.next = second
            second.next = tmp1
            first, second = tmp1, tmp2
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

class Solution {
    public void reorderList(ListNode head) {
        ListNode slow = head;
        ListNode fast = head.next;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
        }

        ListNode second = slow.next;
        ListNode prev = slow.next = null;
        while (second != null) {
            ListNode tmp = second.next;
            second.next = prev;
            prev = second;
            second = tmp;
        }

        ListNode first = head;
        second = prev;
        while (second != null) {
            ListNode tmp1 = first.next;
            ListNode tmp2 = second.next;
            first.next = second;
            second.next = tmp1;
            first = tmp1;
            second = tmp2;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @return {void}
   */
  reorderList(head: ListNode | null): void {
    let slow = head!;
    let fast = head!.next;
    while (fast !== null && fast.next !== null) {
      slow = slow.next!;
      fast = fast.next.next;
    }

    let second = slow.next;
    let prev: ListNode | null = (slow.next = null);
    while (second !== null) {
      const tmp = second.next;
      second.next = prev;
      prev = second;
      second = tmp;
    }

    let first = head!;
    second = prev;
    while (second !== null) {
      const tmp1 = first.next!;
      const tmp2: ListNode | null = second.next;
      first.next = second;
      second.next = tmp1;
      first = tmp1;
      second = tmp2;
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n)$
- Space complexity: $O(1)$

## Common Pitfalls

### Incorrectly Finding the Middle Node

The slow/fast pointer technique must be initialized correctly. Starting both pointers at `head` versus starting `fast` at `head.next` affects whether `slow` ends at the last node of the first half or the first node of the second half. This off-by-one error leads to incorrect splitting and malformed results.

### Forgetting to Disconnect the Two Halves

After finding the middle, you must set `slow.next = None` to split the list into two independent halves. Without this, the reversal step creates a cycle or corrupts the original list structure, causing infinite loops during merging.

### Losing References During Merge

When interleaving nodes from the first and second halves, each `next` pointer reassignment breaks the original chain. Failing to save `tmp1 = first.next` and `tmp2 = second.next` before modifying pointers causes you to lose track of remaining nodes, resulting in an incomplete or broken list.
