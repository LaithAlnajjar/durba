import { defineAlgorithm, type Step } from '../define';
import { type Branch, drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone } from '../views';

export const pathsWithSum = defineAlgorithm<{ tree: TreeInput; target: number }>({
  title: 'Running totals that belong to the current branch only',
  python: `
def count_paths(root: TreeNode | None, target: int) -> int:
    seen = {0: 1}

    def walk(node: TreeNode | None, total: int) -> int:
        if node is None:
            return 0
        total += node.val
        found = seen.get(total - target, 0)  # @look
        seen[total] = seen.get(total, 0) + 1  # @look
        found += walk(node.left, total)
        found += walk(node.right, total)
        seen[total] -= 1  # @leave
        return found

    return walk(root, 0)
`,
  typescript: `
function countPaths(root: TreeNode | null, target: number): number {
  const seen = new Map([[0, 1]]);

  function walk(node: TreeNode | null, total: number): number {
    if (node === null) return 0;
    total += node.val;
    let found = seen.get(total - target) ?? 0; // @look
    seen.set(total, (seen.get(total) ?? 0) + 1); // @look
    found += walk(node.left, total);
    found += walk(node.right, total);
    seen.set(total, seen.get(total)! - 1); // @leave
    return found;
  }

  return walk(root, 0);
}
`,
  call: {
    python: 'count_paths(tree_from(tree), target)',
    typescript: 'countPaths(treeFrom(tree), target)',
  },
  input: { tree: [5, 3, 2, -1, 4, 6], target: 7 },
  alsoCheck: [
    { tree: [], target: 0 },
    { tree: [0, 0, 0], target: 0 },
    { tree: [1, -2, -3, 1, 3, -2, null, -1], target: -1 },
  ],
  refuse: ({ tree }) => refuseTree(tree),
  legend: { here: 'Being visited', waiting: 'Above you on this branch', lit: 'Finished' },
  *run({ tree, target }) {
    const root = treeOf(tree);
    const tones: Record<string, Tone> = {};
    const seen = new Map([[0, 1]]);
    let count = 0;
    const view = (total: number, hit?: number) => [
      { kind: 'tree' as const, nodes: drawTree(root, tones) },
      {
        kind: 'vars' as const,
        items: [
          ['total', total],
          ['looking for', total - target],
          ['found', count],
        ] as [string, number][],
      },
      {
        kind: 'map' as const,
        label: 'seen on this branch',
        entries: [...seen].filter(([, times]) => times > 0),
        found: hit,
      },
    ];

    function* walk(node: Branch | undefined, above: number): Generator<Step> {
      if (!node) return;
      const total = above + node.val;
      tones[node.id] = 'here';
      const wanted = total - target;
      const hits = seen.get(wanted) ?? 0;
      count += hits;
      const path = `The total down to ${node.val} is ${total}. A path ending here needs an earlier ${wanted}`;
      yield {
        at: 'look',
        say: hits
          ? `${path}, seen ${hits === 1 ? 'once' : `${hits} times`}. Count it.`
          : `${path}, which isn't there.`,
        view: view(total, hits ? wanted : undefined),
        row: { Node: node.val, Total: total, 'Looking for': wanted, Found: hits },
      };
      seen.set(total, (seen.get(total) ?? 0) + 1);
      tones[node.id] = 'waiting';
      yield* walk(node.left, total);
      yield* walk(node.right, total);
      seen.set(total, (seen.get(total) ?? 0) - 1);
      tones[node.id] = 'lit';
      yield {
        at: 'leave',
        say: `Leave ${node.val}. Its total ${total} doesn't count for other branches, so take it out.`,
        view: view(total),
      };
    }

    yield* walk(root, 0);
    return count;
  },
});
