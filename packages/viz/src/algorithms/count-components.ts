import { defineAlgorithm, type Step } from '../define';
import { Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const countComponents = defineAlgorithm<{ n: number; edges: [number, number][] }>({
  title: 'One walk per group',
  python: `
def count_groups(n: int, edges: list[list[int]]) -> int:
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)

    seen = set()

    def visit(node: int) -> None:
        seen.add(node)  # @visit
        for other in graph[node]:
            if other not in seen:
                visit(other)  # @visit

    groups = 0
    for node in range(n):
        if node not in seen:  # @skip
            groups += 1  # @new
            visit(node)  # @new
    return groups
`,
  typescript: `
function countGroups(n: number, edges: number[][]): number {
  const graph: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    graph[a].push(b);
    graph[b].push(a);
  }

  const seen = new Set<number>();

  function visit(node: number): void {
    seen.add(node); // @visit
    for (const other of graph[node]) {
      if (!seen.has(other)) visit(other); // @visit
    }
  }

  let groups = 0;
  for (let node = 0; node < n; node++) {
    if (!seen.has(node)) { // @skip
      groups++; // @new
      visit(node); // @new
    }
  }
  return groups;
}
`,
  call: { python: 'count_groups(n, edges)', typescript: 'countGroups(n, edges)' },
  input: {
    n: 7,
    edges: [
      [0, 2],
      [2, 4],
      [4, 0],
      [1, 5],
      [4, 6],
    ],
  },
  alsoCheck: [
    { n: 1, edges: [] },
    { n: 4, edges: [] },
    {
      n: 4,
      edges: [
        [3, 2],
        [2, 1],
        [1, 0],
      ],
    },
  ],
  refuse: ({ n, edges }) => refuseGraph(n, edges),
  legend: { here: 'Here', waiting: 'On the way here', lit: 'Seen' },
  *run({ n, edges }) {
    const graph = new Graph(n, edges, { label: 'graph' });
    const seen = new Set<number>();
    const tones: Record<number, Tone> = {};
    const used: Record<number, Tone> = {};
    let groups = 0;
    const view = () => [
      graph.draw(tones, used),
      {
        kind: 'vars' as const,
        items: [
          ['seen', [...seen].join(' ') || 'none'],
          ['groups', groups],
        ] as [string, string | number][],
      },
    ];

    function* visit(node: number, first: boolean): Generator<Step> {
      seen.add(node);
      tones[node] = 'here';
      yield {
        at: first ? ['new', 'visit'] : 'visit',
        say: first
          ? `Nobody has been at ${node}, so a new group starts here: number ${groups}.`
          : `Walk on to ${node}. It belongs to the same group.`,
        view: view(),
      };
      for (const { to, edge } of graph.neighbours(node)) {
        if (seen.has(to)) continue;
        tones[node] = 'waiting';
        used[edge] = 'lit';
        yield* visit(to, false);
      }
      tones[node] = 'lit';
    }

    for (let node = 0; node < n; node++) {
      if (seen.has(node)) {
        yield { at: 'skip', say: `${node} has been seen already. Go on.`, view: view() };
        continue;
      }
      groups++;
      yield* visit(node, true);
    }
    return groups;
  },
});
