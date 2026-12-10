import type { Tone, TreeItem } from './views';

/** A binary tree written level by level, with `null` for a missing child, as LeetCode does. */
export type TreeInput = (number | null)[];

export interface Branch {
  id: string;
  val: number;
  left?: Branch;
  right?: Branch;
}

export function treeOf(values: TreeInput): Branch | undefined {
  const [first, ...rest] = values;
  if (first == null) return undefined;
  const root: Branch = { id: 'n0', val: first };
  const open = [root];
  for (const parent of open) {
    for (const side of ['left', 'right'] as const) {
      if (rest.length === 0) return root;
      const val = rest.shift();
      if (val == null) continue;
      const child = { id: `n${open.length}`, val };
      parent[side] = child;
      open.push(child);
    }
  }
  return root;
}

/** The nodes to draw, with the colour and note each one has right now. */
export function drawTree(
  root: Branch | undefined,
  tones: Record<string, Tone> = {},
  notes: Record<string, string> = {},
): TreeItem[] {
  const draw = (node: Branch | undefined, parent?: Branch, side?: 'left' | 'right'): TreeItem[] =>
    node
      ? [
          {
            id: node.id,
            value: node.val,
            parent: parent?.id,
            side,
            tone: tones[node.id],
            note: notes[node.id],
          },
          ...draw(node.left, node, 'left'),
          ...draw(node.right, node, 'right'),
        ]
      : [];
  return draw(root);
}

const MOST_NODES = 15;
const MOST_LEVELS = 5;

/** Why a tree can't be shown, if it can't. */
export function refuseTree(values: TreeInput): string | undefined {
  const count = values.filter((v) => v !== null).length;
  if (count > MOST_NODES) return `Use up to ${MOST_NODES} nodes.`;
  const root = treeOf(values);
  if (drawTree(root).length !== count) {
    return 'Write the tree level by level, with null where a child is missing.';
  }
  if (depth(root) > MOST_LEVELS) return `Use up to ${MOST_LEVELS} levels.`;
  return undefined;
}

const depth = (node: Branch | undefined): number =>
  node ? 1 + Math.max(depth(node.left), depth(node.right)) : 0;
