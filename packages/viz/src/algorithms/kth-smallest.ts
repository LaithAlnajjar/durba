import { defineAlgorithm } from '../define';
import { drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone } from '../views';

export const kthSmallest = defineAlgorithm<{ tree: TreeInput; k: number }>({
  title: 'Walk in sorted order, and stop when you have enough',
  python: `
def kth_smallest(root: TreeNode | None, k: int) -> int:
    waiting = []
    node = root
    while True:
        while node:
            waiting.append(node)  # @left
            node = node.left  # @left
        node = waiting.pop()  # @take
        k -= 1  # @take
        if k == 0:
            return node.val  # @found
        node = node.right  # @take
`,
  typescript: `
function kthSmallest(root: TreeNode | null, k: number): number {
  const waiting: TreeNode[] = [];
  let node = root;
  while (true) {
    while (node) {
      waiting.push(node); // @left
      node = node.left; // @left
    }
    const next = waiting.pop()!; // @take
    if (--k === 0) return next.val; // @found, take
    node = next.right; // @take
  }
}
`,
  call: {
    python: 'kth_smallest(tree_from(tree), k)',
    typescript: 'kthSmallest(treeFrom(tree), k)',
  },
  input: { tree: [8, 3, 12, 1, 6, null, 14, null, null, 5], k: 4 },
  alsoCheck: [
    { tree: [1], k: 1 },
    { tree: [2, 1, 3], k: 3 },
    { tree: [3, 1, null, null, 2], k: 2 },
  ],
  refuse: ({ tree, k }) => {
    const problem = refuseTree(tree);
    if (problem) return problem;
    const values = tree.filter((v) => v !== null);
    if (!Number.isInteger(k) || k < 1 || k > values.length) {
      return `k should be from 1 to ${values.length}.`;
    }
    const inorder = drawnInOrder(tree);
    return inorder.every((v, i) => i === 0 || (inorder[i - 1] as number) < v)
      ? undefined
      : 'This is not a search tree: smaller values go left, larger ones right.';
  },
  legend: { here: 'Now', waiting: 'On the stack', lit: 'Counted', found: 'The answer' },
  *run({ tree, k }) {
    const root = treeOf(tree);
    const tones: Record<string, Tone> = {};
    const waiting: NonNullable<typeof root>[] = [];
    let left = k;
    const view = () => [
      { kind: 'tree' as const, nodes: drawTree(root, tones) },
      { kind: 'stack' as const, label: 'waiting', items: waiting.map((n) => n.val) },
      { kind: 'vars' as const, items: [['k', left]] as [string, number][] },
    ];
    let node = root;
    for (;;) {
      const from = node;
      while (node) {
        waiting.push(node);
        tones[node.id] = 'waiting';
        node = node.left;
      }
      if (from) {
        const passed = waiting.slice(waiting.indexOf(from)).map((n) => n.val);
        yield {
          at: 'left',
          say:
            passed.length === 1
              ? `Go to ${passed[0]}. Nothing is smaller on its left.`
              : `Go left as far as possible: ${passed.join(', ')}. They all wait.`,
          view: view(),
        };
      }
      const next = waiting.pop();
      if (!next) throw new Error('k is larger than the tree');
      left--;
      tones[next.id] = left === 0 ? 'found' : 'here';
      yield {
        at: left === 0 ? 'found' : 'take',
        say:
          left === 0
            ? `Take ${next.val}. That's number ${k}, so stop here.`
            : `Take ${next.val}, the smallest one left. ${next.right ? 'Continue in its right side.' : 'It has no right side, so go back to the stack.'}`,
        view: view(),
        row: { Taken: next.val, 'Still to go': left },
      };
      if (left === 0) return next.val;
      tones[next.id] = 'lit';
      node = next.right;
    }
  },
});

function drawnInOrder(tree: TreeInput): number[] {
  const walk = (node: ReturnType<typeof treeOf>): number[] =>
    node ? [...walk(node.left), node.val, ...walk(node.right)] : [];
  return walk(treeOf(tree));
}
