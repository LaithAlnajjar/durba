import { defineAlgorithm, type Step } from '../define';
import { type Branch, drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone } from '../views';

export const treeOrders = defineAlgorithm<{ tree: TreeInput }>({
  title: 'One walk, three moments to write a node down',
  python: `
def three_orders(root: TreeNode | None) -> list[list[int]]:
    before, between, after = [], [], []

    def visit(node: TreeNode | None) -> None:
        if node is None:
            return
        before.append(node.val)  # @before
        visit(node.left)
        between.append(node.val)  # @between
        visit(node.right)
        after.append(node.val)  # @after

    visit(root)
    return [before, between, after]
`,
  typescript: `
function threeOrders(root: TreeNode | null): number[][] {
  const before: number[] = [];
  const between: number[] = [];
  const after: number[] = [];

  function visit(node: TreeNode | null): void {
    if (node === null) return;
    before.push(node.val); // @before
    visit(node.left);
    between.push(node.val); // @between
    visit(node.right);
    after.push(node.val); // @after
  }

  visit(root);
  return [before, between, after];
}
`,
  call: { python: 'three_orders(tree_from(tree))', typescript: 'threeOrders(treeFrom(tree))' },
  input: { tree: [4, 2, 6, 1, 3, null, 7] },
  alsoCheck: [{ tree: [] }, { tree: [1] }, { tree: [1, null, 2, 3] }],
  refuse: ({ tree }) => refuseTree(tree),
  legend: { here: 'Being visited', waiting: 'Waiting for a side', lit: 'Finished' },
  *run({ tree }) {
    const root = treeOf(tree);
    const tones: Record<string, Tone> = {};
    const before: number[] = [];
    const between: number[] = [];
    const after: number[] = [];
    const view = () => [
      { kind: 'tree' as const, nodes: drawTree(root, tones) },
      ...Object.entries({ before, between, after }).map(([label, values]) => ({
        kind: 'row' as const,
        label,
        values: [...values, ...Array(drawTree(root).length - values.length).fill(null)],
        tones: values.length ? { [values.length - 1]: 'lit' as const } : {},
        noIndex: true,
      })),
    ];

    function* visit(node: Branch | undefined): Generator<Step> {
      if (!node) return;
      tones[node.id] = 'here';
      before.push(node.val);
      yield {
        at: 'before',
        say: `Arrive at ${node.val}. Write it into "before", then go left.`,
        view: view(),
      };
      tones[node.id] = 'waiting';
      yield* visit(node.left);
      tones[node.id] = 'here';
      between.push(node.val);
      yield {
        at: 'between',
        say: `${node.left ? `The left side of ${node.val} is done` : `${node.val} has no left side`}. Write it into "between", then go right.`,
        view: view(),
      };
      tones[node.id] = 'waiting';
      yield* visit(node.right);
      tones[node.id] = 'here';
      after.push(node.val);
      yield {
        at: 'after',
        say: `${node.right ? `The right side of ${node.val} is done` : `${node.val} has no right side`}. Write it into "after", and leave.`,
        view: view(),
      };
      tones[node.id] = 'lit';
    }

    yield* visit(root);
    return [before, between, after];
  },
});
