import { defineAlgorithm } from '../define';
import { type Edge, Graph, refuseGraph } from '../graph';

export const edgesToLists = defineAlgorithm<{ n: number; edges: [number, number][] }>({
  title: 'From a list of edges to neighbours',
  python: `
def neighbours(n: int, edges: list[list[int]]) -> list[list[int]]:
    graph = [[] for _ in range(n)]  # @empty
    for a, b in edges:
        graph[a].append(b)  # @edge
        graph[b].append(a)  # @edge
    return graph
`,
  typescript: `
function neighbours(n: number, edges: number[][]): number[][] {
  const graph: number[][] = Array.from({ length: n }, () => []); // @empty
  for (const [a, b] of edges) {
    graph[a].push(b); // @edge
    graph[b].push(a); // @edge
  }
  return graph;
}
`,
  call: { python: 'neighbours(n, edges)', typescript: 'neighbours(n, edges)' },
  input: {
    n: 5,
    edges: [
      [0, 1],
      [0, 2],
      [1, 2],
      [2, 3],
    ],
  },
  alsoCheck: [
    { n: 1, edges: [] },
    { n: 3, edges: [[2, 0]] },
  ],
  refuse: ({ n, edges }) => refuseGraph(n, edges),
  legend: { here: 'The edge being added', lit: 'Already in the lists' },
  *run({ n, edges }) {
    const picture = new Graph(n, edges, { label: 'graph' });
    const graph: number[][] = Array.from({ length: n }, () => []);
    const view = (current: number) => [
      picture.draw(
        current < 0
          ? {}
          : { [(edges[current] as Edge)[0]]: 'here', [(edges[current] as Edge)[1]]: 'here' },
        Object.fromEntries(
          edges.slice(0, current + 1).map((_, i) => [i, i === current ? 'here' : 'lit']),
        ),
      ),
      {
        kind: 'map' as const,
        label: 'graph: neighbours of each node',
        entries: graph.map((list, i) => [i, list.join(' ') || '–'] as [number, string]),
      },
    ];
    yield {
      at: 'empty',
      say: `Start with an empty list for each of the ${n} nodes, also for those without edges.`,
      view: view(-1),
    };
    for (const [i, [a, b]] of edges.entries()) {
      graph[a]?.push(b);
      graph[b]?.push(a);
      yield {
        at: 'edge',
        say: `${a} and ${b} are joined. Write ${b} down for ${a}, and ${a} for ${b}.`,
        view: view(i),
      };
    }
    return graph;
  },
});
