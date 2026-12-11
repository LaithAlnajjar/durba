import { defineAlgorithm, type Step } from '../define';
import type { TreeItem } from '../views';

export const buildTree = defineAlgorithm<{ preorder: number[]; inorder: number[] }>({
  title: 'One order names the root, the other splits',
  python: `
def build(preorder: list[int], inorder: list[int]) -> TreeNode | None:
    place = {value: i for i, value in enumerate(inorder)}
    next_root = 0

    def grow(low: int, high: int) -> TreeNode | None:
        nonlocal next_root
        if low > high:
            return None
        node = TreeNode(preorder[next_root])  # @root
        next_root += 1  # @root
        middle = place[node.val]  # @root
        node.left = grow(low, middle - 1)  # @left
        node.right = grow(middle + 1, high)  # @right
        return node

    return grow(0, len(inorder) - 1)
`,
  typescript: `
function build(preorder: number[], inorder: number[]): TreeNode | null {
  const place = new Map(inorder.map((value, i) => [value, i]));
  let nextRoot = 0;

  function grow(low: number, high: number): TreeNode | null {
    if (low > high) return null;
    const node = new TreeNode(preorder[nextRoot++]); // @root
    const middle = place.get(node.val)!; // @root
    node.left = grow(low, middle - 1); // @left
    node.right = grow(middle + 1, high); // @right
    return node;
  }

  return grow(0, inorder.length - 1);
}
`,
  call: {
    python: 'tree_to_array(build(preorder, inorder))',
    typescript: 'treeToArray(build(preorder, inorder))',
  },
  input: { preorder: [3, 9, 6, 20, 15, 7], inorder: [6, 9, 3, 15, 20, 7] },
  alsoCheck: [
    { preorder: [], inorder: [] },
    { preorder: [1], inorder: [1] },
    { preorder: [1, 2, 3], inorder: [3, 2, 1] },
    { preorder: [1, 2, 3], inorder: [1, 2, 3] },
  ],
  refuse: ({ preorder, inorder }) => {
    if (preorder.length > 12) return 'Use up to 12 values.';
    const same = [...preorder].sort().join() === [...inorder].sort().join();
    if (!same || new Set(preorder).size !== preorder.length) {
      return 'Both lists need the same values, each once.';
    }
    return plan(preorder, inorder) ? undefined : 'No tree has these two orders.';
  },
  legend: { here: 'New root', lit: 'Built' },
  *run({ preorder, inorder }) {
    const nodes = plan(preorder, inorder) ?? [];
    let next = 0;

    function* grow(low: number, high: number): Generator<Step> {
      if (low > high) return;
      const value = preorder[next] as number;
      const at = next++;
      const middle = inorder.indexOf(value);
      const node = nodes.find((n) => n.value === value) as TreeItem;
      node.hidden = false;
      node.tone = 'here';
      const count = (n: number) => (n === 0 ? 'nothing' : `${n} ${n === 1 ? 'value' : 'values'}`);
      yield {
        at: 'root',
        say: `The next value in preorder is ${value}, so it's the root of this part. In inorder it has ${count(middle - low)} on its left and ${count(high - middle)} on its right.`,
        view: [
          {
            kind: 'row',
            label: 'preorder',
            values: preorder,
            tones: {
              ...Object.fromEntries(preorder.slice(0, at).map((_, i) => [i, 'lit'])),
              [at]: 'here',
            },
          },
          {
            kind: 'row',
            label: 'inorder',
            values: inorder,
            tones: { [middle]: 'here' },
            range: { from: low, to: high, label: 'this part' },
          },
          { kind: 'tree', nodes },
        ],
        row: {
          Root: value,
          Left: inorder.slice(low, middle).join(' ') || '-',
          Right: inorder.slice(middle + 1, high + 1).join(' ') || '-',
        },
      };
      node.tone = 'lit';
      yield* grow(low, middle - 1);
      yield* grow(middle + 1, high);
    }

    yield* grow(0, inorder.length - 1);
    return levels(nodes);
  },
});

/** All nodes of the finished tree, hidden until they are built, or undefined if there is no such tree. */
function plan(preorder: number[], inorder: number[]): TreeItem[] | undefined {
  const nodes: TreeItem[] = [];
  let next = 0;
  const grow = (low: number, high: number, parent?: string, side?: 'left' | 'right'): boolean => {
    if (low > high) return true;
    const value = preorder[next++] as number;
    const middle = inorder.indexOf(value);
    if (middle < low || middle > high) return false;
    const id = String(value);
    nodes.push({ id, value, parent, side, hidden: true });
    return grow(low, middle - 1, id, 'left') && grow(middle + 1, high, id, 'right');
  };
  return grow(0, inorder.length - 1) ? nodes : undefined;
}

/** The tree level by level, with null for a missing child and none at the end. */
function levels(nodes: TreeItem[]): (number | null)[] {
  const values: (number | null)[] = [];
  const queue: (TreeItem | undefined)[] = [nodes.find((n) => !n.parent)];
  for (const node of queue) {
    values.push(node ? (node.value as number) : null);
    if (!node) continue;
    for (const side of ['left', 'right']) {
      queue.push(nodes.find((n) => n.parent === node.id && n.side === side));
    }
  }
  while (values.at(-1) === null) values.pop();
  return values;
}
