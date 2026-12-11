import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const rangeSum = defineAlgorithm<{ nums: number[]; start: number; end: number }>({
  title: 'Two running totals answer any range',
  python: `
def range_sum(nums: list[int], start: int, end: int) -> int:
    prefix = [0]  # @start
    for n in nums:
        prefix.append(prefix[-1] + n)  # @build
    return prefix[end + 1] - prefix[start]  # @answer
`,
  typescript: `
function rangeSum(nums: number[], start: number, end: number): number {
  const prefix = [0]; // @start
  for (const n of nums) {
    prefix.push(prefix[prefix.length - 1] + n); // @build
  }
  return prefix[end + 1] - prefix[start]; // @answer
}
`,
  call: { python: 'range_sum(nums, start, end)', typescript: 'rangeSum(nums, start, end)' },
  input: { nums: [3, 1, 4, 2, 6], start: 1, end: 3 },
  alsoCheck: [
    { nums: [5], start: 0, end: 0 },
    { nums: [-2, 4, -1], start: 0, end: 2 },
  ],
  refuse: ({ nums, start, end }) =>
    nums.length > 10 || start < 0 || end < start || end >= nums.length
      ? 'Use up to ten numbers, and a start and end inside the list.'
      : undefined,
  legend: { here: 'Being added', found: 'Used for the answer' },
  *run({ nums, start, end }) {
    const prefix = [0];
    const view = (
      numTones: Record<number, Tone> = {},
      prefixTones: Record<number, Tone> = {},
      query = false,
    ) => [
      {
        kind: 'row' as const,
        label: 'nums',
        values: nums,
        tones: numTones,
        ...(query && { range: { from: start, to: end } }),
      },
      {
        kind: 'row' as const,
        label: 'prefix: sum of everything before this position',
        values: [...prefix, ...Array(nums.length + 1 - prefix.length).fill(null)],
        tones: prefixTones,
      },
    ];
    yield {
      at: 'start',
      say: 'Before the first number, the total is 0.',
      view: view({}, { 0: 'here' }),
    };
    for (const [i, n] of nums.entries()) {
      const before = prefix[i] as number;
      prefix.push(before + n);
      yield {
        at: 'build',
        say: `${before} + ${n} = ${before + n}. That is the sum of the first ${i + 1}.`,
        view: view({ [i]: 'here' }, { [i + 1]: 'here' }),
        row: { Position: i, Number: n, 'Total before': before, 'Total after': before + n },
      };
    }
    const [upTo, before] = [prefix[end + 1] as number, prefix[start] as number];
    yield {
      at: 'answer',
      say: `Positions ${start} to ${end}: everything up to ${end} is ${upTo}. Take away the ${before} before ${start}. That leaves ${upTo - before}.`,
      view: view({}, { [start]: 'found', [end + 1]: 'found' }, true),
    };
    return upTo - before;
  },
});
