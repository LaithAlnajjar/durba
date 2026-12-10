## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Linked Lists** - Traversing singly linked lists and understanding node references vs values
- **Hash Set** - Using sets to store and lookup node references in O(1) time
- **Two Pointers** - Manipulating two pointers simultaneously to traverse linked structures
- **List Length Calculation** - Computing the length of a linked list by traversal

## 1. Brute Force

### Intuition

The most straightforward approach is to check every node in the first list against every node in the second list. If two nodes are the same object (not just equal values), we found the intersection point. This works because intersection means the lists share actual node references, not just duplicate values.

### Algorithm

1. Start with `headA` and traverse the first list.
2. For each node in the first list, traverse the entire second list.
3. If any node in the second list matches the current node from the first list (by reference), return it.
4. If no intersection is found after checking all nodes, return `null`.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, x):
#         self.val = x
#         self.next = None
class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        while headA:
            cur = headB
            while cur:
                if headA == cur:
                    return headA
                cur = cur.next
            headA = headA.next
        return None
```

```java
/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode(int x) {
 *         val = x;
 *         next = null;
 *     }
 * }
 */
public class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        while (headA != null) {
            ListNode cur = headB;
            while (cur != null) {
                if (headA == cur) {
                    return headA;
                }
                cur = cur.next;
            }
            headA = headA.next;
        }
        return null;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} headA
   * @param {ListNode} headB
   * @return {ListNode}
   */
  getIntersectionNode(headA: ListNode | null, headB: ListNode | null): ListNode | null {
    while (headA) {
      let cur = headB;
      while (cur) {
        if (headA === cur) {
          return headA;
        }
        cur = cur.next;
      }
      headA = headA.next;
    }
    return null;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m * n)$
- Space complexity: $O(1)$ extra space.

> Where $m$ is the length of the first list and $n$ is the length of the second list.

## 2. Hash Set

### Intuition

We can use a hash set to store all nodes from the first list. Then, as we traverse the second list, we check if each node exists in the set. The first node found in the set is the intersection point since it is the earliest shared node.

### Algorithm

1. Traverse the first list and add every node to a hash set.
2. Traverse the second list.
3. For each node in the second list, check if it exists in the set.
4. Return the first matching node, or `null` if no intersection exists.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, x):
#         self.val = x
#         self.next = None
class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        nodeSet = set()
        cur = headA
        while cur:
            nodeSet.add(cur)
            cur = cur.next

        cur = headB
        while cur:
            if cur in nodeSet:
                return cur
            cur = cur.next

        return None
```

```java
/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode(int x) {
 *         val = x;
 *         next = null;
 *     }
 * }
 */
public class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        HashSet<ListNode> nodeSet = new HashSet<>();

        ListNode cur = headA;
        while (cur != null) {
            nodeSet.add(cur);
            cur = cur.next;
        }

        cur = headB;
        while (cur != null) {
            if (nodeSet.contains(cur)) {
                return cur;
            }
            cur = cur.next;
        }

        return null;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} headA
   * @param {ListNode} headB
   * @return {ListNode}
   */
  getIntersectionNode(headA: ListNode | null, headB: ListNode | null): ListNode | null {
    const nodeSet = new Set<ListNode>();

    let cur = headA;
    while (cur) {
      nodeSet.add(cur);
      cur = cur.next;
    }

    cur = headB;
    while (cur) {
      if (nodeSet.has(cur)) {
        return cur;
      }
      cur = cur.next;
    }

    return null;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n)$
- Space complexity: $O(m)$

> Where $m$ is the length of the first list and $n$ is the length of the second list.

## 3. Two Pointers - I

### Intuition

If the two lists have different lengths, the intersection point is at the same distance from the end of both lists. By computing the lengths and advancing the pointer on the longer list by the difference, we align the two pointers. Then we move both forward together until they meet at the intersection or reach the end.

### Algorithm

1. Compute the lengths `m` and `n` of both lists.
2. Identify the longer list and advance its pointer by `|m - n|` nodes.
3. Move both pointers forward one step at a time.
4. When they point to the same node, return it. If they both reach `null`, return `null`.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, x):
#         self.val = x
#         self.next = None
class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        def getLength(head):
            length, cur = 0, head
            while cur:
                length += 1
                cur = cur.next
            return length

        m = getLength(headA)
        n = getLength(headB)
        l1, l2 = headA, headB

        if m < n:
            m, n = n, m
            l1, l2 = headB, headA

        while m - n:
            m -= 1
            l1 = l1.next

        while l1 != l2:
            l1 = l1.next
            l2 = l2.next

        return l1
