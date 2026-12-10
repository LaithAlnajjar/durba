## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Linked Lists** - Node traversal, insertion, and pointer manipulation
- **Insertion Sort Algorithm** - Understanding how elements are shifted to maintain sorted order
- **Dummy Node Technique** - Using a sentinel node to simplify edge cases at the head of a list

## 1. Convert To Array

### Intuition

Since sorting a linked list in place can be tricky, we can simplify the problem by extracting all the values into an array. Once in array form, we can use any standard sorting algorithm. After sorting, we traverse the linked list again and overwrite each node's value with the sorted values in order.

### Algorithm

1. Traverse the linked list and collect all node values into an array.
2. Sort the array.
3. Traverse the linked list again, replacing each node's value with the next sorted value from the array.
4. Return the head of the list.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def insertionSortList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        arr = []
        cur = head
        while cur:
            arr.append(cur.val)
            cur = cur.next

        arr.sort()
        cur = head
        for val in arr:
            cur.val = val
            cur = cur.next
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
    public ListNode insertionSortList(ListNode head) {
        List<Integer> arr = new ArrayList<>();
        ListNode cur = head;

        while (cur != null) {
            arr.add(cur.val);
            cur = cur.next;
        }

        Collections.sort(arr);
        cur = head;

        for (int val : arr) {
            cur.val = val;
            cur = cur.next;
        }
        return head;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @return {ListNode}
   */
  insertionSortList(head: ListNode | null): ListNode | null {
    let arr: number[] = [];
    let cur = head;

    while (cur) {
      arr.push(cur.val);
      cur = cur.next;
    }

    arr.sort((a, b) => a - b);
    cur = head;

    for (let val of arr) {
      cur!.val = val;
      cur = cur!.next;
    }
    return head;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n \log n)$
- Space complexity: $O(n)$

## 2. Swapping Values

### Intuition

This approach mimics insertion sort by comparing values rather than rearranging node pointers. For each node, we scan from the head to find any earlier node with a larger value and swap values. This bubbles smaller values toward the front, eventually producing a sorted list. While simpler to implement than pointer manipulation, it still requires O(n^2) comparisons.

### Algorithm

1. Start with the second node (`cur = head.next`).
2. For each `cur`, traverse from `head` to `cur`:
   - If any node `tmp` has a value greater than `cur.val`, swap their values.
3. Move `cur` to the next node and repeat.
4. Return the `head` of the list.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def insertionSortList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        cur = head.next
        while cur:
            tmp = head
            while tmp != cur:
                if tmp.val > cur.val:
                    tmp.val, cur.val = cur.val, tmp.val
                tmp = tmp.next
            cur = cur.next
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
    public ListNode insertionSortList(ListNode head) {
        for (ListNode cur = head.next; cur != null; cur = cur.next) {
            for (ListNode tmp = head; tmp != cur; tmp = tmp.next) {
                if (tmp.val > cur.val) {
                    int swap = tmp.val;
                    tmp.val = cur.val;
                    cur.val = swap;
                }
            }
        }
        return head;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @return {ListNode}
   */
  insertionSortList(head: ListNode | null): ListNode | null {
    for (let cur = head!.next; cur; cur = cur.next) {
      for (let tmp = head!; tmp !== cur; tmp = tmp.next!) {
        if (tmp.val > cur.val) {
          [tmp.val, cur.val] = [cur.val, tmp.val];
        }
      }
    }
    return head;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(1)$ extra space.

## 3. Swapping Nodes

### Intuition

This is the classic insertion sort adapted for linked lists. Instead of swapping values, we physically remove a node and reinsert it at the correct position in the already sorted portion. A dummy node simplifies insertions at the head. If the current node is already in order relative to the previous node, we just advance. Otherwise, we unlink it and search from the beginning for the right spot.

### Algorithm

1. Create a `dummy` node pointing to the `head` to handle edge cases.
2. Maintain `prev` as the last node of the sorted portion and `cur` as the node being examined.
3. If `cur.val >= prev.val`, the node is in place; advance both pointers.
4. Otherwise, find the correct insertion point by scanning from the `dummy`:
   - Unlink `cur` from its current position.
   - Insert `cur` after the found position.
   - Update `cur` to `prev.next` to continue.
5. Return `dummy.next`.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def insertionSortList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        prev, cur = head, head.next

        while cur:
            if cur.val >= prev.val:
                prev, cur = cur, cur.next
                continue

            tmp = dummy
            while cur.val > tmp.next.val:
                tmp = tmp.next

            prev.next = cur.next
            cur.next = tmp.next
            tmp.next = cur
            cur = prev.next

        return dummy.next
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
    public ListNode insertionSortList(ListNode head) {
        ListNode dummy = new ListNode(0, head);
        ListNode prev = head, cur = head.next;

        while (cur != null) {
            if (cur.val >= prev.val) {
                prev = cur;
                cur = cur.next;
                continue;
            }

            ListNode tmp = dummy;
            while (tmp.next.val < cur.val) {
                tmp = tmp.next;
            }

            prev.next = cur.next;
            cur.next = tmp.next;
            tmp.next = cur;
            cur = prev.next;
        }

        return dummy.next;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @return {ListNode}
   */
  insertionSortList(head: ListNode | null): ListNode | null {
    let dummy = new ListNode(0, head);
    let prev = head!,
      cur = head!.next;

    while (cur) {
      if (cur.val >= prev.val) {
        prev = cur;
        cur = cur.next;
        continue;
      }

      let tmp = dummy;
      while (tmp.next!.val < cur.val) {
        tmp = tmp.next!;
      }

      prev.next = cur.next;
      cur.next = tmp.next;
      tmp.next = cur;
      cur = prev.next;
    }

    return dummy.next;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n ^ 2)$
- Space complexity: $O(1)$ extra space.

## Common Pitfalls

### Losing Track of the Next Node Before Unlinking

When removing a node from its current position to reinsert it elsewhere, failing to save `cur.next` before modifying pointers causes the reference to the next node to be lost. Always store the next node in a temporary variable before performing any pointer manipulation.

### Not Using a Dummy Node for Head Insertions

When the smallest element is found later in the list and needs to become the new head, not using a dummy node makes head updates awkward and error-prone. A dummy node pointing to the head simplifies insertions at the beginning by providing a consistent previous node.

### Incorrectly Advancing Pointers After Insertion

After inserting a node into its correct sorted position, the `prev` pointer should not advance because the node that was after `cur` is now directly after `prev`. Advancing `prev` would skip a node. Only `cur` should be updated to `prev.next` to continue with the next unsorted element.
