import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const cheapestClimb = defineAlgorithm<{ cost: number[] }>({
  title: 'Fill the table from the small answers up',
  python: `
def cheapest_climb(cost: list[int]) -> int:
    n = len(cost)
    best = [0] * (n + 1)  # @start
    for step in range(2, n + 1):
        one = best[step - 1] + cost[step - 1]  # @fill
        two = best[step - 2] + cost[step - 2]  # @fill
        best[step] = min(one, two)  # @fill
    return best[n]  # @end
`,
  typescript: `
function cheapestClimb(cost: number[]): number {
  const n = cost.length;
  const best: number[] = new Array(n + 1).fill(0); // @start
  for (let step = 2; step <= n; step++) {
    const one = best[step - 1] + cost[step - 1]; // @fill
    const two = best[step - 2] + cost[step - 2]; // @fill
    best[step] = Math.min(one, two); // @fill
  }
  return best[n]; // @end
}
`,
  call: { python: 'cheapest_climb(cost)', typescript: 'cheapestClimb(cost)' },
  input: { cost: [4, 1, 6, 2, 3, 5] },
  alsoCheck: [{ cost: [1, 2] }, { cost: [3] }, { cost: [0, 0, 0] }],
  refuse: ({ cost }) =>
    cost.length < 1 || cost.length > 9 || cost.some((c) => c < 0)
      ? 'Use 1 to 9 steps, with prices from 0 up.'
      : undefined,
  legend: { here: 'Worked out now', waiting: 'Looked up', lit: 'Known', found: 'The answer' },
  *run({ cost }) {
    const n = cost.length;
    const best: Value[] = new Array(n + 1).fill('');
    best[0] = 0;
    best[1] = 0;
    const view = (here: Record<number, Tone> = {}, price: Record<number, Tone> = {}) => [
      { kind: 'row' as const, label: 'cost of each step', values: cost, tones: price },
      {
        kind: 'row' as const,
        label: 'best: cheapest way to stand on each step',
        values: [...best],
        tones: {
          ...Object.fromEntries(best.flatMap((b, i) => (b === '' ? [] : [[i, 'lit' as const]]))),
          ...here,
        },
      },
    ];
    yield {
      at: 'start',
      say: 'You may start on step 0 or on step 1. Both cost nothing yet.',
      view: view(),
    };
    for (let step = 2; step <= n; step++) {
      const one = (best[step - 1] as number) + (cost[step - 1] as number);
      const two = (best[step - 2] as number) + (cost[step - 2] as number);
      best[step] = Math.min(one, two);
      yield {
        at: 'fill',
        say: `${step === n ? 'The top' : `Step ${step}`}: from ${step - 1} for ${best[step - 1]} + ${cost[step - 1]} = ${one}, or from ${step - 2} for ${best[step - 2]} + ${cost[step - 2]} = ${two}. The cheaper one is ${best[step]}.`,
        view: view(
          { [step]: 'here', [step - 1]: 'waiting', [step - 2]: 'waiting' },
          { [step - 1]: 'waiting', [step - 2]: 'waiting' },
        ),
      };
    }
    yield { at: 'end', say: `The top costs ${best[n]}.`, view: view({ [n]: 'found' }) };
    return best[n];
  },
});
