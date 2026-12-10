import { defineAlgorithm } from '../define';
import { forest, wayUp } from '../forest';
import { Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const extraEdge = defineAlgorithm<{ n: number; edges: [number, number][] }>({
  title: 'An edge inside one group closes a loop',
  python: `
def first_extra(n: int, edges: list[list[int]]) -> list[int]:
    parent = list(range(n))
    size = [1] * n

    def find(x: int) -> int:
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in edges:
        big, small = find(a), find(b)  # @find
        if big == small:
            return [a, b]  # @extra
        if size[big] < size[small]:
            big, small = small, big
        parent[small] = big  # @join
        size[big] += size[small]  # @join
    return []  # @end
`,
  typescript: `
function firstExtra(n: number, edges: number[][]): number[] {
  const parent = Array.from({ length: n }, (_, i) => i);
  const size: number[] = new Array(n).fill(1);

  function find(x: number): number {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  }

  for (const [a, b] of edges) {
    let big = find(a), small = find(b); // @find
    if (big === small) return [a, b]; // @extra
    if (size[big] < size[small]) [big, small] = [small, big];
    parent[small] = big; // @join
    size[big] += size[small]; // @join
  }
  return []; // @end
}
`,
  call: { python: 'first_extra(n, edges)', typescript: 'firstExtra(n, edges)' },
  input: {
    n: 6,
    edges: [
      [0, 1],
      [2, 3],
      [1, 2],
      [4, 3],
      [3, 0],
      [4, 5],
    ],
  },
  alsoCheck: [
    { n: 2, edges: [[0, 1]] },
    {
      n: 4,
      edges: [
        [0, 1],
        [1, 2],
        [2, 0],
      ],
    },
  ],
  refuse: ({ n, edges }) => refuseGraph(n, edges),
  legend: { here: 'This edge', found: 'Root of both', lit: 'Useful edge' },
  *run({ n, edges }) {
    const graph = new Graph(n, edges, { label: 'edges, one at a time' });
    const parent = Array.from({ length: n }, (_, i) => i);
    const size: number[] = new Array(n).fill(1);
    const used: Record<number, Tone> = {};
    const find = (node: number) => {
      let x = node;
      while (parent[x] !== x) {
        parent[x] = parent[parent[x] as number] as number;
        x = parent[x] as number;
      }
      return x;
    };
    const view = (nodes: Record<number, Tone> = {}, tree: Record<number, Tone> = {}) => [
      graph.draw(nodes, used),
      forest(
        parent,
        tree,
        Object.fromEntries(size.flatMap((s, i) => (parent[i] === i ? [[i, `size ${s}`]] : []))),
      ),
    ];
    for (const [i, [a, b]] of edges.entries()) {
      const rootA = find(a);
      const rootB = find(b);
      used[i] = 'here';
      const pair: Record<number, Tone> = { [a]: 'here', [b]: 'here' };
      if (rootA === rootB) {
        yield {
          at: ['find', 'extra'],
          say: `${a} and ${b} both have the root ${rootA}. There's already a way between them, so this edge closes a loop.`,
          view: view(pair, { ...pair, ...onTheWay(parent, [a, b]), [rootA]: 'found' }),
        };
        return [a, b];
      }
      let [big, small] = [rootA, rootB];
      if ((size[big] as number) < (size[small] as number)) [big, small] = [small, big];
      const sizes = [size[big] as number, size[small] as number];
      parent[small] = big;
      size[big] = (sizes[0] as number) + (sizes[1] as number);
      yield {
        at: ['find', 'join'],
        say:
          sizes[0] === sizes[1]
            ? `${a} and ${b} are in different groups. Both have size ${sizes[0]}, so either can go on top. Here ${small} goes under ${big}.`
            : `${a} and ${b} are in different groups. The smaller one, with root ${small}, goes under ${big}.`,
        view: view(pair, { [big]: 'found', [small]: 'here' }),
      };
      used[i] = 'lit';
    }
    yield {
      at: 'end',
      say: 'Every edge joined two groups. There is no loop.',
      view: view(),
    };
    return [];
  },
});

function onTheWay(parent: number[], nodes: number[]): Record<number, Tone> {
  return Object.fromEntries(
    nodes.flatMap((node) =>
      wayUp(parent, node).map((x) => [x, nodes.includes(x) ? 'here' : 'waiting'] as const),
    ),
  );
}