```

```java
/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode(int x) {
 *         val = x;
 *         next = null;
 *     }
 * }
 */
public class Solution {
    private int getLength(ListNode head) {
        int length = 0;
        while (head != null) {
            length++;
            head = head.next;
        }
        return length;
    }

    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        int m = getLength(headA);
        int n = getLength(headB);
        ListNode l1 = headA, l2 = headB;

        if (m < n) {
            int temp = m; m = n; n = temp;
            ListNode tempNode = l1; l1 = l2; l2 = tempNode;
        }

        while (m > n) {
            l1 = l1.next;
            m--;
        }

        while (l1 != null && l1 != l2) {
            l1 = l1.next;
            l2 = l2.next;
        }

        return l1;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} headA
   * @param {ListNode} headB
   * @return {ListNode}
   */
  getIntersectionNode(headA: ListNode | null, headB: ListNode | null): ListNode | null {
    const getLength = (head: ListNode | null): number => {
      let length = 0,
        cur = head;
      while (cur) {
        length++;
        cur = cur.next;
      }
      return length;
    };

    let m = getLength(headA);
    let n = getLength(headB);
    let l1 = headA,
      l2 = headB;

    if (m < n) {
      [m, n] = [n, m];
      [l1, l2] = [l2, l1];
    }

    while (m-- > n) {
      l1 = l1!.next;
    }

    while (l1 && l1 !== l2) {
      l1 = l1.next;
      l2 = l2!.next;
    }

    return l1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n)$
- Space complexity: $O(1)$ extra space.

> Where $m$ is the length of the first list and $n$ is the length of the second list.

## 4. Two Pointers - II

### Intuition

A clever approach avoids computing lengths explicitly. Two pointers start at the heads of each list. When a pointer reaches the end, it jumps to the head of the other list. After at most `m + n` steps, both pointers will have traversed the same total distance. If an intersection exists, they will meet there; otherwise, they both reach `null` simultaneously.

### Algorithm

1. Initialize `l1 = headA` and `l2 = headB`.
2. While `l1 != l2`:
   - If `l1` is `null`, set `l1 = headB`; otherwise advance `l1`.
   - If `l2` is `null`, set `l2 = headA`; otherwise advance `l2`.
3. Return `l1` (which equals `l2`), the intersection node or `null`.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, x):
#         self.val = x
#         self.next = None
class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        l1, l2 = headA, headB
        while l1 != l2:
            l1 = l1.next if l1 else headB
            l2 = l2.next if l2 else headA
        return l1
```

```java
/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode(int x) {
 *         val = x;
 *         next = null;
 *     }
 * }
 */
public class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        ListNode l1 = headA, l2 = headB;
        while (l1 != l2) {
            l1 = (l1 != null) ? l1.next : headB;
            l2 = (l2 != null) ? l2.next : headA;
        }
        return l1;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} headA
   * @param {ListNode} headB
   * @return {ListNode}
   */
  getIntersectionNode(headA: ListNode | null, headB: ListNode | null): ListNode | null {
    let l1 = headA,
      l2 = headB;
    while (l1 !== l2) {
      l1 = l1 ? l1.next : headB;
      l2 = l2 ? l2.next : headA;
    }
    return l1;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(m + n)$
- Space complexity: $O(1)$ extra space.

> Where $m$ is the length of the first list and $n$ is the length of the second list.

## Common Pitfalls

### Comparing Node Values Instead of References

Intersection means the lists share the same node object, not just nodes with equal values. Using `nodeA.val == nodeB.val` will give false positives. You must compare node references directly (`nodeA == nodeB` or `nodeA === nodeB` in JavaScript) to correctly identify shared nodes.

### Not Handling Non-Intersecting Lists

When two lists do not intersect, the two-pointer approach naturally terminates when both pointers become `null` simultaneously. However, some implementations create infinite loops by not properly handling the case where pointers should redirect to the other list's head. Ensure your loop condition checks for pointer equality including the `null == null` case.
