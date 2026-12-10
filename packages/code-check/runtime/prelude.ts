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

/** The same class the TypeScript toolkit guide writes out. */
export class Heap<T> {
  private items: T[] = [];
  private before: (a: T, b: T) => boolean;

  constructor(before: (a: T, b: T) => boolean) {
    this.before = before;
  }

  get size() {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0];
  }

  push(item: T): void {
    this.items.push(item);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (!this.before(this.items[i], this.items[parent])) break;
      this.swap(i, parent);
      i = parent;
    }
  }

  pop(): T | undefined {
    const top = this.items[0];
    const last = this.items.pop();
    if (last !== undefined && this.items.length > 0) {
      this.items[0] = last;
      this.sink(0);
    }
    return top;
  }

  private sink(i: number): void {
    for (;;) {
      let first = i;
      for (const child of [2 * i + 1, 2 * i + 2]) {
        if (child < this.items.length && this.before(this.items[child], this.items[first])) {
          first = child;
        }
      }
      if (first === i) return;
      this.swap(i, first);
      i = first;
    }
  }

  private swap(i: number, j: number): void {
    [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
  }
}
