import type { Tone, TreeItem, TreeView } from './views';

/** The trees that a Union-Find's `parent` array describes, for the walkthroughs. */
export function forest(
  parent: number[],
  tones: Record<number, Tone> = {},
  notes: Record<number, string> = {},
): TreeView {
  const nodes: TreeItem[] = [];
  const add = (node: number) => {
    const above = parent[node];
    nodes.push({
      id: String(node),
      value: node,
      parent: above === node ? undefined : String(above),
      tone: tones[node],
      note: notes[node],
    });
    for (const [child, p] of parent.entries()) if (p === node && child !== node) add(child);
  };
  for (const [node, above] of parent.entries()) if (above === node) add(node);
  return { kind: 'tree', label: 'who points at whom', nodes };
}

/** The nodes from `node` up to its root, both included. */
export function wayUp(parent: number[], node: number): number[] {
  const way = [node];
  for (let at = node; parent[at] !== at; way.push(at)) at = parent[at] as number;
  return way;
}
