import { defineAlgorithm } from '../define';
import { heapPop, heapPush } from '../heap';
import type { Span, Tone } from '../views';

type Ready = { name: string; left: number };
const before = (a: Ready, b: Ready) => a.left > b.left || (a.left === b.left && a.name < b.name);

export const runTasks = defineAlgorithm<{ tasks: string; pause: number }>({
  title: 'Run the one with the most left, then let it rest',
  python: `
import heapq
from collections import Counter, deque

def total_time(tasks: str, pause: int) -> int:
    ready = [-count for count in Counter(tasks).values()]  # @start
    heapq.heapify(ready)  # @start
    resting = deque()  # (ready again at, count)
    time = 0
    while ready or resting:
        if resting and resting[0][0] == time:
            heapq.heappush(ready, resting.popleft()[1])  # @run, idle
        if ready:
            left = heapq.heappop(ready) + 1  # one of them is done  # @run
            if left < 0:
                resting.append((time + pause + 1, left))  # @run
        time += 1  # @run, idle
    return time
`,
  typescript: `
function totalTime(tasks: string, pause: number): number {
  const counts = new Map<string, number>();
  for (const task of tasks) counts.set(task, (counts.get(task) ?? 0) + 1);
  const ready = new Heap<number>((a, b) => a > b); // @start
  for (const count of counts.values()) ready.push(count); // @start
  const resting: { at: number; left: number }[] = [];
  let time = 0;
  while (ready.size > 0 || resting.length > 0) {
    if (resting[0]?.at === time) ready.push(resting.shift()!.left); // @run, idle
    if (ready.size > 0) {
      const left = ready.pop()! - 1; // @run
      if (left > 0) resting.push({ at: time + pause + 1, left }); // @run
    }
    time++; // @run, idle
  }
  return time;
}
`,
  call: { python: 'total_time(tasks, pause)', typescript: 'totalTime(tasks, pause)' },
  input: { tasks: 'AAABBC', pause: 2 },
  alsoCheck: [
    { tasks: 'A', pause: 3 },
    { tasks: 'AABBCC', pause: 1 },
    { tasks: 'AAAB', pause: 0 },
    { tasks: 'AAA', pause: 2 },
  ],
  refuse: ({ tasks, pause }) =>
    /^[A-F]{1,10}$/.test(tasks) && Number.isInteger(pause) && pause >= 0 && pause <= 4
      ? undefined
      : 'Use one to ten letters from A to F, and a pause from 0 to 4.',
  legend: { here: 'Running now', lit: 'Done', waiting: 'Resting' },
  *run({ tasks, pause }) {
    const ready: Ready[] = [];
    const resting: (Ready & { at: number })[] = [];
    const names = [...new Set(tasks)].sort();
    for (const name of names) {
      heapPush(ready, { name, left: [...tasks].filter((t) => t === name).length }, before);
    }
    const done: string[] = [];
    const end = simulate(tasks, pause);
    const text = (item: Ready) => `${item.name}×${item.left}`;
    const view = () => {
      const time = done.length - 1;
      const spans: Span[] = done.flatMap((name, t) =>
        name === '-'
          ? []
          : [
              {
                from: t,
                to: t + 1,
                line: names.indexOf(name),
                label: name,
                tone: (t === time ? 'here' : 'lit') as Tone,
              },
            ],
      );
      return [
        { kind: 'timeline' as const, label: 'time', scale: { from: 0, to: end }, spans },
        {
          kind: 'vars' as const,
          items: [
            [
              'ready',
              ready
                .toSorted((a, b) => (before(a, b) ? -1 : 1))
                .map(text)
                .join(', ') || 'nobody',
            ],
          ] as [string, string][],
        },
        {
          kind: 'queue' as const,
          label: 'resting',
          items: resting.map((r) => `${text(r)} until ${r.at}`),
          tones: Object.fromEntries(resting.map((_, i) => [i, 'waiting'])) as Record<number, Tone>,
        },
      ];
    };
    yield {
      at: 'start',
      say: `Count the tasks: ${ready
        .toSorted((a, b) => (before(a, b) ? -1 : 1))
        .map((r) => `${r.left} times ${r.name}`)
        .join(', ')}.`,
      view: view(),
    };
    while (ready.length > 0 || resting.length > 0) {
      const time = done.length;
      const back = resting[0]?.at === time ? resting.shift() : undefined;
      if (back) heapPush(ready, { name: back.name, left: back.left }, before);
      const now = heapPop(ready, before);
      const returns = back ? `${back.name} may run again. ` : '';
      if (!now) {
        done.push('-');
        yield {
          at: 'idle',
          say: `Time ${time}: everyone left is resting. Nothing can run, so wait.`,
          view: view(),
          row: { Time: time, Runs: 'nothing' },
        };
        continue;
      }
      done.push(now.name);
      const left = now.left - 1;
      if (left > 0) resting.push({ name: now.name, left, at: time + pause + 1 });
      yield {
        at: 'run',
        say: `Time ${time}: ${returns}Of those ready, ${now.name} has the most left. Run it. ${left > 0 ? `${left} more to go, not before time ${time + pause + 1}.` : 'That was its last one.'}`,
        view: view(),
        row: { Time: time, Runs: now.name },
      };
    }
    return done.length;
  },
});

/** How long it will take, so the time line keeps its length from the start. */
function simulate(tasks: string, pause: number): number {
  const counts = [...new Set(tasks)].map((t) => [...tasks].filter((x) => x === t).length);
  const most = Math.max(...counts);
  return Math.max(
    tasks.length,
    (most - 1) * (pause + 1) + counts.filter((count) => count === most).length,
  );
}
