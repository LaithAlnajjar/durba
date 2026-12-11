import type { TreeItem } from './views';

export interface TreeLayout {
  /** Position of each node. `x` counts columns from the left and `y` counts levels from the top. */
  places: Map<string, { x: number; y: number }>;
  columns: number;
  levels: number;
}

/**
 * Nodes with a `side` form a binary tree: each gets its own column, so left is always left of its
 * parent. In any other tree, leaves stand side by side and a parent stands above the middle of its
 * children.
 */
export function layoutTree(nodes: TreeItem[]): TreeLayout {
  const children = Map.groupBy(nodes, (n) => n.parent);
  const isBinary = nodes.some((n) => n.side);
  const places: TreeLayout['places'] = new Map();
  let columns = 0;
  let levels = 0;

  function place(node: TreeItem, y: number): number {
    levels = Math.max(levels, y + 1);
    const below = children.get(node.id) ?? [];
    let x: number;
    if (isBinary) {
      for (const child of below) if (child.side === 'left') place(child, y + 1);
      x = columns++;
      for (const child of below) if (child.side === 'right') place(child, y + 1);
    } else {
      const xs = below.map((child) => place(child, y + 1));
      x = xs.length > 0 ? ((xs[0] ?? 0) + (xs.at(-1) ?? 0)) / 2 : columns++;
    }
    places.set(node.id, { x, y });
    return x;
  }

  for (const root of children.get(undefined) ?? []) place(root, 0);
  return { places, columns, levels };
}
