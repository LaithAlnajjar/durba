import { defineAlgorithm, type Step } from '../define';
import { type Branch, drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone } from '../views';

export const validateSearchTree = defineAlgorithm<{ tree: TreeInput }>({
  title: 'Every turn narrows what is allowed',
  python: `
def is_search_tree(root: TreeNode | None) -> bool:
    def fits(node: TreeNode | None, low: float, high: float) -> bool:
        if node is None:
            return True
        if not low < node.val < high:
            return False  # @wrong
        return (  # @fits
            fits(node.left, low, node.val)  # @fits
            and fits(node.right, node.val, high)  # @fits
        )  # @fits

    return fits(root, float("-inf"), float("inf"))
`,
  typescript: `
function isSearchTree(root: TreeNode | null): boolean {
  function fits(node: TreeNode | null, low: number, high: number): boolean {
    if (node === null) return true;
    if (node.val <= low || node.val >= high) return false; // @wrong
    return fits(node.left, low, node.val) && fits(node.right, node.val, high); // @fits
  }

  return fits(root, -Infinity, Infinity);
}
`,
  call: { python: 'is_search_tree(tree_from(tree))', typescript: 'isSearchTree(treeFrom(tree))' },
  input: { tree: [8, 3, 12, 1, 6, 5, 14] },
  alsoCheck: [
    { tree: [] },
    { tree: [2, 1, 3] },
    { tree: [2, 2] },
    { tree: [8, 3, 12, 1, 9] },
    { tree: [8, 3, 12, 1, 6, 10, 14] },
  ],
  refuse: ({ tree }) => refuseTree(tree),
  legend: { here: 'Being checked', lit: 'Fits', out: 'Breaks the rule' },
  *run({ tree }) {
    const root = treeOf(tree);
    const tones: Record<string, Tone> = {};
    const notes: Record<string, string> = {};
    const limit = (n: number) => (n === -Infinity ? '−∞' : n === Infinity ? '∞' : String(n));
    const view = (low: number, high: number) => [
      { kind: 'tree' as const, nodes: drawTree(root, tones, notes) },
      {
        kind: 'vars' as const,
        items: [
          ['low', limit(low)],
          ['high', limit(high)],
        ] as [string, string][],
      },
    ];

    function* fits(node: Branch | undefined, low: number, high: number): Generator<Step, boolean> {
      if (!node) return true;
      const row = { Node: node.val, low: limit(low), high: limit(high) };
      const between =
        low === -Infinity && high === Infinity
          ? 'may be anything'
          : low === -Infinity
            ? `must be less than ${high}`
            : high === Infinity
              ? `must be more than ${low}`
              : `must lie between ${low} and ${high}`;
      if (node.val <= low || node.val >= high) {
        tones[node.id] = 'out';
        notes[node.id] = 'wrong';
        yield {
          at: 'wrong',
          say: `The node here ${between}, but it's ${node.val}. This is not a search tree.`,
          view: view(low, high),
          row: { ...row, Fits: 'no' },
        };
        return false;
      }
      tones[node.id] = 'here';
      yield {
        at: 'fits',
        say: `The node here ${between}. ${node.val} fits.`,
        view: view(low, high),
        row: { ...row, Fits: 'yes' },
      };
      tones[node.id] = 'lit';
      return (yield* fits(node.left, low, node.val)) && (yield* fits(node.right, node.val, high));
    }

    return yield* fits(root, -Infinity, Infinity);
  },
});
