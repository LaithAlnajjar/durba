import { defineAlgorithm } from '../define';
import { type Edge, Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const prim = defineAlgorithm<{ n: number; edges: Edge[] }>({
  title: 'The cheapest edge that leads outside',
  python: `
from heapq import heappush, heappop

def cheapest_network(n: int, edges: list[list[int]]) -> int:
    graph = [[] for _ in range(n)]
    for a, b, cost in edges:
        graph[a].append((cost, b))
        graph[b].append((cost, a))

    inside = set()
    total = 0
    heap = [(0, 0)]  # @start
    while heap:
        cost, node = heappop(heap)  # @take
        if node in inside:
            continue  # @old
        inside.add(node)  # @join
        total += cost  # @join
        for edge in graph[node]:
            if edge[1] not in inside:
                heappush(heap, edge)  # @push
    return total if len(inside) == n else -1  # @end
`,
  typescript: `
function cheapestNetwork(n: number, edges: number[][]): number {
  const graph: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [a, b, cost] of edges) {
    graph[a].push([cost, b]);
    graph[b].push([cost, a]);
  }

  const inside = new Set<number>();
  let total = 0;
  const heap = new Heap<[cost: number, node: number]>((a, b) => a[0] < b[0]);
  heap.push([0, 0]); // @start
  while (heap.size > 0) {
    const [cost, node] = heap.pop()!; // @take
    if (inside.has(node)) continue; // @old
    inside.add(node); // @join
    total += cost; // @join
    for (const edge of graph[node]) {
      if (!inside.has(edge[1])) heap.push(edge); // @push
    }
  }
  return inside.size === n ? total : -1; // @end
}
`,
  call: { python: 'cheapest_network(n, edges)', typescript: 'cheapestNetwork(n, edges)' },
  input: {
    n: 6,
    edges: [
      [0, 1, 4],
      [0, 2, 3],
      [1, 2, 1],
      [1, 3, 2],
      [2, 4, 6],
      [3, 4, 5],
      [3, 5, 7],
      [4, 5, 8],
    ],
  },
  alsoCheck: [
    { n: 1, edges: [] },
    { n: 3, edges: [[0, 1, 2]] },
    {
      n: 4,
      edges: [
        [0, 1, 1],
        [1, 2, 1],
        [2, 3, 1],
        [3, 0, 1],
      ],
    },
  ],
  refuse: ({ n, edges }) =>
    refuseGraph(n, edges) ??
    (edges.some(([, , c]) => !Number.isInteger(c) || Math.abs(Number(c)) > 99)
      ? 'Give each edge a third number: its cost, up to 99.'
      : undefined),
  legend: { here: 'Joins now', waiting: 'An edge in the heap', lit: 'Connected' },
  *run({ n, edges }) {
    const graph = new Graph(n, edges, { label: 'possible cables, with their costs' });
    const inside = new Set<number>();
    const heap: { cost: number; node: number; edge?: number }[] = [{ cost: 0, node: 0 }];
    const used: Record<number, Tone> = {};
    const tones: Record<number, Tone> = {};
    let total = 0;
    const view = () => [
      graph.draw(tones, used),
      {
        kind: 'queue' as const,
        label: 'heap: cost→node, the cheapest first',
        items: heap.map(({ cost, node }) => `${cost}→${node}`),
      },
      { kind: 'vars' as const, items: [['total', total]] as [string, number][] },
    ];
    yield {
      at: 'start',
      say: 'Start anywhere, for example at 0. That costs nothing.',
      view: view(),
    };
    while (heap.length > 0) {
      const { cost, node, edge } = heap.shift() as { cost: number; node: number; edge?: number };
      for (const i of inside) tones[i] = 'lit';
      if (inside.has(node)) {
        if (edge !== undefined) used[edge] = 'out';
        yield {
          at: ['take', 'old'],
          say: `The cheapest is ${cost}→${node}, but ${node} is connected already. Skip it.`,
          view: view(),
        };
        continue;
      }
      inside.add(node);
      total += cost;
      tones[node] = 'here';
      if (edge !== undefined) used[edge] = 'lit';
      const added = graph.neighbours(node).filter(({ to }) => !inside.has(to));
      for (const next of added) {
        heap.push({ cost: next.cost, node: next.to, edge: next.edge });
        used[next.edge] = 'waiting';
      }
      heap.sort((a, b) => a.cost - b.cost || a.node - b.node);
      yield {
        at: ['take', 'join', ...(added.length ? ['push'] : [])],
        say: [
          edge === undefined
            ? `${node} is the first.`
            : `The cheapest edge that leads outside goes to ${node}, for ${cost}.`,
          added.length
            ? `New edges to choose from: ${added.map((a) => `${a.cost}→${a.to}`).join(', ')}.`
            : '',
        ]
          .filter(Boolean)
          .join(' '),
        view: view(),
      };
    }
    for (const i of inside) tones[i] = 'lit';
    const whole = inside.size === n;
    yield {
      at: 'end',
      say: whole
        ? `Everything is connected, for ${total} in all.`
        : `The heap is empty, but not everything can be reached. So it's impossible.`,
      view: view(),
    };
    return whole ? total : -1;
  },
});
