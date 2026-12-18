import { defineAlgorithm, type Step } from '../define';
import { type Branch, drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone, Value } from '../views';

export const treeBalanced = defineAlgorithm<{ tree: TreeInput }>({
  title: 'Return height going up, or −1 as soon as a side leans too far',
  python: `
def is_balanced(root: TreeNode | None) -> bool:
    def height(node: TreeNode | None) -> int:
        if node is None:
            return 0
        left = height(node.left)  # @down
        right = height(node.right)  # @down
        if left == -1 or right == -1 or abs(left - right) > 1:
            return -1  # @bad
        return 1 + max(left, right)  # @ok

    return height(root) != -1  # @end
`,
  typescript: `
function isBalanced(root: TreeNode | null): boolean {
  function height(node: TreeNode | null): number {
    if (node === null) return 0;
    const left = height(node.left); // @down
    const right = height(node.right); // @down
    if (left === -1 || right === -1 || Math.abs(left - right) > 1) return -1; // @bad
    return 1 + Math.max(left, right); // @ok
  }

  return height(root) !== -1; // @end
}
`,
  call: { python: 'is_balanced(tree_from(tree))', typescript: 'isBalanced(treeFrom(tree))' },
  input: { tree: [1, 2, 3, 4, null, null, 5, 6] },
  alsoCheck: [
    { tree: [] },
    { tree: [1] },
    { tree: [1, 2, 3, 4, 5] },
    { tree: [1, 2, null, 3] },
    { tree: [1, 2, 2, 3, null, null, 3, 4, null, null, 4] },
  ],
  refuse: ({ tree }) => refuseTree(tree),
  legend: {
    here: 'Working out now',
    waiting: 'Waiting for its sides',
    lit: 'Balanced (height known)',
    out: 'Out of balance (−1)',
  },
  *run({ tree }) {
    const root = treeOf(tree);
    const tones: Record<string, Tone> = {};
    const notes: Record<string, string> = {};

    const view = (node: Value, left: Value, right: Value, returns: Value) => [
      { kind: 'tree' as const, nodes: drawTree(root, tones, notes) },
      {
        kind: 'vars' as const,
        items: [
          ['node', node],
          ['left', left],
          ['right', right],
          ['returns', returns],
        ] as [string, Value][],
      },
    ];

    function* height(node: Branch | undefined): Generator<Step, number> {
      if (!node) return 0;
      if (node.left || node.right) {
        tones[node.id] = 'here';
        yield {
          at: 'down',
          say: `${node.val} asks its left and right sides to report their heights.`,
          view: view(node.val, '?', '?', '?'),
        };
        tones[node.id] = 'waiting';
      }

      const left = yield* height(node.left);
      const right = yield* height(node.right);
      const unbalanced = left === -1 || right === -1 || Math.abs(left - right) > 1;

      if (unbalanced) {
        tones[node.id] = 'out';
        notes[node.id] = '−1';
        yield {
          at: 'bad',
          say:
            left === -1 || right === -1
              ? `At ${node.val}: a child already reported −1, so pass −1 straight up.`
              : `At ${node.val}: left height ${left} and right height ${right} differ by ${Math.abs(left - right)} (> 1). Report −1.`,
          view: view(node.val, left, right, -1),
          row: { Node: node.val, Left: left, Right: right, Returns: -1 },
        };
        return -1;
      }

      const h = 1 + Math.max(left, right);
      tones[node.id] = 'here';
      notes[node.id] = `h = ${h}`;
      yield {
        at: 'ok',
        say: `At ${node.val}: left ${left}, right ${right} (diff ${Math.abs(left - right)} ≤ 1). Balanced — hand up height ${h}.`,
        view: view(node.val, left, right, h),
        row: { Node: node.val, Left: left, Right: right, Returns: h },
      };
      tones[node.id] = 'lit';
      return h;
    }

    const result = yield* height(root);
    const balanced = result !== -1;
    yield {
      at: 'end',
      say: balanced
        ? root
          ? `The root returned height ${result} (not −1), so the tree is balanced.`
          : 'An empty tree has height 0 and is balanced.'
        : 'The root received −1, so the tree is not balanced.',
      view: view(root ? root.val : 'null', '-', '-', balanced ? 'true' : 'false'),
    };
    return balanced;
  },
});
