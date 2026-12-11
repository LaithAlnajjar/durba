import { defineAlgorithm } from '../define';
import { type Edge, Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const dijkstra = defineAlgorithm<{ n: number; edges: Edge[]; start: number }>({
  title: 'The nearest open place is final',
  python: `
from heapq import heappush, heappop

def distances(n: int, edges: list[list[int]], start: int) -> list[float]:
    graph = [[] for _ in range(n)]
    for a, b, cost in edges:
        graph[a].append((b, cost))
        graph[b].append((a, cost))

    best = [float("inf")] * n
    best[start] = 0  # @start
    heap = [(0, start)]  # @start
    while heap:
        distance, node = heappop(heap)  # @take
        if distance > best[node]:
            continue  # @old
        for other, cost in graph[node]:
            if distance + cost < best[other]:
                best[other] = distance + cost  # @better
                heappush(heap, (best[other], other))  # @better
    return best
`,
  typescript: `
function distances(n: number, edges: number[][], start: number): number[] {
  const graph: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [a, b, cost] of edges) {
    graph[a].push([b, cost]);
    graph[b].push([a, cost]);
  }

  const best: number[] = new Array(n).fill(Infinity);
  best[start] = 0; // @start
  const heap = new Heap<[number, number]>((a, b) => a[0] < b[0]);
  heap.push([0, start]); // @start
  while (heap.size > 0) {
    const [distance, node] = heap.pop()!; // @take
    if (distance > best[node]) continue; // @old
    for (const [other, cost] of graph[node]) {
      if (distance + cost >= best[other]) continue;
      best[other] = distance + cost; // @better
      heap.push([best[other], other]); // @better
    }
  }
  return best;
}
`,
  call: { python: 'distances(n, edges, start)', typescript: 'distances(n, edges, start)' },
  input: {
    n: 6,
    edges: [
      [0, 1, 7],
      [0, 2, 2],
      [1, 2, 3],
      [1, 3, 2],
      [2, 4, 8],
      [3, 4, 1],
      [4, 5, 4],
    ],
    start: 0,
  },
  alsoCheck: [
    { n: 1, edges: [], start: 0 },
    {
      n: 4,
      edges: [
        [0, 1, 5],
        [1, 2, 5],
        [0, 2, 9],
        [2, 3, 1],
      ],
      start: 3,
    },
  ],
  refuse: ({ n, edges, start }) => {
    const refused = refuseGraph(n, edges);
    if (refused) return refused;
    if (edges.some(([, , c]) => !Number.isInteger(c) || Number(c) < 0 || Number(c) > 99)) {
      return 'Give each edge a third number: its cost, from 0 to 99.';
    }
    if (!Number.isInteger(start) || start < 0 || start >= n) {
      return `Start at a node from 0 to ${n - 1}.`;
    }
    const found = new Set([start]);
    for (const node of found) {
      for (const [a, b] of edges) {
        if (a === node) found.add(b);
        if (b === node) found.add(a);
      }
    }
    return found.size < n ? 'Connect all the nodes with the start.' : undefined;
  },
  legend: {
    here: 'Final now',
    found: 'Better way found',
    waiting: 'In the heap',
    lit: 'Final',
  },
  *run({ n, edges, start }) {
    const graph = new Graph(n, edges, { label: 'roads, with the best distance so far' });
    const best: number[] = new Array(n).fill(Infinity);
    const heap: [number, number][] = [[0, start]];
    const tones: Record<number, Tone> = { [start]: 'waiting' };
    /** For each node, the edge over which the best way arrives. */
    const last: Record<number, number> = {};
    best[start] = 0;
    const view = () => [
      graph.draw(
        tones,
        Object.fromEntries(
          Object.entries(last).map(([node, edge]) => [
            edge,
            tones[Number(node)] === 'lit' || tones[Number(node)] === 'here' ? 'lit' : 'waiting',
          ]),
        ),
        Object.fromEntries(best.flatMap((d, i) => (d === Infinity ? [] : [[i, String(d)]]))),
      ),
      {
        kind: 'queue' as const,
        label: 'heap: distance→node, the nearest first',
        items: heap.map(([d, node]) => `${d}→${node}`),
      },
    ];
    yield {
      at: 'start',
      say: `Start at ${start}, with distance 0. All the others are unknown.`,
      view: view(),
    };
    while (heap.length > 0) {
      heap.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const [distance, node] = heap.shift() as [number, number];
      for (const i of Object.keys(tones)) {
        if (tones[Number(i)] === 'found') tones[Number(i)] = 'waiting';
        if (tones[Number(i)] === 'here') tones[Number(i)] = 'lit';
      }
      if (distance > (best[node] as number)) {
        yield {
          at: ['take', 'old'],
          say: `Take ${node} at ${distance}. That's an old entry: we already know a way of ${best[node]}. Skip it.`,
          view: view(),
        };
        continue;
      }
      tones[node] = 'here';
      const better: string[] = [];
      for (const { to, cost, edge } of graph.neighbours(node)) {
        if (distance + cost >= (best[to] as number)) continue;
        better.push(`${to} at ${distance + cost}`);
        best[to] = distance + cost;
        last[to] = edge;
        tones[to] = 'found';
        heap.push([distance + cost, to]);
      }
      heap.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      yield {
        at: better.length ? ['take', 'better'] : 'take',
        say: `${node} is the nearest, at ${distance}. That's final. ${
          better.length ? `From here: ${better.join(' and ')}.` : 'No way from here is better.'
        }`,
        view: view(),
      };
    }
    return best;
  },
});
