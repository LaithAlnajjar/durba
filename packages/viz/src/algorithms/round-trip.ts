import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const roundTrip = defineAlgorithm<{ gas: number[]; cost: number[] }>({
  title: 'A failed stretch rules out every start inside it',
  python: `
def where_to_start(gas: list[int], cost: list[int]) -> int:
    if sum(gas) < sum(cost):
        return -1  # @never
    start = tank = 0  # @start
    for i in range(len(gas)):
        tank += gas[i] - cost[i]  # @drive
        if tank < 0:
            start = i + 1  # @fail
            tank = 0  # @fail
    return start  # @end
`,
  typescript: `
function whereToStart(gas: number[], cost: number[]): number {
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  if (sum(gas) < sum(cost)) return -1; // @never
  let start = 0, tank = 0; // @start
  for (let i = 0; i < gas.length; i++) {
    tank += gas[i] - cost[i]; // @drive
    if (tank < 0) {
      start = i + 1; // @fail
      tank = 0; // @fail
    }
  }
  return start; // @end
}
`,
  call: { python: 'where_to_start(gas, cost)', typescript: 'whereToStart(gas, cost)' },
  input: { gas: [3, 2, 1, 5, 4, 2], cost: [2, 2, 4, 3, 2, 3] },
  alsoCheck: [
    { gas: [1], cost: [1] },
    { gas: [2, 3, 4], cost: [3, 4, 3] },
    { gas: [1, 2, 3, 4, 5], cost: [3, 4, 5, 1, 2] },
  ],
  refuse: ({ gas, cost }) =>
    gas.length < 1 || gas.length > 10 || gas.length !== cost.length
      ? 'Use two lists of the same length, with 1 to 10 numbers.'
      : undefined,
  legend: { here: 'Here', waiting: 'This stretch', out: 'Can’t be the start', found: 'The start' },
  *run({ gas, cost }) {
    const gain = gas.map((g, i) => g - (cost[i] as number));
    const total = gain.reduce((a, b) => a + b, 0);
    let [start, tank] = [0, 0];
    const view = (i = -1, tones: Record<number, Tone> = {}) => {
      for (let j = 0; j < start; j++) tones[j] ??= 'out';
      for (let j = start; j < i; j++) tones[j] ??= 'waiting';
      if (i >= 0) tones[i] ??= 'here';
      return [
        { kind: 'row' as const, label: 'fuel won or lost at each station', values: gain, tones },
        {
          kind: 'vars' as const,
          items: [
            ['tank', tank],
            ['start', start],
          ] as [string, number][],
        },
      ];
    };
    if (total < 0) {
      yield {
        at: 'never',
        say: `All together there is ${-total} too little fuel. No start can work.`,
        view: view(),
      };
      return -1;
    }
    yield {
      at: 'start',
      say: `There is enough fuel in all, so some start works. Try station 0.`,
      view: view(),
    };
    for (const [i, g] of gain.entries()) {
      tank += g;
      if (tank >= 0) {
        yield {
          at: 'drive',
          say: `Station ${i} ${g < 0 ? `costs ${-g}` : `gives ${g}`}. The tank holds ${tank}.`,
          view: view(i),
        };
        continue;
      }
      const shown = view(i);
      const before = start;
      yield {
        at: ['drive', 'fail'],
        say:
          before === i
            ? `After station ${i}, the tank would be at ${tank}. So the start isn't ${i}. Try ${i + 1}.`
            : `After station ${i}, the tank would be at ${tank}. So the start isn't anywhere from ${before} to ${i}. Try ${i + 1}.`,
        view: shown,
      };
      start = i + 1;
      tank = 0;
    }
    yield {
      at: 'end',
      say: `From ${start}, we got to the end of the list. Since there is enough fuel in all, the rest works too.`,
      view: view(-1, { [start]: 'found' }),
    };
    return start;
  },
});
