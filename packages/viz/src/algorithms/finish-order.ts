import { defineAlgorithm, type Step } from '../define';
import { Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const finishOrder = defineAlgorithm<{ n: number; edges: [number, number][] }>({
  title: 'Written down last, done first',
  python: `
def order(n: int, edges: list[list[int]]) -> list[int]:
    graph = [[] for _ in range(n)]
    for before, after in edges:
        graph[before].append(after)

    seen = set()
    finished = []

    def visit(node: int) -> None:
        seen.add(node)  # @enter
        for other in graph[node]:
            if other not in seen:
                visit(other)
        finished.append(node)  # @finish

    for node in range(n):
        if node not in seen:
            visit(node)
    return finished[::-1]  # @turn
`,
  typescript: `
function order(n: number, edges: number[][]): number[] {
  const graph: number[][] = Array.from({ length: n }, () => []);
  for (const [before, after] of edges) graph[before].push(after);

  const seen = new Set<number>();
  const finished: number[] = [];

  function visit(node: number): void {
    seen.add(node); // @enter
    for (const other of graph[node]) {
      if (!seen.has(other)) visit(other);
    }
    finished.push(node); // @finish
  }

  for (let node = 0; node < n; node++) {
    if (!seen.has(node)) visit(node);
  }
  return finished.reverse(); // @turn
}
`,
  call: { python: 'order(n, edges)', typescript: 'order(n, edges)' },
  input: {
    n: 6,
    edges: [
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
      [4, 5],
    ],
  },
  alsoCheck: [
    { n: 1, edges: [] },
    {
      n: 4,
      edges: [
        [3, 1],
        [1, 0],
        [3, 2],
        [2, 0],
      ],
    },
  ],
  refuse: ({ n, edges }) => {
    const refused = refuseGraph(n, edges);
    if (refused) return refused;
    const left = new Set(Array.from({ length: n }, (_, i) => i));
    for (let round = 0; round < n; round++) {
      for (const node of [...left]) {
        if (!edges.some(([a, b]) => b === node && left.has(a))) left.delete(node);
      }
    }
    return left.size ? 'These edges contain a loop, so there is no order.' : undefined;
  },
  legend: { here: 'Here', waiting: 'Not finished', lit: 'Finished' },
  *run({ n, edges }) {
    const graph = new Graph(n, edges, { arrows: true, label: 'graph' });
    const seen = new Set<number>();
    const finished: number[] = [];
    const path: number[] = [];
    const tones: Record<number, Tone> = {};
    const used: Record<number, Tone> = {};
    const view = (label = 'finished', values = finished) => [
      graph.draw(tones, used),
      { kind: 'stack' as const, label: 'calls that are open', items: [...path] },
      { kind: 'row' as const, label, values: [...values], noIndex: true },
    ];

    function* visit(node: number): Generator<Step, void> {
      const before = path.at(-1);
      if (before !== undefined) tones[before] = 'waiting';
      seen.add(node);
      path.push(node);
      tones[node] = 'here';
      yield {
        at: 'enter',
        say:
          before === undefined
            ? `Nobody has been at ${node}. Start there.`
            : `${node} comes after ${before}, so go there first.`,
        view: view(),
      };
      for (const { to, edge } of graph.neighbours(node)) {
        used[edge] = 'lit';
        if (!seen.has(to)) yield* visit(to);
      }
      path.pop();
      finished.push(node);
      tones[node] = 'lit';
      if (before !== undefined) tones[before] = 'here';
      yield {
        at: 'finish',
        say: `Everything that comes after ${node} is written down. Now write ${node}.`,
        view: view(),
      };
    }

    for (let node = 0; node < n; node++) if (!seen.has(node)) yield* visit(node);
    finished.reverse();
    yield {
      at: 'turn',
      say: 'Turn the list round. Now each one stands before everything that comes after it.',
      view: view('order'),
    };
    return finished;
  },
});
