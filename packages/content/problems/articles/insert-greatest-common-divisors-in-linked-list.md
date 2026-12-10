## Prerequisites

Before attempting this problem, you should be comfortable with:

- **Linked Lists** - Understanding node structure, traversal, and inserting nodes between existing nodes
- **GCD (Greatest Common Divisor)** - Knowing the Euclidean algorithm for efficiently computing the GCD of two numbers
- **Pointer Manipulation** - Safely adjusting next pointers without losing references or creating infinite loops

## 1. Simulation

### Intuition

The problem asks us to insert a new node between every pair of adjacent nodes, where the new node's value is the GCD of its neighbors. We traverse the list and for each pair of consecutive nodes, compute their `gcd` and create a new node with that value.
The Euclidean algorithm efficiently computes the `gcd`: repeatedly replace the larger number with the remainder of dividing the two numbers until one becomes zero. The other number is the `gcd`.
Since we're inserting nodes as we traverse, we need to be careful to advance the pointer past the newly inserted node to avoid processing it again.

### Algorithm

1. Start with `cur` pointing to the head of the list.
2. While `cur.next` exists:
   - Get the values of `cur` and `cur.next` as `n1` and `n2`.
   - Compute their `gcd` using the Euclidean algorithm.
   - Create a new node with the `gcd` value.
   - Insert it between `cur` and `cur.next` by adjusting pointers.
   - Move `cur` to `cur.next.next` to skip over the newly inserted node.
3. Return the head of the modified list.

::tabs-start

```python
# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def insertGreatestCommonDivisors(self, head: Optional[ListNode]) -> Optional[ListNode]:
        def gcd(a, b):
            while b > 0:
                a, b = b, a % b
            return a

        cur = head
        while cur.next:
            n1, n2 = cur.val, cur.next.val
            cur.next = ListNode(gcd(n1, n2), cur.next)
            cur = cur.next.next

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
    public ListNode insertGreatestCommonDivisors(ListNode head) {
        if (head == null) return null;

        ListNode cur = head;

        while (cur.next != null) {
            int n1 = cur.val, n2 = cur.next.val;
            int gcdValue = gcd(n1, n2);
            ListNode newNode = new ListNode(gcdValue, cur.next);
            cur.next = newNode;
            cur = newNode.next;
        }

        return head;
    }

    private int gcd(int a, int b) {
        while (b > 0) {
            int temp = b;
            b = a % b;
            a = temp;
        }
        return a;
    }
}
```

```typescript
class Solution {
  /**
   * @param {ListNode} head
   * @return {ListNode}
   */
  insertGreatestCommonDivisors(head: ListNode | null): ListNode | null {
    if (!head) return null;
    const gcd = (a: number, b: number): number => {
      while (b > 0) {
        [a, b] = [b, a % b];
      }
      return a;
    };

    let cur = head;

    while (cur.next) {
      const n1 = cur.val,
        n2 = cur.next.val;
      const gcdValue = gcd(n1, n2);
      const newNode = new ListNode(gcdValue, cur.next);
      cur.next = newNode;
      cur = newNode.next!;
    }

    return head;
  }
}
```

::tabs-end

### Time & Space Complexity

- Time complexity: $O(n * \log (min(a, b)))$
- Space complexity:
  - $O(n)$ space for the gcd ListNodes.
  - $O(1)$ extra space.

> Where $n$ is the length of the given list, and $a$ and $b$ are two numbers passed to the $gcd()$ function.

## Common Pitfalls

### Processing Newly Inserted Nodes

After inserting a GCD node between `cur` and `cur.next`, forgetting to skip over the newly inserted node causes an infinite loop. The pointer must advance by two positions (`cur = cur.next.next`) to move past both the inserted node and reach the next original node that needs processing.

### Incorrect GCD Implementation

Implementing the Euclidean algorithm incorrectly by not handling the base case properly or swapping values in the wrong order. The algorithm should continue until one value becomes zero, and the order of operands in the modulo operation matters. Using `a % b` when `a < b` returns `a`, which is correct, but some implementations incorrectly assume `a > b`.

### Off-by-One at List End

Attempting to access `cur.next.val` when `cur.next` is null causes a null pointer exception. The loop condition must be `while cur.next` (not `while cur`) to ensure there is always a valid pair of adjacent nodes to compute the GCD between.
