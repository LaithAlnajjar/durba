/** Node types and helpers that checked code can use without declaring them. */

export class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

export class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

export function listFrom(values: number[]): ListNode | null {
  return values.reduceRight<ListNode | null>((next, value) => new ListNode(value, next), null);
}

export function listToArray(head: ListNode | null): number[] {
  const values: number[] = [];
  for (let node = head; node; node = node.next) {
    values.push(node.val);
    if (values.length > 10_000) throw new Error('the list loops back on itself');
  }
  return values;
}

/** Builds a tree from level order, with null for a missing child. */
export function treeFrom(values: (number | null)[]): TreeNode | null {
  const [first] = values;
  if (first === undefined || first === null) return null;
  const root = new TreeNode(first);
  const parents = [root];
  let i = 1;
  for (const parent of parents) {
    for (const side of ['left', 'right'] as const) {
      const value = values[i++];
      if (value === undefined || value === null) continue;
      const child = new TreeNode(value);
      parent[side] = child;
      parents.push(child);
    }
  }
  return root;
}

export function treeToArray(root: TreeNode | null): (number | null)[] {
  const values: (number | null)[] = [];
  const level = [root];
  for (const node of level) {
    values.push(node ? node.val : null);
    if (node) level.push(node.left, node.right);
  }
  while (values.at(-1) === null) values.pop();
  return values;
}
