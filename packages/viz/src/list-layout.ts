import type { ListItem, Tone } from './views';

export interface Arrow {
  from: string;
  /** `null` when the list ends here. */
  to: string | null;
  /**
   * `straight` runs directly to its target, `over` jumps above the nodes in between, and the two
   * ends are short stubs. An end goes on the left when the arrow from the right needs that side.
   */
  shape: 'straight' | 'over' | 'end-right' | 'end-left';
  tone?: Tone;
}

export interface ListLayout {
  /** Position of each node. `x` counts places from the left and `y` counts lines from the top. */
  places: Map<string, { x: number; y: number }>;
  columns: number;
  lines: number;
  arrows: Arrow[];
}

export function layoutList(nodes: ListItem[]): ListLayout {
  const places: ListLayout['places'] = new Map();
  const widths: number[] = [];
  for (const node of nodes) {
    const y = node.line ?? 0;
    const x = widths[y] ?? 0;
    places.set(node.id, { x, y });
    widths[y] = x + 1;
  }

  const arrows = nodes.flatMap((node): Arrow[] => {
    if (node.next === undefined) return [];
    const from = places.get(node.id);
    const to = node.next === null ? undefined : places.get(node.next);
    const arrow = { from: node.id, ...(node.arrowTone && { tone: node.arrowTone }) };
    if (!from || !to) {
      const right = nodes.find((n) => {
        const p = places.get(n.id);
        return p?.y === from?.y && p?.x === (from?.x ?? 0) + 1;
      });
      return [{ ...arrow, to: null, shape: right?.next === node.id ? 'end-left' : 'end-right' }];
    }
    const jumps = from.y === to.y && Math.abs(from.x - to.x) !== 1;
    return [{ ...arrow, to: node.next ?? null, shape: jumps ? 'over' : 'straight' }];
  });
  return {
    places,
    columns: Math.max(0, ...widths.map((w) => w ?? 0)),
    lines: widths.length,
    arrows,
  };
}
