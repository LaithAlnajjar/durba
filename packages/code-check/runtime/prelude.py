"""Node types and helpers that checked code can use without declaring them."""


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def list_from(values):
    head = None
    for value in reversed(values):
        head = ListNode(value, head)
    return head


def list_to_array(head):
    values = []
    while head:
        values.append(head.val)
        head = head.next
        if len(values) > 10_000:
            raise AssertionError("the list loops back on itself")
    return values


def tree_from(values):
    """Builds a tree from level order, with None for a missing child."""
    if not values or values[0] is None:
        return None
    root = TreeNode(values[0])
    parents = [root]
    i = 1
    for parent in parents:
        for side in ("left", "right"):
            if i < len(values) and values[i] is not None:
                child = TreeNode(values[i])
                setattr(parent, side, child)
                parents.append(child)
            i += 1
    return root


def tree_to_array(root):
    values = []
    level = [root]
    for node in level:
        values.append(node.val if node else None)
        if node:
            level += [node.left, node.right]
    while values and values[-1] is None:
        values.pop()
    return values


NAMES = {
    "ListNode": ListNode,
    "TreeNode": TreeNode,
    "list_from": list_from,
    "list_to_array": list_to_array,
    "tree_from": tree_from,
    "tree_to_array": tree_to_array,
}
