---
number: 142
title: Linked List Cycle II
difficulty: Medium
pattern: Linked List
summary: 'A linked list may lead back into itself. Return the node where the circle begins, or nothing if the list just ends. Don’t change the list.'
example: { input: 'head = 3 → 2 → 0 → 4, and 4 points back to 2', output: 'the node 2', why: 'Following the arrows, 2 is the first node you visit a second time.' }
complexity: 'A set gives `O(n)` time and memory. Then aim for constant extra memory.'
hints:
  - 'With a set of visited nodes it is short. Which node do you return?'
  - 'Without a set, first find out whether there is a circle: one walker takes single steps, the other double steps.'
  - 'When they meet, put one walker back at the head. From now on both take single steps. Why do they meet at the entrance?'
---
## 1. Meet, then meet again

### Intuition

First find a meeting place, with a slow and a fast walker as in Linked List Cycle. If the fast one reaches the end, there is no circle.

Now for the entrance. Say the road from the head to the entrance has `a` steps, and the meeting place lies `b` steps after the entrance. Let the circle be `c` steps long.

- The slow walker has gone $a + b$ steps. It is caught before it finishes its first round.
- The fast walker has gone twice as far, and the difference is a number of whole rounds. So $a + b$, the difference, is **a whole number of rounds**.

Read that from the meeting place. Going $a$ more steps from there brings you to $b + a$ steps after the entrance. That is a whole number of rounds, so you stand **at the entrance**. And $a$ steps from the head also lead to the entrance.

You don't know `a`, but you don't need to. Start one walker at the head and one at the meeting place, both with single steps. The place where they meet is the entrance.

### Algorithm

1. Walk with `slow` and `fast` until they meet. If `fast` reaches the end, return nothing.
2. Put `slow` back at the head.
3. Move both one step at a time until they are equal. Return that node.

::tabs-start

```python
class Solution:
    def detectCycle(self, head: ListNode | None) -> ListNode | None:
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
            if slow is fast:
                slow = head
                while slow is not fast:
                    slow = slow.next
                    fast = fast.next
                return slow
        return None
```

```python check
for before in range(6):
    for circle in range(6):
        nodes = [ListNode(i) for i in range(before + circle)]
        for a, b in zip(nodes, nodes[1:]):
            a.next = b
        if circle:
            nodes[-1].next = nodes[before]
        expected = nodes[before] if circle else None
        assert Solution().detectCycle(nodes[0] if nodes else None) is expected
```

```typescript
function detectCycle(head: ListNode | null): ListNode | null {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) {
      slow = head;
      while (slow !== fast) {
        slow = slow!.next;
        fast = fast!.next;
      }
      return slow;
    }
  }
  return null;
}
```

```typescript check
const nodes = [3, 2, 0, 4].map((value) => new ListNode(value));
for (let i = 0; i + 1 < nodes.length; i++) nodes[i].next = nodes[i + 1];
assert.equal(detectCycle(nodes[0]), null);
nodes[3].next = nodes[1];
assert.equal(detectCycle(nodes[0]), nodes[1]);
nodes[3].next = nodes[0];
assert.equal(detectCycle(nodes[0]), nodes[0]);
assert.equal(detectCycle(null), null);
```

::tabs-end

### Complexity

- Time: $O(n)$. The slow walker goes round once at most, and the second walk is no longer than the list.
- Space: $O(1)$.

## Common Pitfalls

### Returning the first meeting place

The walkers usually meet somewhere inside the circle, not at its entrance. The second walk is needed.

### Comparing values

Two different nodes can hold the same value. Compare the nodes themselves: `is` in Python, `===` on the nodes in TypeScript.

### Starting the two walkers apart

Some versions of cycle detection start `fast` one step ahead. For a yes or no answer that is fine. Here it breaks the calculation, and the second walk may never end.
