import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const bestWindowSum = defineAlgorithm<{ nums: number[]; k: number }>({
  title: 'One in, one out',
  python: `
def best_window_sum(nums: list[int], k: int) -> int:
    total = sum(nums[:k])  # @start
    best = total  # @start
    for right in range(k, len(nums)):
        total += nums[right] - nums[right - k]  # @slide
        best = max(best, total)  # @slide
    return best  # @end
`,
  typescript: `
function bestWindowSum(nums: number[], k: number): number {
  let total = 0; // @start
  for (let i = 0; i < k; i++) total += nums[i]; // @start
  let best = total; // @start
  for (let right = k; right < nums.length; right++) {
    total += nums[right] - nums[right - k]; // @slide
    best = Math.max(best, total); // @slide
  }
  return best; // @end
}
`,
  call: { python: 'best_window_sum(nums, k)', typescript: 'bestWindowSum(nums, k)' },
  input: { nums: [4, 2, 1, 7, 8, 1, 2], k: 3 },
  alsoCheck: [
    { nums: [5], k: 1 },
    { nums: [-3, -1, -2], k: 2 },
    { nums: [1, 2, 3], k: 3 },
  ],
  refuse: ({ nums, k }) =>
    nums.length > 12 || k < 1 || k > nums.length
      ? 'Use up to twelve numbers, and a k between 1 and their count.'
      : undefined,
  legend: { here: 'Just came in', out: 'Just left', found: 'The best window' },
  *run({ nums, k }) {
    let total = nums.slice(0, k).reduce((a, b) => a + b, 0);
    let best = total;
    let bestFrom = 0;
    const view = (from: number, tones: Record<number, Tone> = {}) => [
      {
        kind: 'row' as const,
        label: 'nums',
        values: nums,
        tones,
        range: { from, to: from + k - 1 },
      },
      {
        kind: 'vars' as const,
        items: [
          ['total', total],
          ['best', best],
        ] as [string, number][],
      },
    ];
    yield {
      at: 'start',
      say: `Add up the first ${k} numbers once. That gives ${total}.`,
      view: view(0),
      row: { Window: nums.slice(0, k).join(', '), In: '', Out: '', Total: total, Best: best },
    };
    for (let right = k; right < nums.length; right++) {
      const [into, out] = [nums[right] as number, nums[right - k] as number];
      total += into - out;
      const from = right - k + 1;
      if (total > best) {
        best = total;
        bestFrom = from;
      }
      yield {
        at: 'slide',
        say: `${into} comes in and ${out} leaves. The total is now ${total}.`,
        view: view(from, { [right]: 'here', [right - k]: 'out' }),
        row: {
          Window: nums.slice(from, right + 1).join(', '),
          In: into,
          Out: out,
          Total: total,
          Best: best,
        },
      };
    }
    yield {
      at: 'end',
      say: `The best window adds up to ${best}.`,
      view: view(
        bestFrom,
        Object.fromEntries(Array.from({ length: k }, (_, i) => [bestFrom + i, 'found' as const])),
      ),
    };
    return best;
  },
});
