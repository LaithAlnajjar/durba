import { defineAlgorithm } from '../define';
import { type Branch, drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone, Value } from '../views';

function isValidBst(node: Branch | undefined, low: number, high: number): boolean {
  if (!node) return true;
  if (node.val <= low || node.val >= high) return false;
  return isValidBst(node.left, low, node.val) && isValidBst(node.right, node.val, high);
}

function markSubtree(node: Branch | undefined, tones: Record<string, Tone>, tone: Tone): void {
  if (!node) return;
  tones[node.id] = tone;
  markSubtree(node.left, tones, tone);
  markSubtree(node.right, tones, tone);
}

export const bstSearch = defineAlgorithm<{ tree: TreeInput; target: number }>({
  title: 'One comparison rules out a whole side',
  python: `
def find(node: TreeNode | None, target: int) -> bool:
    while node and node.val != target:  # @check
        if target < node.val:
            node = node.left  # @left
        else:
            node = node.right  # @right
    return node is not None  # @end
`,
  typescript: `
function find(node: TreeNode | null, target: number): boolean {
  while (node !== null && node.val !== target) { // @check
    if (target < node.val) node = node.left; // @left
    else node = node.right; // @right
  }
  return node !== null; // @end
}
`,
  call: { python: 'find(tree_from(tree), target)', typescript: 'find(treeFrom(tree), target)' },
  input: { tree: [8, 3, 12, 1, 6, null, 14, null, null, 5], target: 5 },
  alsoCheck: [
    { tree: [], target: 1 },
    { tree: [8, 3, 12, 1, 6, null, 14, null, null, 5], target: 7 },
    { tree: [8, 3, 12, 1, 6, null, 14, null, null, 5], target: 14 },
    { tree: [5], target: 5 },
  ],
  refuse: ({ tree, target }) => {
    const refused = refuseTree(tree);
    if (refused) return refused;
    if (!Number.isInteger(target)) return 'Use a whole number as the target.';
    return isValidBst(treeOf(tree), -Infinity, Infinity)
      ? undefined
      : 'Every node must be larger than its left subtree and smaller than its right subtree.';
  },
  legend: {
    here: 'Comparing now',
    lit: 'Visited',
    out: 'Ruled out',
    found: 'Found',
  },
  *run({ tree, target }) {
    const root = treeOf(tree);
    const tones: Record<string, Tone> = {};
    const view = (current: Branch | undefined) => [
      { kind: 'tree' as const, nodes: drawTree(root, tones) },
      {
        kind: 'vars' as const,
        items: [
          ['target', target],
          ['node', current ? current.val : 'null'],
        ] as [string, Value][],
      },
    ];

    let node = root;
    while (node && node.val !== target) {
      const goLeft = target < node.val;
      tones[node.id] = 'here';
      markSubtree(goLeft ? node.right : node.left, tones, 'out');
      yield {
        at: ['check', goLeft ? 'left' : 'right'],
        say: goLeft
          ? `${target} is less than ${node.val}, so the entire right side is ruled out. Step left.`
          : `${target} is more than ${node.val}, so the entire left side is ruled out. Step right.`,
        view: view(node),
        row: {
          Node: node.val,
          Compare: goLeft ? `${target} < ${node.val}` : `${target} > ${node.val}`,
          Move: goLeft ? 'go left' : 'go right',
        },
      };
      tones[node.id] = 'lit';
      node = goLeft ? node.left : node.right;
    }

    if (node) {
      tones[node.id] = 'found';
      yield {
        at: 'end',
        say: `Reached ${node.val} — that matches ${target}. Return true.`,
        view: view(node),
        row: { Node: node.val, Compare: `${target} = ${node.val}`, Move: 'found' },
      };
      return true;
    }

    yield {
      at: 'end',
      say: root
        ? `Stepped onto null. ${target} is not in the tree, so return false.`
        : `The tree is empty, so ${target} is not here. Return false.`,
      view: view(undefined),
      row: { Node: 'null', Compare: '-', Move: 'not found' },
    };
    return false;
  },
});
