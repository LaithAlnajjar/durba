export interface Place {
  x: number;
  y: number;
}

/**
 * Finds a place for each node on a small grid, so that edges are short, rarely cross and never run
 * through another node. Arrows lead to the right or down where possible. The same graph always gets
 * the same places.
 *
 * It starts from a few shuffled arrangements, swaps places as long as that helps, and keeps the
 * best. That is enough for the graphs in a walkthrough, which have ten nodes at most.
 */
export function placeNodes(
  nodes: string[],
  edges: readonly (readonly [string, string])[],
  arrows = false,
): Map<string, Place> {
  const columns = nodes.length <= 4 ? 3 : 4;
  const cells: Place[] = Array.from({ length: columns * 3 }, (_, i) => ({
    x: i % columns,
    y: Math.floor(i / columns),
  }));
  const links = edges.map(([a, b]) => [nodes.indexOf(a), nodes.indexOf(b)] as const);
  const random = randomFrom(7);

  let best: number[] = [];
  let bestCost = Number.POSITIVE_INFINITY;
  for (let attempt = 0; attempt < 40; attempt++) {
    // order[i] is the cell of node i. The cells after the last node stay empty.
    const order = cells.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) swap(order, i, Math.floor(random() * (i + 1)));
    let cost = costOf(order);
    for (let improved = true; improved; ) {
      improved = false;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < order.length; j++) {
          swap(order, i, j);
          const next = costOf(order);
          if (next < cost - 1e-9) {
            cost = next;
            improved = true;
          } else swap(order, i, j);
        }
      }
    }
    if (cost < bestCost) {
      bestCost = cost;
      best = order;
    }
  }

  const places = nodes.map((_, i) => cells[best[i] as number] as Place);
  const left = Math.min(...places.map((p) => p.x));
  const top = Math.min(...places.map((p) => p.y));
  return new Map(
    nodes.map((id, i) => {
      const { x, y } = places[i] as Place;
      return [id, { x: x - left, y: y - top }];
    }),
  );

  function costOf(order: number[]): number {
    const at = (node: number) => cells[order[node] as number] as Place;
    const start = at(0);
    // The first node is where most walks begin, so it belongs to the top left.
    let cost = nodes.length > 0 ? 0.4 * start.x + 0.3 * start.y : 0;
    for (const [i, [a, b]] of links.entries()) {
      const [p, q] = [at(a), at(b)];
      cost += (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
      if (arrows) cost += q.x < p.x ? 5 * (p.x - q.x) : q.x === p.x && q.y < p.y ? 2 : 0;
      for (let node = 0; node < nodes.length; node++) {
        if (node !== a && node !== b && distance(at(node), p, q) < 0.35) cost += 40;
      }
      for (const [c, d] of links.slice(i + 1)) {
        if (a !== c && a !== d && b !== c && b !== d && cross(p, q, at(c), at(d))) cost += 12;
      }
    }
    return cost;
  }
}

const swap = (list: number[], i: number, j: number) => {
  [list[i], list[j]] = [list[j] as number, list[i] as number];
};

/** Distance from a point to the stretch between `a` and `b`. */
function distance(point: Place, a: Place, b: Place): number {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const length = dx * dx + dy * dy;
  const along = length && ((point.x - a.x) * dx + (point.y - a.y) * dy) / length;
  const t = Math.max(0, Math.min(1, along));
  return Math.hypot(point.x - a.x - t * dx, point.y - a.y - t * dy);
}

function cross(a: Place, b: Place, c: Place, d: Place): boolean {
  const side = (p: Place, q: Place, r: Place) =>
    Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
  return side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
}

/** Repeatable random numbers, so that a picture never changes between visits. */
function randomFrom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}
