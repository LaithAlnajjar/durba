import { defineAlgorithm, type Step } from '../define';
import { type Edge, Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const weakLinks = defineAlgorithm<{ n: number; edges: Edge[] }>({
  title: 'Is there another way back up?',
  python: `
def bridges(n: int, edges: list[list[int]]) -> list[list[int]]:
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)

    time = [-1] * n
    low = [0] * n
    clock = 0
    found = []

    def visit(node: int, parent: int) -> None:
        nonlocal clock
        time[node] = low[node] = clock  # @enter
        clock += 1
        for other in graph[node]:
            if other == parent:
                continue
            if time[other] >= 0:
                low[node] = min(low[node], time[other])  # @shortcut
            else:
                visit(other, node)
                low[node] = min(low[node], low[other])  # @return
                if low[other] > time[node]:
                    found.append([node, other])  # @bridge

    for node in range(n):
        if time[node] < 0:
            visit(node, -1)
    return found  # @end
`,
  typescript: `
function bridges(n: number, edges: number[][]): number[][] {
  const graph: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    graph[a].push(b);
    graph[b].push(a);
  }

  const time = new Array<number>(n).fill(-1);
  const low = new Array<number>(n).fill(0);
  let clock = 0;
  const found: number[][] = [];

  function visit(node: number, parent: number): void {
    time[node] = low[node] = clock++; // @enter
    for (const other of graph[node]) {
      if (other === parent) continue;
      if (time[other] >= 0) {
        low[node] = Math.min(low[node], time[other]); // @shortcut
      } else {
        visit(other, node);
        low[node] = Math.min(low[node], low[other]); // @return
        if (low[other] > time[node]) found.push([node, other]); // @bridge
      }
    }
  }

  for (let node = 0; node < n; node++) {
    if (time[node] < 0) visit(node, -1);
  }
  return found; // @end
}
`,
  call: { python: 'bridges(n, edges)', typescript: 'bridges(n, edges)' },
  input: {
    n: 6,
    edges: [
      [0, 1],
      [1, 2],
      [2, 0],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 3],
    ],
  },
  alsoCheck: [
    { n: 2, edges: [[0, 1]] },
    {
      n: 3,
      edges: [
        [0, 1],
        [1, 2],
        [2, 0],
      ],
    },
    {
      n: 5,
      edges: [
        [0, 1],
        [2, 3],
      ],
    },
  ],
  refuse: ({ n, edges }) =>
    refuseGraph(n, edges) ??
    (edges.some(([a, b]) => edges.some(([c, d]) => c === b && d === a))
      ? 'Write each edge only once.'
      : undefined),
  legend: { here: 'Here', waiting: 'Not finished', lit: 'Finished', found: 'Bridge' },
  *run({ n, edges }) {
    const graph = new Graph(n, edges, { label: 'under each node: time / low' });
    const time: number[] = new Array(n).fill(-1);
    const low: number[] = new Array(n).fill(0);
    let clock = 0;
    const found: number[][] = [];
    const tones: Record<number, Tone> = {};
    const edgeTones: Record<number, Tone> = {};
    const view = () => {
      const notes: Record<number, string> = {};
      for (const [node, t] of time.entries()) if (t >= 0) notes[node] = `${t} / ${low[node]}`;
      return [graph.draw(tones, edgeTones, notes)];
    };
    function* visit(node: number, parent: number): Generator<Step> {
      time[node] = low[node] = clock++;
      if (parent >= 0) tones[parent] = 'waiting';
      tones[node] = 'here';
      yield {
        at: 'enter',
        say: `Get to ${node} at time ${time[node]}. So far, it can't get back further than itself.`,
        view: view(),
      };
      for (const { to, edge } of graph.neighbours(node)) {
        if (to === parent) continue;
        if ((time[to] as number) >= 0) {
          if ((time[to] as number) > (time[node] as number)) continue;
          const before = low[node] as number;
          low[node] = Math.min(before, time[to] as number);
          edgeTones[edge] = 'waiting';
          yield {
            at: 'shortcut',
            say:
              low[node] < before
                ? `${to} has been visited, at time ${time[to]}. So from ${node}, there's another way back up to it: low becomes ${low[node]}.`
                : `${to} has been visited, at time ${time[to]}. ${node} can already reach time ${low[node]}, so low stays ${low[node]}.`,
            view: view(),
          };
          continue;
        }
        edgeTones[edge] = 'lit';
        yield* visit(to, node);
        tones[to] = 'lit';
        tones[node] = 'here';
        low[node] = Math.min(low[node] as number, low[to] as number);
        const bridge = (low[to] as number) > (time[node] as number);
        if (bridge) {
          found.push([node, to]);
          edgeTones[edge] = 'found';
        }
        yield {
          at: bridge ? ['return', 'bridge'] : 'return',
          say: bridge
            ? `Back at ${node}. From ${to}, the furthest way back is to time ${low[to]}, and that's after ${time[node]}. Without this edge, ${to} is cut off. It's a bridge.`
            : `Back at ${node}. From ${to}, you can get back to time ${low[to]} in another way. So this edge isn't a bridge.`,
          view: view(),
        };
      }
    }
    for (let node = 0; node < n; node++) {
      if ((time[node] as number) >= 0) continue;
      yield* visit(node, -1);
      tones[node] = 'lit';
    }
    yield {
      at: 'end',
      say: found.length
        ? `${found.length} bridge${found.length === 1 ? '' : 's'}: ${found.map((f) => f.join(' – ')).join(', ')}.`
        : 'There is no bridge. Every edge lies on a circle.',
      view: view(),
    };
    return found;
  },
});
