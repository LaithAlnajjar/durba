import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const waterJugs = defineAlgorithm<{ a: number; b: number; target: number }>({
  title: 'Each state is a place, each pour an edge',
  python: `
from collections import deque

def fewest_pours(a: int, b: int, target: int) -> int:
    queue = deque([(0, 0)])  # @start
    steps = {(0, 0): 0}  # @start
    while queue:
        x, y = queue.popleft()  # @take
        if target in (x, y):
            return steps[x, y]  # @found
        to_b = min(x, b - y)
        to_a = min(y, a - x)
        for state in (
            (a, y), (x, b),                        # fill one
            (0, y), (x, 0),                        # empty one
            (x - to_b, y + to_b), (x + to_a, y - to_a),  # pour over
        ):
            if state not in steps:
                steps[state] = steps[x, y] + 1  # @add
                queue.append(state)  # @add
    return -1  # @none
`,
  typescript: `
function fewestPours(a: number, b: number, target: number): number {
  const queue = [[0, 0]]; // @start
  const steps = new Map([['0,0', 0]]); // @start
  for (const [x, y] of queue) { // @take
    const soFar = steps.get(\`\${x},\${y}\`)!;
    if (x === target || y === target) return soFar; // @found
    const toB = Math.min(x, b - y);
    const toA = Math.min(y, a - x);
    for (const [p, q] of [
      [a, y], [x, b], // fill one
      [0, y], [x, 0], // empty one
      [x - toB, y + toB], [x + toA, y - toA], // pour over
    ]) {
      if (steps.has(\`\${p},\${q}\`)) continue;
      steps.set(\`\${p},\${q}\`, soFar + 1); // @add
      queue.push([p, q]); // @add
    }
  }
  return -1; // @none
}
`,
  call: { python: 'fewest_pours(a, b, target)', typescript: 'fewestPours(a, b, target)' },
  input: { a: 3, b: 5, target: 4 },
  alsoCheck: [
    { a: 2, b: 4, target: 3 },
    { a: 1, b: 1, target: 0 },
    { a: 4, b: 3, target: 2 },
  ],
  refuse: ({ a, b, target }) =>
    [a, b].every((n) => Number.isInteger(n) && n >= 1 && n <= 7) &&
    Number.isInteger(target) &&
    target >= 0 &&
    target <= 7
      ? undefined
      : 'Use jugs that hold 1 to 7 litres, and a target from 0 to 7.',
  legend: {
    here: 'Looking from here',
    waiting: 'In the queue',
    lit: 'Done',
    found: 'New, or the answer',
  },
  *run({ a, b, target }) {
    const rows: Value[][] = Array.from({ length: a + 1 }, () => new Array(b + 1).fill(''));
    const tones: Record<string, Tone> = {};
    const queue: [number, number][] = [[0, 0]];
    const set = (x: number, y: number, steps: number) => {
      (rows[x] as Value[])[y] = steps;
    };
    const view = () => [
      {
        kind: 'grid' as const,
        label: `steps to each state (row: jug of ${a}, column: jug of ${b})`,
        rows,
        tones,
      },
      { kind: 'queue' as const, label: 'queue', items: queue.map(([x, y]) => `${x},${y}`) },
    ];
    set(0, 0, 0);
    tones['0,0'] = 'waiting';
    yield {
      at: 'start',
      say: 'Both jugs are empty. That is the first state, at 0 steps.',
      view: view(),
    };
    while (queue.length > 0) {
      const [x, y] = queue.shift() as [number, number];
      const steps = rows[x]?.[y] as number;
      for (const key of Object.keys(tones)) if (tones[key] === 'found') tones[key] = 'waiting';
      if (x === target || y === target) {
        tones[`${x},${y}`] = 'found';
        yield {
          at: ['take', 'found'],
          say: `The jugs hold ${x} and ${y}. There ${target === 1 ? 'is the 1 litre' : `are the ${target} litres`}, after ${steps} step${steps === 1 ? '' : 's'}.`,
          view: view(),
        };
        return steps;
      }
      tones[`${x},${y}`] = 'here';
      const toB = Math.min(x, b - y);
      const toA = Math.min(y, a - x);
      const fresh: string[] = [];
      for (const [p, q] of [
        [a, y],
        [x, b],
        [0, y],
        [x, 0],
        [x - toB, y + toB],
        [x + toA, y - toA],
      ] as [number, number][]) {
        if (rows[p]?.[q] !== '') continue;
        set(p, q, steps + 1);
        tones[`${p},${q}`] = 'found';
        queue.push([p, q]);
        fresh.push(`(${p}, ${q})`);
      }
      yield {
        at: fresh.length ? ['take', 'add'] : 'take',
        say: fresh.length
          ? `The jugs hold ${x} and ${y}. One more step leads to ${fresh.join(', ').replace(/, (\([^)]+\))$/, ' and $1')}.`
          : `The jugs hold ${x} and ${y}. Every next step leads to a state we know.`,
        view: view(),
      };
      tones[`${x},${y}`] = 'lit';
    }
    yield {
      at: 'none',
      say: `Every reachable state has been checked, and ${target} can't be measured.`,
      view: view(),
    };
    return -1;
  },
});
