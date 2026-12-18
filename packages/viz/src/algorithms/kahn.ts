import { defineAlgorithm } from '../define';
import { Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const kahn = defineAlgorithm<{ n: number; edges: [number, number][] }>({
  title: 'Take what waits for nothing',
  python: `
from collections import deque

def order(n: int, edges: list[list[int]]) -> list[int]:
    graph = [[] for _ in range(n)]
    waits_for = [0] * n
    for before, after in edges:
        graph[before].append(after)
        waits_for[after] += 1  # @count

    ready = deque(i for i in range(n) if waits_for[i] == 0)  # @ready
    done = []
    while ready:
        node = ready.popleft()  # @take
        done.append(node)  # @take
        for other in graph[node]:
            waits_for[other] -= 1  # @less
            if waits_for[other] == 0:
                ready.append(other)  # @free
    return done if len(done) == n else []  # @end
`,
  typescript: `
function order(n: number, edges: number[][]): number[] {
  const graph: number[][] = Array.from({ length: n }, () => []);
  const waitsFor: number[] = new Array(n).fill(0);
  for (const [before, after] of edges) {
    graph[before].push(after);
    waitsFor[after]++; // @count
  }

  const ready: number[] = [];
  waitsFor.forEach((count, i) => { if (count === 0) ready.push(i); }); // @ready
  const done: number[] = [];
  for (const node of ready) { // @take
    done.push(node); // @take
    for (const other of graph[node]) {
      waitsFor[other]--; // @less
      if (waitsFor[other] === 0) ready.push(other); // @free
    }
  }
  return done.length === n ? done : []; // @end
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
    { n: 3, edges: [] },
    {
      n: 4,
      edges: [
        [0, 1],
        [1, 2],
        [2, 1],
        [2, 3],
      ],
    },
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
  refuse: ({ n, edges }) => refuseGraph(n, edges),
  legend: { here: 'Taken now', found: 'Just became free', waiting: 'Ready', lit: 'Done' },
  *run({ n, edges }) {
    const graph = new Graph(n, edges, { arrows: true, label: 'what each one waits for' });
    const waitsFor: number[] = new Array(n).fill(0);
    for (const [, after] of edges) waitsFor[after] = (waitsFor[after] as number) + 1;
    const tones: Record<number, Tone> = {};
    const used: Record<number, Tone> = {};
    const ready: number[] = [];
    const done: number[] = [];
    const view = () => [
      graph.draw(
        tones,
        used,
        Object.fromEntries(
          waitsFor.flatMap((w, i) =>
            tones[i] === 'lit' || tones[i] === 'here' ? [] : [[i, w ? `waits ${w}` : 'free']],
          ),
        ),
      ),
      { kind: 'queue' as const, label: 'ready', items: [...ready] },
      { kind: 'row' as const, label: 'done', values: [...done], noIndex: true },
    ];

    yield {
      at: 'count',
      say: 'For each one, count the arrows that point at it. That is how many it waits for.',
      view: view(),
    };
    for (const [i, count] of waitsFor.entries()) {
      if (count > 0) continue;
      ready.push(i);
      tones[i] = 'waiting';
    }
    const list = (items: number[]) => items.join(', ').replace(/, (\d+)$/, ' and $1');
    yield {
      at: 'ready',
      say: ready.length
        ? `${list(ready)} ${ready.length > 1 ? 'wait' : 'waits'} for nothing. Into the queue.`
        : 'Everything waits for something. Nothing can begin.',
      view: view(),
    };
    while (ready.length > 0) {
      const node = ready.shift() as number;
      for (const i of Object.keys(tones))
        if (tones[Number(i)] === 'found') tones[Number(i)] = 'waiting';
      tones[node] = 'here';
      done.push(node);
      const after = graph.neighbours(node);
      const free: number[] = [];
      for (const { to, edge } of after) {
        used[edge] = 'lit';
        waitsFor[to] = (waitsFor[to] as number) - 1;
        if (waitsFor[to] === 0) {
          ready.push(to);
          free.push(to);
          tones[to] = 'found';
        }
      }
      const still = after.filter(({ to }) => !free.includes(to)).map(({ to }) => to);
      yield {
        at: ['take', ...(after.length ? ['less'] : []), ...(free.length ? ['free'] : [])],
        say: [
          `Take ${node}.`,
          free.length
            ? `${list(free)} waited only for this, so now ${free.length > 1 ? "they're" : "it's"} free.`
            : '',
          still.length
            ? `${list(still)} still ${still.length > 1 ? 'have' : 'has'} to wait.`
            : '',
          after.length ? '' : 'Nothing waits for it.',
        ]
          .filter(Boolean)
          .join(' '),
        view: view(),
      };
      tones[node] = 'lit';
    }
    const left = n - done.length;
    yield {
      at: 'end',
      say: left
        ? `Nothing is free, but ${left} ${left === 1 ? 'is' : 'are'} left. ${left === 1 ? 'It waits' : 'They wait'} in a loop, so there's no order.`
        : 'All of them are done, so this is a valid order.',
      view: view(),
    };
    return left ? [] : done;
  },
});
