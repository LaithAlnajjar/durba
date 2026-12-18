import { defineAlgorithm, type Step } from '../define';
import { Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const directedCycle = defineAlgorithm<{ n: number; edges: [number, number][] }>({
  title: 'An arrow back to the open path is a loop',
  python: `
def has_cycle(n: int, edges: list[list[int]]) -> bool:
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)

    NEW, OPEN, DONE = 0, 1, 2
    state = [NEW] * n

    def leads_to_cycle(node: int) -> bool:
        state[node] = OPEN  # @open
        for other in graph[node]:
            if state[other] == OPEN:
                return True  # @loop
            if state[other] == NEW and leads_to_cycle(other):
                return True
        state[node] = DONE  # @done
        return False

    return any(state[node] == NEW and leads_to_cycle(node) for node in range(n))  # @end
`,
  typescript: `
function hasCycle(n: number, edges: number[][]): boolean {
  const graph: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) graph[a].push(b);

  const state: ('new' | 'open' | 'done')[] = new Array(n).fill('new');

  function leadsToCycle(node: number): boolean {
    state[node] = 'open'; // @open
    for (const other of graph[node]) {
      if (state[other] === 'open') return true; // @loop
      if (state[other] === 'new' && leadsToCycle(other)) return true;
    }
    state[node] = 'done'; // @done
    return false;
  }

  return state.some((s, node) => s === 'new' && leadsToCycle(node)); // @end
}
`,
  call: { python: 'has_cycle(n, edges)', typescript: 'hasCycle(n, edges)' },
  input: {
    n: 6,
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [2, 4],
      [4, 5],
      [5, 2],
    ],
  },
  alsoCheck: [
    { n: 1, edges: [] },
    {
      n: 4,
      edges: [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
      ],
    },
    {
      n: 3,
      edges: [
        [1, 2],
        [2, 1],
      ],
    },
    {
      n: 4,
      edges: [
        [3, 0],
        [0, 1],
        [1, 2],
      ],
    },
  ],
  refuse: ({ n, edges }) => refuseGraph(n, edges),
  legend: {
    here: 'Here',
    waiting: 'Open: on the path',
    lit: 'Done: no loop from here',
    found: 'Loop',
  },
  *run({ n, edges }) {
    const graph = new Graph(n, edges, { arrows: true, label: 'graph' });
    const state: ('new' | 'open' | 'done')[] = new Array(n).fill('new');
    const path: number[] = [];
    const tones: Record<number, Tone> = {};
    const used: Record<number, Tone> = {};
    const view = () => [
      graph.draw(tones, used),
      { kind: 'stack' as const, label: 'open path', items: [...path] },
    ];

    function* leadsToCycle(node: number): Generator<Step, boolean> {
      const before = path.at(-1);
      if (before !== undefined) tones[before] = 'waiting';
      state[node] = 'open';
      path.push(node);
      tones[node] = 'here';
      yield {
        at: 'open',
        say: `Enter ${node} and mark it as open. It stays open until everything after it is finished.`,
        view: view(),
      };
      for (const { to, edge } of graph.neighbours(node)) {
        if (state[to] === 'open') {
          const loop = path.slice(path.indexOf(to));
          for (const member of loop) tones[member] = 'found';
          for (const [i, [a, b]] of edges.entries()) {
            const at = loop.indexOf(a);
            if (at >= 0 && loop[(at + 1) % loop.length] === b) used[i] = 'found';
          }
          yield {
            at: 'loop',
            say: `${node} leads to ${to}, which is still open. So ${[...loop, to].join(' → ')} is a loop.`,
            view: view(),
          };
          return true;
        }
        if (state[to] === 'new') {
          used[edge] = 'waiting';
          if (yield* leadsToCycle(to)) return true;
          used[edge] = 'lit';
        }
      }
      state[node] = 'done';
      path.pop();
      tones[node] = 'lit';
      if (before !== undefined) tones[before] = 'here';
      yield {
        at: 'done',
        say: `Nothing after ${node} led to a loop. It's done, and we never have to look at it again.`,
        view: view(),
      };
      return false;
    }

    for (let node = 0; node < n; node++) {
      if (state[node] === 'new' && (yield* leadsToCycle(node))) return true;
    }
    yield {
      at: 'end',
      say: 'Every node is done without returning to an open path, so there is no loop.',
      view: view(),
    };
    return false;
  },
});
