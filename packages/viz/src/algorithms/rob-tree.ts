import { defineAlgorithm } from '../define';
import { type Branch, drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone } from '../views';

export const robTree = defineAlgorithm<{ root: TreeInput }>({
  title: 'Each node returns two answers',
  python: `
def most_from_tree(root: TreeNode | None) -> int:
    def visit(node: TreeNode | None) -> tuple[int, int]:
        if node is None:
            return 0, 0
        left_take, left_leave = visit(node.left)
        right_take, right_leave = visit(node.right)
        take = node.val + left_leave + right_leave  # @node
        leave = max(left_take, left_leave) + max(right_take, right_leave)  # @node
        return take, leave  # @node

    return max(visit(root))  # @end
`,
  typescript: `
function mostFromTree(root: TreeNode | null): number {
  function visit(node: TreeNode | null): [number, number] {
    if (!node) return [0, 0];
    const [leftTake, leftLeave] = visit(node.left);
    const [rightTake, rightLeave] = visit(node.right);
    const take = node.val + leftLeave + rightLeave; // @node
    const leave = Math.max(leftTake, leftLeave) + Math.max(rightTake, rightLeave); // @node
    return [take, leave]; // @node
  }

  return Math.max(...visit(root)); // @end
}
`,
  call: {
    python: 'most_from_tree(tree_from(root))',
    typescript: 'mostFromTree(treeFrom(root))',
  },
  input: { root: [4, 5, 2, 1, 3, null, 7] },
  alsoCheck: [{ root: [3] }, { root: [3, 2, 3, null, 3, null, 1] }, { root: [1, 9] }],
  refuse: ({ root }) => refuseTree(root),
  legend: {
    here: 'This node',
    waiting: 'Its children',
    lit: 'Known',
    found: 'Taken in the best answer',
  },
  *run({ root }) {
    const tree = treeOf(root);
    const tones: Record<string, Tone> = {};
    const notes: Record<string, string> = {};
    const known = new Map<string, [number, number]>();
    const of = (node?: Branch): [number, number] => (node && known.get(node.id)) || [0, 0];
    const draw = (extra: Record<string, Tone> = {}) => [
      {
        kind: 'tree' as const,
        label: 'under each node: take it / leave it',
        nodes: drawTree(tree, { ...tones, ...extra }, notes),
      },
    ];
    function* visit(
      node: Branch,
    ): Generator<{ at: string; say: string; view: ReturnType<typeof draw> }> {
      const children = [node.left, node.right].filter((c) => c !== undefined);
      for (const child of children) yield* visit(child);
      const take = node.val + children.reduce((sum, c) => sum + of(c)[1], 0);
      const leave = children.reduce((sum, c) => sum + Math.max(...of(c)), 0);
      known.set(node.id, [take, leave]);
      notes[node.id] = `${take} / ${leave}`;
      const extra: Record<string, Tone> = { [node.id]: 'here' };
      for (const child of children) extra[child.id] = 'waiting';
      yield {
        at: 'node',
        say: children.length
          ? `Take ${node.val} and leave its children: ${take}. Leave it, and each child gives its better number: ${leave}.`
          : `${node.val} has no children. Take it: ${take}. Leave it: 0.`,
        view: draw(extra),
      };
      tones[node.id] = 'lit';
    }
    if (tree) yield* visit(tree);
    const [take, leave] = of(tree);
    const mark = (node: Branch | undefined, free: boolean) => {
      if (!node) return;
      const [t, l] = of(node);
      const taken = free && t > l;
      if (taken) tones[node.id] = 'found';
      mark(node.left, !taken);
      mark(node.right, !taken);
    };
    mark(tree, true);
    const answer = Math.max(take, leave);
    yield {
      at: 'end',
      say: `The better number at the top is the answer: ${answer}.`,
      view: draw(),
    };
    return answer;
  },
});
