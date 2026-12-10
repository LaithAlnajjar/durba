import { defineAlgorithm, type Step } from '../define';
import { type Branch, drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone } from '../views';

export const treeDiameter = defineAlgorithm<{ tree: TreeInput }>({
  title: 'Hand up the height, keep the best bend',
  python: `
def longest_path(root: TreeNode | None) -> int:
    best = 0

    def height(node: TreeNode | None) -> int:
        nonlocal best
        if node is None:
            return 0
        left = height(node.left)  # @down
        right = height(node.right)  # @down
        best = max(best, left + right)  # @answer
        return 1 + max(left, right)  # @answer

    height(root)
    return best
`,
  typescript: `
function longestPath(root: TreeNode | null): number {
  let best = 0;

  function height(node: TreeNode | null): number {
    if (node === null) return 0;
    const left = height(node.left); // @down
    const right = height(node.right); // @down
    best = Math.max(best, left + right); // @answer
    return 1 + Math.max(left, right); // @answer
  }

  height(root);
  return best;
}
`,
  call: { python: 'longest_path(tree_from(tree))', typescript: 'longestPath(treeFrom(tree))' },
  input: { tree: [1, 2, 3, 4, 5, null, null, 6, null, null, 7] },
  alsoCheck: [{ tree: [] }, { tree: [1] }, { tree: [1, 2] }, { tree: [1, null, 2, 3, 4] }],
  refuse: ({ tree }) => refuseTree(tree),
  legend: { here: 'Being worked out', waiting: 'Waiting for its sides', lit: 'Height known' },
  *run({ tree }) {
    const root = treeOf(tree);
    const tones: Record<string, Tone> = {};
    const notes: Record<string, string> = {};
    let best = 0;
    const view = () => [
      { kind: 'tree' as const, nodes: drawTree(root, tones, notes) },
      { kind: 'vars' as const, items: [['best', best]] as [string, number][] },
    ];

    function* height(node: Branch | undefined): Generator<Step, number> {
      if (!node) return 0;
      if (node.left || node.right) {
        tones[node.id] = 'here';
        yield { at: 'down', say: `${node.val} asks its sides how high they are.`, view: view() };
        tones[node.id] = 'waiting';
      }
      const left = yield* height(node.left);
      const right = yield* height(node.right);
      const better = left + right > best;
      best = Math.max(best, left + right);
      tones[node.id] = 'here';
      notes[node.id] = `height ${1 + Math.max(left, right)}`;
      yield {
        at: 'answer',
        say: `At ${node.val}: left ${left}, right ${right}. A path bending here has ${left + right} ${left + right === 1 ? 'step' : 'steps'}${better ? ', the best so far' : ''}. It hands up 1 + ${Math.max(left, right)}.`,
        view: view(),
        row: {
          Node: node.val,
          Left: left,
          Right: right,
          'Bend here': left + right,
          'Hands up': 1 + Math.max(left, right),
          best,
        },
      };
      tones[node.id] = 'lit';
      return 1 + Math.max(left, right);
    }

    yield* height(root);
    return best;
  },
});
