import { placeNodes } from './graph-layout';
import type { GraphItem, GraphLine, GraphView, Tone, Value } from './views';

/** An edge between two numbered nodes, with its cost if it has one. */
export type Edge = [from: number, to: number, cost?: number];

/** A graph for the walkthroughs. Nodes are numbered from 0, and may have names. */
export class Graph {
  private readonly places;

  constructor(
    readonly size: number,
    readonly edges: Edge[],
    private readonly options: { arrows?: boolean; names?: Value[]; label?: string } = {},
  ) {
    this.places = placeNodes(
      Array.from({ length: size }, (_, i) => String(i)),
      edges.map(([a, b]) => [String(a), String(b)]),
      options.arrows,
    );
  }

  /** Neighbours in the order of the edges. Without arrows, an edge leads both ways. */
  neighbours(node: number): { to: number; cost: number; edge: number }[] {
    return this.edges.flatMap(([a, b, cost = 1], edge) => {
      if (a === node) return [{ to: b, cost, edge }];
      if (b === node && !this.options.arrows) return [{ to: a, cost, edge }];
      return [];
    });
  }

  draw(
    tones: Record<number, Tone> = {},
    edgeTones: Record<number, Tone> = {},
    notes: Record<number, string> = {},
  ): GraphView {
    const nodes: GraphItem[] = Array.from({ length: this.size }, (_, i) => ({
      id: String(i),
      value: this.options.names?.[i] ?? i,
      ...(this.places.get(String(i)) ?? { x: 0, y: 0 }),
      tone: tones[i],
      note: notes[i],
    }));
    const edges: GraphLine[] = this.edges.map(([from, to, label], i) => ({
      from: String(from),
      to: String(to),
      label,
      tone: edgeTones[i],
    }));
    return { kind: 'graph', label: this.options.label, nodes, edges, arrows: this.options.arrows };
  }
}

/** Why a graph can't be shown, if it can't. */
export function refuseGraph(size: number, edges: Edge[], most = 8): string | undefined {
  if (!Number.isInteger(size) || size < 1 || size > most) return `Use 1 to ${most} nodes.`;
  const inside = (n: unknown) => Number.isInteger(n) && Number(n) >= 0 && Number(n) < size;
  if (edges.some(([a, b]) => !inside(a) || !inside(b) || a === b)) {
    return `Each edge joins two different nodes from 0 to ${size - 1}.`;
  }
  const pairs = new Set(edges.map(([a, b]) => `${a},${b}`));
  if (pairs.size !== edges.length || edges.length > 14) {
    return 'Use up to 14 edges, and each of them once.';
  }
  return undefined;
}
