## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Linked Lists** - Understanding node structure with value and next pointer
- **Recursion** - Solving problems by breaking them into smaller subproblems
- **Two Pointers** - Traversing multiple data structures simultaneously
- **Dummy Nodes** - Using sentinel nodes to simplify edge case handling in linked lists

## 1. Recursion

### Intuition

Merging two sorted linked lists recursively works by always choosing the **smaller head node** of the two lists.
Whichever list has the smaller value should appear first in the merged list.
So we:

- Pick the smaller node.
- Recursively merge the rest of the lists.
- Attach the result to the chosen node.

### Algorithm

1. If one list is empty, return the other list — nothing left to merge.
2. Compare the head values of `list1` and `list2`:
   - If `list1.val <= list2.val`:
     - Set `list1.next` to the merged result of the remaining nodes.
     - Return `list1` as the current head.
   - Otherwise:
     - Set `list2.next` to the merged result of the remaining nodes.
     - Return `list2` as the current head.
3. The recursion continues until both lists are fully merged.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next

class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        if list1 is None:
            return list2
        if list2 is None:
            return list1
        if list1.val <= list2.val:
            list1.next = self.mergeTwoLists(list1.next, list2)
            return list1
        else:
            list2.next = self.mergeTwoLists(list1, list2.next)
            return list2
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
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        if (list1 == null) {
            return list2;
        }
        if (list2 == null) {
            return list1;
        }
        if (list1.val <= list2.val) {
            list1.next = mergeTwoLists(list1.next, list2);
            return list1;
        } else {
            list2.next = mergeTwoLists(list1, list2.next);
            return list2;
        }
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} list1
   * @param {ListNode} list2
   * @return {ListNode}
   */
  mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {
    if (!list1) {
      return list2;
    }
    if (!list2) {
      return list1;
    }
    if (list1.val <= list2.val) {
      list1.next = this.mergeTwoLists(list1.next, list2);
      return list1;
    } else {
      list2.next = this.mergeTwoLists(list1, list2.next);
      return list2;
    }
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(n + m)$

> Where $n$ is the length of $list1$ and $m$ is the length of $list2$.

## 2. Iteration

### Intuition

To merge two sorted linked lists iteratively, we build the result step-by-step.
We keep a pointer (`node`) to the current end of the merged list, and at each step we choose the **smaller head node** from `list1` or `list2`.

Because the lists are already sorted, whichever head is smaller must come next in the merged list.
We attach that node, move the pointer forward, and continue until one list is empty.
Finally, we attach the remaining nodes from the non-empty list.

Using a dummy node makes handling the head of the merged list simple and clean.

### Algorithm

1. Create a dummy node and a `node` pointer pointing to it.
2. While both lists have nodes:
   - Compare `list1.val` and `list2.val`.
   - Attach the smaller node to `node.next`.
   - Move forward in the chosen list.
   - Move `node` to `node.next`.
3. When one list becomes empty:
   - Attach the remaining nodes of the other list to `node.next`.
4. Return `dummy.next`, which is the head of the merged list.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next

class Solution:
    def mergeTwoLists(self, list1: ListNode, list2: ListNode) -> ListNode:
        dummy = node = ListNode()

        while list1 and list2:
            if list1.val < list2.val:
                node.next = list1
                list1 = list1.next
            else:
                node.next = list2
                list2 = list2.next
            node = node.next

        node.next = list1 or list2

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
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        ListNode dummy = new ListNode(0);
        ListNode node = dummy;

        while (list1 != null && list2 != null) {
            if (list1.val < list2.val) {
                node.next = list1;
                list1 = list1.next;
            } else {
                node.next = list2;
                list2 = list2.next;
            }
            node = node.next;
        }

        if (list1 != null) {
            node.next = list1;
        } else {
            node.next = list2;
        }

        return dummy.next;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} list1
   * @param {ListNode} list2
   * @return {ListNode}
   */
  mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {
    const dummy = new ListNode(0);
    let node = dummy;

    while (list1 && list2) {
      if (list1.val < list2.val) {
        node.next = list1;
        list1 = list1.next;
      } else {
        node.next = list2;
        list2 = list2.next;
      }
      node = node.next;
    }

    if (list1) {
      node.next = list1;
    } else {
      node.next = list2;
    }

    return dummy.next;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n + m)$
- Space complexity: $O(1)$

> Where $n$ is the length of $list1$ and $m$ is the length of $list2$.

## Common Pitfalls

### Forgetting to Handle Empty Lists

A common mistake is not checking if one or both input lists are `null`/`None` before starting the merge. If `list1` is empty, the answer is simply `list2`, and vice versa. Failing to handle these edge cases leads to null pointer exceptions or incorrect results.

### Not Attaching the Remaining Nodes

After the main comparison loop ends, one list may still have remaining nodes. A frequent error is forgetting to attach these leftover nodes to the merged list. Since both lists are sorted, simply linking the remaining portion to the end of the merged list completes the merge correctly.
