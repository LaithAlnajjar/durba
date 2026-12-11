import { bitRows, bitsOf, widthFor } from '../bits';
import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const pairsCancel = defineAlgorithm<{ nums: number[] }>({
  title: 'Pairs cancel out',
  python: `
def single(nums: list[int]) -> int:
    left = 0  # @start
    for n in nums:
        left ^= n  # @flip
    return left  # @end
`,
  typescript: `
function single(nums: number[]): number {
  let left = 0; // @start
  for (const n of nums) {
    left ^= n; // @flip
  }
  return left; // @end
}
`,
  call: { python: 'single(nums)', typescript: 'single(nums)' },
  input: { nums: [5, 3, 6, 3, 5] },
  alsoCheck: [{ nums: [7] }, { nums: [0, 4, 0] }],
  refuse: ({ nums }) =>
    nums.length < 1 || nums.length > 9 || nums.some((n) => !Number.isInteger(n) || n < 0 || n > 31)
      ? 'Use 1 to 9 whole numbers from 0 to 31.'
      : undefined,
  legend: { here: 'Switched', lit: 'On', found: 'What is left' },
  *run({ nums }) {
    const width = widthFor(...nums, 1);
    let left = 0;
    const seen: Record<number, Tone> = {};
    const row = (at?: number) => ({
      kind: 'row' as const,
      label: 'nums',
      values: nums,
      tones: at === undefined ? { ...seen } : { ...seen, [at]: 'here' as const },
    });
    yield {
      at: 'start',
      say: 'Every switch is off.',
      view: [row(), bitRows('switches', [['left', 0]], width)],
    };
    for (const [i, n] of nums.entries()) {
      const before = left;
      left ^= n;
      const tones: Record<string, Tone> = {};
      for (const [c, digit] of bitsOf(n, width).entries())
        if (digit === '1') tones[`2,${c}`] = 'here';
      const again = nums.indexOf(n) < i;
      yield {
        at: 'flip',
        say: again
          ? `${n} comes again and switches the same places back. Left: ${left}.`
          : `${n} switches the places where it has a 1. Left: ${left}.`,
        view: [
          row(i),
          bitRows(
            'switches',
            [
              ['before', before],
              [String(n), n],
              ['left', left],
            ],
            width,
            tones,
          ),
        ],
      };
      seen[i] = 'lit';
    }
    const tones: Record<string, Tone> = {};
    for (const [c, digit] of bitsOf(left, width).entries())
      if (digit === '1') tones[`0,${c}`] = 'found';
    yield {
      at: 'end',
      say: `Everything that came twice is gone. ${left} is left.`,
      view: [row(), bitRows('switches', [['left', left]], width, tones)],
    };
    return left;
  },
});
