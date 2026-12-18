import { defineAlgorithm, type Step } from '../define';
import { type Edge, Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const roundTripGroups = defineAlgorithm<{ n: number; edges: Edge[] }>({
  title: 'Forwards for the order, backwards for the groups',
  python: `
def groups(n: int, edges: list[list[int]]) -> list[list[int]]:
    ahead = [[] for _ in range(n)]
    back = [[] for _ in range(n)]
    for a, b in edges:
        ahead[a].append(b)
        back[b].append(a)

    def visit(node: int, graph: list[list[int]], seen: set[int], finished: list[int]) -> None:
        seen.add(node)
        for other in graph[node]:
            if other not in seen:
                visit(other, graph, seen, finished)
        finished.append(node)

    seen, order = set(), []
    for node in range(n):
        if node not in seen:
            visit(node, ahead, seen, order)  # @first

    seen, result = set(), []
    for node in reversed(order):  # @turn
        if node not in seen:
            group = []
            visit(node, back, seen, group)  # @second
            result.append(sorted(group))
    return result  # @end
`,
  typescript: `
function groups(n: number, edges: number[][]): number[][] {
  const ahead: number[][] = Array.from({ length: n }, () => []);
  const back: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    ahead[a].push(b);
    back[b].push(a);
  }

  function visit(node: number, graph: number[][], seen: Set<number>, finished: number[]): void {
    seen.add(node);
    for (const other of graph[node]) {
      if (!seen.has(other)) visit(other, graph, seen, finished);
    }
    finished.push(node);
  }

  const order: number[] = [];
  const first = new Set<number>();
  for (let node = 0; node < n; node++) {
    if (!first.has(node)) visit(node, ahead, first, order); // @first
  }

  const result: number[][] = [];
  const second = new Set<number>();
  for (const node of order.reverse()) { // @turn
    if (second.has(node)) continue;
    const group: number[] = [];
    visit(node, back, second, group); // @second
    result.push(group.sort((a, b) => a - b));
  }
  return result; // @end
}
`,
  call: { python: 'groups(n, edges)', typescript: 'groups(n, edges)' },
  input: {
    n: 6,
    edges: [
      [1, 0],
      [0, 2],
      [2, 1],
      [2, 4],
      [4, 3],
      [3, 4],
      [3, 5],
    ],
  },
  alsoCheck: [
    { n: 2, edges: [] },
    {
      n: 3,
      edges: [
        [2, 1],
        [1, 0],
      ],
    },
    {
      n: 4,
      edges: [
        [0, 1],
        [1, 0],
        [2, 3],
        [3, 2],
        [1, 2],
      ],
    },
  ],
  refuse: ({ n, edges }) => refuseGraph(n, edges),
  legend: { here: 'Here', waiting: 'In this group', lit: 'Done' },
  *run({ n, edges }) {
    const ahead = new Graph(n, edges, { arrows: true, label: 'graph' });
    const back = new Graph(
      n,
      edges.map(([a, b]): Edge => [b, a]),
      { arrows: true, label: 'the same graph, with all the arrows turned round' },
    );
    const tones: Record<number, Tone> = {};
    const order: number[] = [];
    const row = (label: string, values: (number | string)[]) => ({
      kind: 'row' as const,
      label,
      values,
      noIndex: true,
    });
    const seen = new Set<number>();
    function* first(node: number): Generator<Step> {
      seen.add(node);
      for (const { to } of ahead.neighbours(node)) if (!seen.has(to)) yield* first(to);
      order.push(node);
      tones[node] = 'here';
      yield {
        at: 'first',
        say: `From ${node}, there's nothing new left to visit. Write it down.`,
        view: [ahead.draw(tones), row('finished', [...order])],
      };
      tones[node] = 'lit';
    }
    for (let node = 0; node < n; node++) if (!seen.has(node)) yield* first(node);

    const last = order.toReversed();
    const done: Record<number, Tone> = {};
    // The layout stays, so that only the arrows change.
    const turned = () => {
      const view = ahead.draw(done);
      const edgesBack = back.draw().edges;
      return { ...view, label: 'all the arrows turned round', edges: edgesBack };
    };
    yield {
      at: 'turn',
      say: 'Now turn all the arrows round, and go through the list from the end.',
      view: [turned(), row('from the end', last)],
    };
    const result: number[][] = [];
    const placed = new Set<number>();
    const names = () => result.map((g) => g.join(' '));
    for (const start of last) {
      if (placed.has(start)) continue;
      const group: number[] = [];
      const visit = (node: number) => {
        placed.add(node);
        group.push(node);
        for (const { to } of back.neighbours(node)) if (!placed.has(to)) visit(to);
      };
      visit(start);
      for (const node of group) done[node] = 'waiting';
      done[start] = 'here';
      const sorted = group.toSorted((a, b) => a - b);
      result.push(sorted);
      yield {
        at: 'second',
        say:
          group.length > 1
            ? `Start at ${start}. You can reach ${sorted
                .filter((g) => g !== start)
                .join(', ')
                .replace(/, (\d+)$/, ' and $1')}, so they belong together.`
            : `Start at ${start}. Nothing new can be reached, so it stands alone.`,
        view: [turned(), row('from the end', last), row('groups', names())],
      };
      for (const node of group) done[node] = 'lit';
    }
    yield {
      at: 'end',
      say: `${result.length} group${result.length === 1 ? '' : 's'}. Inside each, you can get from everyone to everyone.`,
      view: [ahead.draw(done), row('groups', names())],
    };
    return result;
  },
});
