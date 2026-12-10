import { defineAlgorithm } from '../define';
import { forest } from '../forest';
import { type Edge, Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const kruskal = defineAlgorithm<{ n: number; edges: Edge[] }>({
  title: 'From cheap to expensive, if it joins two groups',
  python: `
def cheapest_network(n: int, edges: list[list[int]]) -> int:
    parent = list(range(n))

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total, groups = 0, n
    for a, b, cost in sorted(edges, key=lambda e: e[2]):  # @sort
        root_a, root_b = find(a), find(b)  # @find
        if root_a != root_b:
            parent[root_b] = root_a  # @join
            total += cost  # @join
            groups -= 1  # @join
    return total if groups == 1 else -1  # @end
`,
  typescript: `
function cheapestNetwork(n: number, edges: number[][]): number {
  const parent = Array.from({ length: n }, (_, i) => i);

  function find(x: number): number {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  }

  let total = 0, groups = n;
  for (const [a, b, cost] of edges.toSorted((x, y) => x[2] - y[2])) { // @sort
    const rootA = find(a), rootB = find(b); // @find
    if (rootA === rootB) continue;
    parent[rootB] = rootA; // @join
    total += cost; // @join
    groups--; // @join
  }
  return groups === 1 ? total : -1; // @end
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
  legend: { here: 'The cheapest edge left', lit: 'Built', out: 'Not needed' },
  *run({ n, edges }) {
    const graph = new Graph(n, edges, { label: 'possible cables, with their costs' });
    const parent = Array.from({ length: n }, (_, i) => i);
    const used: Record<number, Tone> = {};
    let [total, groups] = [0, n];
    const find = (node: number) => {
      let x = node;
      while (parent[x] !== x) {
        parent[x] = parent[parent[x] as number] as number;
        x = parent[x] as number;
      }
      return x;
    };
    const view = (tones: Record<number, Tone> = {}) => [
      graph.draw(tones, used),
      forest(parent, tones),
      {
        kind: 'vars' as const,
        items: [
          ['total', total],
          ['groups', groups],
        ] as [string, number][],
      },
    ];
    const order = edges
      .map((edge, i) => ({ edge, i }))
      .sort((x, y) => (x.edge[2] ?? 0) - (y.edge[2] ?? 0));
    yield {
      at: 'sort',
      say: `Sort the edges by cost: ${order.map(({ edge }) => edge[2]).join(', ') || 'there are none'}. Nothing is connected yet.`,
      view: view(),
    };
    for (const {
      edge: [a, b, cost = 0],
      i,
    } of order) {
      const rootA = find(a);
      const rootB = find(b);
      used[i] = 'here';
      const tones: Record<number, Tone> = { [a]: 'here', [b]: 'here' };
      if (rootA === rootB) {
        yield {
          at: 'find',
          say: `Cost ${cost}, between ${a} and ${b}. They're connected already, so leave it out.`,
          view: view(tones),
        };
        used[i] = 'out';
        continue;
      }
      parent[rootB] = rootA;
      total += cost;
      groups--;
      yield {
        at: ['find', 'join'],
        say: `Cost ${cost}, between ${a} and ${b}. That joins two groups, so build it.`,
        view: view(tones),
      };
      used[i] = 'lit';
    }
    yield {
      at: 'end',
      say:
        groups === 1
          ? `One group is left. Everything is connected, for ${total} in all.`
          : `${groups} groups are left, and no edge joins them. So it's impossible.`,
      view: view(),
    };
    return groups === 1 ? total : -1;
  },
});
