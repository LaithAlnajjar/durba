import { defineAlgorithm } from '../define';
import { type Edge, Graph, refuseGraph } from '../graph';
import type { Tone, Value } from '../views';

export const limitedFlights = defineAlgorithm<{
  n: number;
  flights: Edge[];
  start: number;
  most: number;
}>({
  title: 'One more flight per round',
  python: `
def cheapest(n: int, flights: list[list[int]], start: int, most: int) -> list[int]:
    best = [float("inf")] * n
    best[start] = 0  # @start
    for _ in range(most):
        before = best[:]  # @round
        for a, b, price in flights:
            if before[a] + price < best[b]:
                best[b] = before[a] + price  # @better
    return [-1 if b == float("inf") else b for b in best]  # @end
`,
  typescript: `
function cheapest(n: number, flights: number[][], start: number, most: number): number[] {
  const best: number[] = new Array(n).fill(Infinity);
  best[start] = 0; // @start
  for (let round = 0; round < most; round++) {
    const before = [...best]; // @round
    for (const [a, b, price] of flights) {
      if (before[a] + price < best[b]) best[b] = before[a] + price; // @better
    }
  }
  return best.map((b) => (b === Infinity ? -1 : b)); // @end
}
`,
  call: {
    python: 'cheapest(n, flights, start, most)',
    typescript: 'cheapest(n, flights, start, most)',
  },
  input: {
    n: 5,
    flights: [
      [0, 1, 1],
      [0, 2, 5],
      [1, 2, 1],
      [2, 3, 1],
      [1, 4, 9],
      [3, 4, 2],
    ],
    start: 0,
    most: 3,
  },
  alsoCheck: [
    { n: 2, flights: [], start: 0, most: 1 },
    {
      n: 3,
      flights: [
        [0, 1, 4],
        [1, 2, -3],
        [0, 2, 2],
      ],
      start: 0,
      most: 2,
    },
  ],
  refuse: ({ n, flights, start, most }) => {
    const refused = refuseGraph(n, flights, 7);
    if (refused) return refused;
    if (flights.some(([, , c]) => !Number.isInteger(c) || Math.abs(Number(c)) > 99)) {
      return 'Give each flight a third number: its price, up to 99.';
    }
    if (!Number.isInteger(start) || start < 0 || start >= n) {
      return `Start at a city from 0 to ${n - 1}.`;
    }
    return Number.isInteger(most) && most >= 1 && most <= 6 ? undefined : 'Use 1 to 6 rounds.';
  },
  legend: { found: 'Cheaper in this round', lit: 'Reached' },
  *run({ n, flights, start, most }) {
    const graph = new Graph(n, flights, { arrows: true, label: 'flights, with their prices' });
    let best: number[] = new Array(n).fill(Infinity);
    best[start] = 0;
    const rows: Value[][] = [];
    const show = (d: number) => (d === Infinity ? '∞' : d);
    const view = (changed: number[] = [], used: number[] = []) => {
      const nodes: Record<number, Tone> = {};
      for (const [i, b] of best.entries()) if (b !== Infinity) nodes[i] = 'lit';
      for (const i of changed) nodes[i] = 'found';
      const last = rows.length - 1;
      return [
        graph.draw(nodes, Object.fromEntries(used.map((i) => [i, 'found' as const]))),
        {
          kind: 'grid' as const,
          label: 'cheapest price to each city',
          rows: [...rows],
          rowNames: rows.map((_, i) => `${i} flight${i === 1 ? '' : 's'}`),
          tones: Object.fromEntries(Object.entries(nodes).map(([i, t]) => [`${last},${i}`, t])),
        },
      ];
    };
    rows.push(best.map(show));
    yield {
      at: 'start',
      say: `Without any flight, you can only be at ${start}.`,
      view: view(),
    };
    for (let round = 1; round <= most; round++) {
      const before = [...best];
      const used: Record<number, number> = {};
      best = [...before];
      for (const [i, [a, b, price = 0]] of flights.entries()) {
        const cost = (before[a] as number) + price;
        if (cost < (best[b] as number)) {
          best[b] = cost;
          used[b] = i;
        }
      }
      rows.push(best.map(show));
      const changed = Object.keys(used).map(Number);
      yield {
        at: changed.length ? ['round', 'better'] : 'round',
        say: changed.length
          ? `At most ${round} flight${round > 1 ? 's' : ''}: ${changed.map((b) => `city ${b} for ${best[b]}`).join(', ')}.`
          : `At most ${round} flight${round > 1 ? 's' : ''}: nothing gets cheaper.`,
        view: view(changed, Object.values(used)),
      };
    }
    yield {
      at: 'end',
      say: `These are the cheapest prices with at most ${most} flight${most > 1 ? 's' : ''}.`,
      view: view(),
    };
    return best.map((b) => (b === Infinity ? -1 : b));
  },
});
