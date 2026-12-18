import { defineAlgorithm } from '../define';
import { Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const finishTimes = defineAlgorithm<{ time: number[]; edges: [number, number][] }>({
  title: 'The latest one you wait for decides',
  python: `
from collections import deque

def earliest_finish(time: list[int], edges: list[list[int]]) -> int:
    n = len(time)
    graph = [[] for _ in range(n)]
    waits_for = [0] * n
    for before, after in edges:
        graph[before].append(after)
        waits_for[after] += 1

    start = [0] * n  # @start
    finish = [0] * n  # @start
    ready = deque(i for i in range(n) if waits_for[i] == 0)
    while ready:
        node = ready.popleft()  # @take
        finish[node] = start[node] + time[node]  # @take
        for other in graph[node]:
            start[other] = max(start[other], finish[node])  # @pass
            waits_for[other] -= 1
            if waits_for[other] == 0:
                ready.append(other)
    return max(finish)  # @end
`,
  typescript: `
function earliestFinish(time: number[], edges: number[][]): number {
  const n = time.length;
  const graph: number[][] = Array.from({ length: n }, () => []);
  const waitsFor: number[] = new Array(n).fill(0);
  for (const [before, after] of edges) {
    graph[before].push(after);
    waitsFor[after]++;
  }

  const start: number[] = new Array(n).fill(0); // @start
  const finish: number[] = new Array(n).fill(0); // @start
  const ready = time.map((_, i) => i).filter((i) => waitsFor[i] === 0);
  for (const node of ready) { // @take
    finish[node] = start[node] + time[node]; // @take
    for (const other of graph[node]) {
      start[other] = Math.max(start[other], finish[node]); // @pass
      if (--waitsFor[other] === 0) ready.push(other);
    }
  }
  return Math.max(...finish); // @end
}
`,
  call: { python: 'earliest_finish(time, edges)', typescript: 'earliestFinish(time, edges)' },
  input: {
    time: [3, 2, 4, 1, 2, 5],
    edges: [
      [0, 2],
      [1, 2],
      [1, 3],
      [2, 4],
      [3, 4],
      [3, 5],
    ],
  },
  alsoCheck: [
    { time: [4], edges: [] },
    {
      time: [1, 5, 1, 1],
      edges: [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
      ],
    },
  ],
  refuse: ({ time, edges }) => {
    if (!time.every((t) => Number.isInteger(t) && t >= 1 && t <= 99)) {
      return 'Each time is a whole number from 1 to 99.';
    }
    const refused = refuseGraph(time.length, edges);
    if (refused) return refused;
    return edges.some(([a, b]) => a >= b)
      ? 'Let every edge lead to a higher number. Then there can be no loop.'
      : undefined;
  },
  legend: { here: 'Finishing now', waiting: 'Ready', lit: 'Finished', found: 'The last to finish' },
  *run({ time, edges }) {
    const n = time.length;
    const graph = new Graph(n, edges, { arrows: true, label: 'tasks' });
    const waitsFor: number[] = new Array(n).fill(0);
    for (const [, after] of edges) waitsFor[after] = (waitsFor[after] as number) + 1;
    const start: number[] = new Array(n).fill(0);
    const finish: number[] = new Array(n).fill(0);
    const tones: Record<number, Tone> = {};
    const used: Record<number, Tone> = {};
    const ready = time.map((_, i) => i).filter((i) => waitsFor[i] === 0);
    for (const i of ready) tones[i] = 'waiting';
    const view = () => [
      graph.draw(tones, used),
      {
        kind: 'grid' as const,
        label: 'each task',
        rows: [time, start, finish].map((row, r) =>
          row.map((v, i) => (r === 2 && tones[i] !== 'lit' && v === 0 ? '' : v)),
        ),
        rowNames: ['time', 'start', 'finish'],
        tones: Object.fromEntries(
          Object.entries(tones)
            .filter(([, tone]) => tone !== 'waiting')
            .map(([i, tone]) => [`2,${i}`, tone]),
        ),
      },
    ];
    yield {
      at: 'start',
      say: 'Nobody has to wait yet, so every task could start at 0. The arrows will push some back.',
      view: view(),
    };
    while (ready.length > 0) {
      const node = ready.shift() as number;
      const end = (start[node] as number) + (time[node] as number);
      finish[node] = end;
      tones[node] = 'here';
      const later: number[] = [];
      const same: number[] = [];
      for (const { to, edge } of graph.neighbours(node)) {
        used[edge] = 'lit';
        if (end > (start[to] as number)) {
          start[to] = end;
          later.push(to);
        } else same.push(to);
        waitsFor[to] = (waitsFor[to] as number) - 1;
        if (waitsFor[to] === 0) {
          ready.push(to);
          tones[to] = 'waiting';
        }
      }
      const list = (items: number[]) => items.join(', ').replace(/, (\d+)$/, ' and $1');
      yield {
        at: later.length + same.length ? ['take', 'pass'] : 'take',
        say: [
          `Task ${node} starts at ${start[node]} and finishes at ${end}.`,
          later.length ? `So ${list(later)} can't start before ${end}.` : '',
          same.length
            ? `${list(same)} ${same.length > 1 ? 'have' : 'has'} to wait at least that long anyway.`
            : '',
        ]
          .filter(Boolean)
          .join(' '),
        view: view(),
      };
      tones[node] = 'lit';
    }
    const last = Math.max(...finish);
    for (const [i, f] of finish.entries()) if (f === last) tones[i] = 'found';
    yield {
      at: 'end',
      say: `The last task finishes at ${last}. That's how long everything takes.`,
      view: view(),
    };
    return last;
  },
});
