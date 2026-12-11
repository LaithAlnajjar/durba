import { bitRows, bitsOf, widthFor } from '../bits';
import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const addWithCarry = defineAlgorithm<{ a: number; b: number }>({
  title: 'A sum without carries, plus the carries',
  python: `
def add(a: int, b: int) -> int:
    while b:  # @check
        without = a ^ b  # @round
        carry = (a & b) << 1  # @round
        a, b = without, carry
    return a  # @end
`,
  typescript: `
function add(a: number, b: number): number {
  while (b !== 0) { // @check
    const without = a ^ b; // @round
    const carry = (a & b) << 1; // @round
    [a, b] = [without, carry];
  }
  return a; // @end
}
`,
  call: { python: 'add(a, b)', typescript: 'add(a, b)' },
  input: { a: 11, b: 6 },
  alsoCheck: [
    { a: 0, b: 0 },
    { a: 63, b: 1 },
    { a: 5, b: 10 },
  ],
  refuse: ({ a, b }) =>
    [a, b].some((n) => !Number.isInteger(n) || n < 0 || n > 63)
      ? 'Use whole numbers from 0 to 63.'
      : undefined,
  legend: { here: 'Both are 1', waiting: 'The carry, one place further left', lit: '1' },
  *run({ a: first, b: second }) {
    let [a, b] = [first, second];
    const width = widthFor(a + b, 1);
    yield {
      at: 'check',
      say: `Add ${a} and ${b}, without a plus sign.`,
      view: [
        bitRows(
          'in binary',
          [
            ['a', a],
            ['b', b],
          ],
          width,
        ),
      ],
    };
    while (b) {
      const without = a ^ b;
      const carry = (a & b) << 1;
      const tones: Record<string, Tone> = {};
      for (const [c, digit] of bitsOf(a & b, width).entries())
        if (digit === '1') {
          tones[`0,${c}`] = 'here';
          tones[`1,${c}`] = 'here';
          tones[`3,${c - 1}`] = 'waiting';
        }
      yield {
        at: 'round',
        say: carry
          ? `Without carries: ${without}. Where both have a 1, a carry goes one place to the left: ${carry}. Now add those two.`
          : `No place has a 1 in both, so there's no carry. ${without} is the sum.`,
        view: [
          bitRows(
            'in binary',
            [
              ['a', a],
              ['b', b],
              ['a ^ b', without],
              ['carry', carry],
            ],
            width,
            tones,
          ),
        ],
      };
      [a, b] = [without, carry];
    }
    yield {
      at: 'end',
      say: `Nothing is left to carry. ${first} and ${second} make ${a}.`,
      view: [bitRows('in binary', [['a', a]], width)],
    };
    return a;
  },
});
