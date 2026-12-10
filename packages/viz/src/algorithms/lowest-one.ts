import { bitRows, bitsOf, widthFor } from '../bits';
import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const lowestOne = defineAlgorithm<{ n: number }>({
  title: 'Take away the lowest 1',
  python: `
def count_ones(n: int) -> int:
    count = 0
    while n:  # @check
        n &= n - 1  # @drop
        count += 1  # @drop
    return count  # @end
`,
  typescript: `
function countOnes(n: number): number {
  let count = 0;
  while (n !== 0) { // @check
    n &= n - 1; // @drop
    count++; // @drop
  }
  return count; // @end
}
`,
  call: { python: 'count_ones(n)', typescript: 'countOnes(n)' },
  input: { n: 44 },
  alsoCheck: [{ n: 0 }, { n: 1 }, { n: 64 }, { n: 127 }],
  refuse: ({ n }) =>
    Number.isInteger(n) && n >= 0 && n <= 127 ? undefined : 'Use a whole number from 0 to 127.',
  legend: { here: 'The lowest 1', waiting: 'Changed by taking 1 away', lit: '1' },
  *run({ n: input }) {
    let n = input;
    const width = widthFor(n, 1);
    let count = 0;
    const vars = () => ({ kind: 'vars' as const, items: [['count', count]] as [string, number][] });
    yield {
      at: 'check',
      say: `How many ones does ${n} have?`,
      view: [vars(), bitRows('in binary', [['n', n]], width)],
    };
    while (n) {
      const lowest = bitsOf(n, width).lastIndexOf('1');
      const after = n & (n - 1);
      const tones: Record<string, Tone> = { [`0,${lowest}`]: 'here' };
      for (let c = lowest; c < width; c++) tones[`1,${c}`] = 'waiting';
      count++;
      yield {
        at: 'drop',
        say: `${n - 1} is the same up to the lowest 1. From there on, everything is turned round. Both together leave ${after}.`,
        view: [
          vars(),
          bitRows(
            'in binary',
            [
              ['n', n],
              ['n − 1', n - 1],
              ['both', after],
            ],
            width,
            tones,
          ),
        ],
      };
      n = after;
    }
    yield {
      at: 'end',
      say: `Nothing is left after ${count} round${count === 1 ? '' : 's'}. So ${input} has ${count === 1 ? 'one 1' : `${count} ones`}.`,
      view: [vars(), bitRows('in binary', [['n', 0]], width)],
    };
    return count;
  },
});
