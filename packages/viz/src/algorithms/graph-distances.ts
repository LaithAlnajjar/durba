import { defineAlgorithm } from '../define';
import { Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const graphDistances = defineAlgorithm<{
  n: number;
  edges: [number, number][];
  start: number;
}>({
  title: 'A wave that moves one edge at a time',
  python: `
from collections import deque

def distances(n: int, edges: list[list[int]], start: int) -> list[int]:
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)

    distance = [-1] * n  # -1: not seen yet
    distance[start] = 0  # @start
    queue = deque([start])  # @start
    while queue:
        node = queue.popleft()  # @take
        for other in graph[node]:
            if distance[other] == -1:
                distance[other] = distance[node] + 1  # @see
                queue.append(other)  # @see
    return distance
`,
  typescript: `
function distances(n: number, edges: number[][], start: number): number[] {
  const graph: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    graph[a].push(b);
    graph[b].push(a);
  }

  const distance = new Array(n).fill(-1); // -1: not seen yet
  distance[start] = 0; // @start
  const queue = [start]; // @start
  for (const node of queue) { // @take
    for (const other of graph[node]) {
      if (distance[other] === -1) {
        distance[other] = distance[node] + 1; // @see
        queue.push(other); // @see
      }
    }
  }
  return distance;
}
`,
  call: { python: 'distances(n, edges, start)', typescript: 'distances(n, edges, start)' },
  input: {
    n: 7,
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [2, 4],
      [3, 5],
      [4, 5],
      [5, 6],
    ],
    start: 0,
  },
  alsoCheck: [
    { n: 1, edges: [], start: 0 },
    {
      n: 4,
      edges: [
        [0, 1],
        [2, 3],
      ],
      start: 3,
    },
    {
      n: 4,
      edges: [
        [0, 1],
        [1, 2],
        [2, 0],
        [2, 3],
      ],
      start: 1,
    },
  ],
  refuse: ({ n, edges, start }) =>
    refuseGraph(n, edges) ??
    (Number.isInteger(start) && start >= 0 && start < n
      ? undefined
      : `Start at a node from 0 to ${n - 1}.`),
  legend: {
    here: 'Looking at its neighbours',
    found: 'Seen just now',
    waiting: 'In the queue',
    lit: 'Done',
  },
  *run({ n, edges, start }) {
    const graph = new Graph(n, edges, { label: 'graph, with distances' });
    const distance: number[] = new Array(n).fill(-1);
    const queue: number[] = [];
    const tones: Record<number, Tone> = {};
    const used: Record<number, Tone> = {};
    const view = () => [
      graph.draw(
        tones,
        used,
        Object.fromEntries(distance.flatMap((d, i) => (d < 0 ? [] : [[i, String(d)]]))),
      ),
      { kind: 'queue' as const, label: 'queue', items: [...queue] },
    ];

    distance[start] = 0;
    queue.push(start);
    tones[start] = 'waiting';
    yield { at: 'start', say: `Start at ${start}, with distance 0.`, view: view() };
    while (queue.length > 0) {
      const node = queue.shift() as number;
      const seen = graph.neighbours(node).filter(({ to }) => distance[to] === -1);
      for (const i of Object.keys(tones))
        if (tones[Number(i)] === 'found') tones[Number(i)] = 'waiting';
      tones[node] = 'here';
      for (const { to, edge } of seen) {
        distance[to] = (distance[node] as number) + 1;
        queue.push(to);
        tones[to] = 'found';
        used[edge] = 'lit';
      }
      yield {
        at: seen.length ? ['take', 'see'] : 'take',
        say: seen.length
          ? `Take ${node} from the front. New: ${seen
              .map((s) => s.to)
              .join(', ')
              .replace(/, (\d+)$/, ' and $1')}, at distance ${(distance[node] as number) + 1}.`
          : `Take ${node} from the front. All its neighbours have been seen.`,
        view: view(),
      };
      tones[node] = 'lit';
    }
    return distance;
  },
});
