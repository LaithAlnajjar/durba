import { defineAlgorithm } from '../define';
import { Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const everyEdgeOnce = defineAlgorithm<{
  n: number;
  edges: [number, number][];
  start: number;
}>({
  title: 'Write it down when you get stuck',
  python: `
def walk(n: int, edges: list[list[int]], start: int) -> list[int]:
    graph = [[] for _ in range(n)]
    for a, b in reversed(edges):
        graph[a].append(b)

    stack = [start]  # @start
    route = []
    while stack:
        if graph[stack[-1]]:
            stack.append(graph[stack[-1]].pop())  # @go
        else:
            route.append(stack.pop())  # @stuck
    return route[::-1]  # @turn
`,
  typescript: `
function walk(n: number, edges: number[][], start: number): number[] {
  const graph: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges.toReversed()) graph[a].push(b);

  const stack = [start]; // @start
  const route: number[] = [];
  while (stack.length > 0) {
    const next = graph[stack.at(-1)!].pop();
    if (next !== undefined) stack.push(next); // @go
    else route.push(stack.pop()!); // @stuck
  }
  return route.reverse(); // @turn
}
`,
  call: { python: 'walk(n, edges, start)', typescript: 'walk(n, edges, start)' },
  input: {
    n: 5,
    edges: [
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 3],
      [1, 4],
      [4, 1],
    ],
    start: 0,
  },
  alsoCheck: [
    { n: 1, edges: [], start: 0 },
    {
      n: 3,
      edges: [
        [0, 1],
        [0, 2],
        [2, 0],
      ],
      start: 0,
    },
  ],
  refuse: ({ n, edges, start }) => {
    const refused = refuseGraph(n, edges, 7);
    if (refused) return refused;
    if (!Number.isInteger(start) || start < 0 || start >= n) {
      return `Start at a node from 0 to ${n - 1}.`;
    }
    const extra = new Array(n).fill(0);
    for (const [a, b] of edges) {
      extra[a]++;
      extra[b]--;
    }
    const reached = new Set([start]);
    for (const node of reached) for (const [a, b] of edges) if (a === node) reached.add(b);
    const fits =
      edges.every(([a]) => reached.has(a)) &&
      extra.every((e, i) => e === 0 || (i === start ? e === 1 : e === -1)) &&
      extra.filter((e) => e === -1).length <= 1;
    return fits ? undefined : `From ${start}, no walk uses every arrow exactly once.`;
  },
  legend: { here: 'Here', waiting: 'On the stack', lit: 'Written down' },
  *run({ n, edges, start }) {
    const graph = new Graph(n, edges, { arrows: true, label: 'use every arrow once' });
    const left = new Set(edges.keys());
    const used: Record<number, Tone> = {};
    const stack = [start];
    const route: number[] = [];
    const view = (label = 'written down', values = route) => {
      const tones: Record<number, Tone> = {};
      for (const i of route) tones[i] = 'lit';
      for (const i of stack) tones[i] = 'waiting';
      const top = stack.at(-1);
      if (top !== undefined) tones[top] = 'here';
      return [
        graph.draw(tones, used),
        { kind: 'stack' as const, label: 'stack', items: [...stack] },
        { kind: 'row' as const, label, values: [...values], noIndex: true },
      ];
    };
    yield { at: 'start', say: `Start at ${start}.`, view: view() };
    while (stack.length > 0) {
      const node = stack.at(-1) as number;
      const next = graph.neighbours(node).find(({ edge }) => left.has(edge));
      if (next) {
        left.delete(next.edge);
        used[next.edge] = 'lit';
        stack.push(next.to);
        yield {
          at: 'go',
          say: `From ${node}, take an unused arrow to ${next.to}.`,
          view: view(),
        };
      } else {
        stack.pop();
        route.push(node);
        yield {
          at: 'stuck',
          say: `No unused arrow leaves ${node}. Write it down, and go back one.`,
          view: view(),
        };
      }
    }
    route.reverse();
    yield {
      at: 'turn',
      say: `Turn the list round. That's the walk: ${route.join(' → ')}.`,
      view: view('the walk'),
    };
    return route;
  },
});
