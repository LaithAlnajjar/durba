import { defineAlgorithm } from '../define';
import { drawTree, refuseTree, type TreeInput, treeOf } from '../tree-input';
import type { Tone } from '../views';

export const levelOrder = defineAlgorithm<{ tree: TreeInput }>({
  title: 'Empty the queue one whole level at a time',
  python: `
from collections import deque

def level_order(root: TreeNode | None) -> list[list[int]]:
    levels = []
    queue = deque([root] if root else [])
    while queue:
        level = []
        for _ in range(len(queue)):  # @count
            node = queue.popleft()  # @take
            level.append(node.val)  # @take
            if node.left:
                queue.append(node.left)  # @take
            if node.right:
                queue.append(node.right)  # @take
        levels.append(level)  # @done
    return levels
`,
  typescript: `
function levelOrder(root: TreeNode | null): number[][] {
  const levels: number[][] = [];
  let queue = root ? [root] : [];
  while (queue.length > 0) {
    const level: number[] = [];
    const next: TreeNode[] = [];
    for (const node of queue) { // @count
      level.push(node.val); // @take
      if (node.left) next.push(node.left); // @take
      if (node.right) next.push(node.right); // @take
    }
    levels.push(level); // @done
    queue = next; // @done
  }
  return levels;
}
`,
  call: { python: 'level_order(tree_from(tree))', typescript: 'levelOrder(treeFrom(tree))' },
  input: { tree: [5, 3, 8, 1, null, 7, 9] },
  alsoCheck: [{ tree: [] }, { tree: [1] }, { tree: [1, null, 2, 3] }],
  refuse: ({ tree }) => refuseTree(tree),
  legend: { here: 'Taken out now', waiting: 'In the queue', lit: 'Done' },
  *run({ tree }) {
    const root = treeOf(tree);
    const levels: number[][] = [];
    const tones: Record<string, Tone> = root ? { [root.id]: 'waiting' } : {};
    let queue = root ? [root] : [];
    let level: number[] = [];
    let left = 0;
    const view = () => [
      { kind: 'tree' as const, nodes: drawTree(root, tones) },
      {
        kind: 'queue' as const,
        label: 'queue',
        items: queue.map((n) => n.val),
        // What was already waiting when the level began, apart from what it has added since.
        tones: Object.fromEntries(
          queue.map((_, i) => [i, i < left ? 'waiting' : 'out'] as const),
        ) as Record<number, Tone>,
      },
      {
        kind: 'map' as const,
        label: 'levels',
        entries: [...levels, ...(level.length ? [level] : [])].map(
          (values, i) => [i, values.join(' ')] as [number, string],
        ),
        here: level.length ? levels.length : undefined,
      },
    ];
    while (queue.length > 0) {
      level = [];
      left = queue.length;
      yield {
        at: 'count',
        say: `Level ${levels.length} has ${left} ${left === 1 ? 'node' : 'nodes'}: exactly what is in the queue now.`,
        view: view(),
      };
      while (left > 0) {
        const [node, ...rest] = queue;
        if (!node) break;
        const children = [node.left, node.right].filter((c) => c !== undefined);
        queue = [...rest, ...children];
        left--;
        level.push(node.val);
        tones[node.id] = 'here';
        for (const child of children) tones[child.id] = 'waiting';
        yield {
          at: 'take',
          say: `Take ${node.val}. ${
            children.length
              ? `Its ${children.length === 1 ? 'child' : 'children'} ${children.map((c) => c.val).join(' and ')} ${children.length === 1 ? 'goes' : 'go'} to the back, for the next level.`
              : 'It has no children.'
          }`,
          view: view(),
          row: {
            Level: levels.length,
            Take: node.val,
            'Queue after': queue.map((n) => n.val).join(' ') || '-',
          },
        };
        tones[node.id] = 'lit';
      }
      levels.push(level);
      level = [];
      yield { at: 'done', say: `Level ${levels.length - 1} is complete.`, view: view() };
    }
    return levels;
  },
});
