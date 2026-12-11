import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const rangeUpdates = defineAlgorithm<{ length: number; updates: number[][] }>({
  title: 'Write down only where something changes',
  python: `
def apply_updates(length: int, updates: list[list[int]]) -> list[int]:
    change = [0] * (length + 1)
    for start, end, amount in updates:
        change[start] += amount  # @mark
        change[end + 1] -= amount  # @mark
    result = []
    current = 0
    for i in range(length):
        current += change[i]  # @sweep
        result.append(current)  # @sweep
    return result  # @end
`,
  typescript: `
function applyUpdates(length: number, updates: number[][]): number[] {
  const change = Array<number>(length + 1).fill(0);
  for (const [start, end, amount] of updates) {
    change[start] += amount; // @mark
    change[end + 1] -= amount; // @mark
  }
  const result: number[] = [];
  let current = 0;
  for (let i = 0; i < length; i++) {
    current += change[i]; // @sweep
    result.push(current); // @sweep
  }
  return result; // @end
}
`,
  call: { python: 'apply_updates(length, updates)', typescript: 'applyUpdates(length, updates)' },
  input: {
    length: 6,
    updates: [
      [1, 3, 4],
      [2, 5, 2],
      [0, 1, 3],
    ],
  },
  alsoCheck: [
    { length: 3, updates: [] },
    { length: 1, updates: [[0, 0, 5]] },
  ],
  refuse: ({ length, updates }) =>
    length < 1 || length > 10 || updates.length > 6
      ? 'Use a length from 1 to 10, and up to six updates.'
      : updates.some(([a = -1, b = -1, n]) => a < 0 || b < a || b >= length || n === undefined)
        ? 'Each update is [start, end, amount], with both positions inside the list.'
        : undefined,
  legend: { here: 'Changed in this step', lit: 'Done' },
  *run({ length, updates }) {
    const change = Array<number>(length + 1).fill(0);
    const result: number[] = [];
    let current = 0;
    const view = (tones: Record<number, Tone>, at?: number) => [
      { kind: 'row' as const, label: 'change', values: [...change], tones },
      {
        kind: 'row' as const,
        label: 'result',
        values: [...result, ...Array(length - result.length).fill(null)],
        tones: Object.fromEntries(
          result.map((_, i) => [i, i === at ? ('here' as const) : ('lit' as const)]),
        ),
      },
    ];
    for (const [start = 0, end = 0, amount = 0] of updates) {
      change[start] = (change[start] as number) + amount;
      change[end + 1] = (change[end + 1] as number) - amount;
      yield {
        at: 'mark',
        say: `Add ${amount} from ${start} to ${end}: it starts at ${start} and has stopped at ${end + 1}.`,
        view: view({ [start]: 'here', [end + 1]: 'here' }),
        row: { Step: `${start} to ${end}, +${amount}`, change: change.join(' '), result: '' },
      };
    }
    for (let i = 0; i < length; i++) {
      const step = change[i] as number;
      current += step;
      result.push(current);
      const how = step === 0 ? 'Nothing changes' : step > 0 ? `${step} more` : `${-step} less`;
      yield {
        at: 'sweep',
        say: `Position ${i}: ${how}, so the value is ${current}.`,
        view: view({ [i]: 'here' }, i),
        row: { Step: `position ${i}`, change: step, result: result.join(' ') },
      };
    }
    yield { at: 'end', say: 'One walk turned the changes into the final values.', view: view({}) };
    return result;
  },
});
