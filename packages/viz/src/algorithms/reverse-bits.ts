import { bitRows } from '../bits';
import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const reverseBits = defineAlgorithm<{ n: number; width: number }>({
  title: 'Take the lowest bit off n and shift it onto result',
  python: `
def reverse_bits(n: int, width: int) -> int:
    result = 0  # @start
    for _ in range(width):
        result = (result << 1) | (n & 1)  # @step
        n >>= 1  # @step
    return result  # @end
`,
  typescript: `
function reverseBits(n: number, width: number): number {
  let result = 0; // @start
  for (let i = 0; i < width; i++) {
    result = (result << 1) | (n & 1); // @step
    n >>>= 1; // @step
  }
  return result >>> 0; // @end
}
`,
  call: { python: 'reverse_bits(n, width)', typescript: 'reverseBits(n, width)' },
  input: { n: 13, width: 6 },
  alsoCheck: [
    { n: 0, width: 4 },
    { n: 2, width: 4 },
    { n: 13, width: 4 },
    { n: 1, width: 8 },
  ],
  refuse: ({ n, width }) => {
    if (!Number.isInteger(width) || width < 1 || width > 12) {
      return 'Use a bit width from 1 to 12.';
    }
    const maxVal = 2 ** width - 1;
    if (!Number.isInteger(n) || n < 0 || n > maxVal) {
      return `Use a whole number from 0 to ${maxVal} for ${width} bits.`;
    }
    return undefined;
  },
  legend: {
    here: 'Lowest bit read from n',
    found: 'Bit shifted into result',
    lit: '1',
  },
  *run({ n: input, width }) {
    let n = input;
    let result = 0;

    const view = (round: Value, bit: Value, tones: Record<string, Tone> = {}) => [
      {
        kind: 'vars' as const,
        items: [
          ['round', round],
          ['n & 1', bit],
          ['n', n],
          ['result', result],
        ] as [string, Value][],
      },
      bitRows(
        `in binary (${width} bits)`,
        [
          ['n', n],
          ['result', result],
        ],
        width,
        tones,
      ),
    ];

    yield {
      at: 'start',
      say: `Reverse all ${width} bits of ${input} (${input.toString(2).padStart(width, '0')}). Start with result = 0.`,
      view: view(`0 / ${width}`, '-'),
    };

    for (let i = 1; i <= width; i++) {
      const bit = n & 1;
      const prevN = n;
      result = ((result << 1) | bit) >>> 0;
      n >>>= 1;
      const tones: Record<string, Tone> = {
        [`0,${width - 1}`]: 'here',
        [`1,${width - 1}`]: 'found',
      };
      yield {
        at: 'step',
        say:
          prevN === 0
            ? `Round ${i}: n is already 0, yet we still shift a leading 0 into result (${result}) so those zeros land at the right end.`
            : `Round ${i}: lowest bit of ${prevN} is ${bit}. Shift result left and append ${bit} → ${result}; shift n right → ${n}.`,
        view: [
          {
            kind: 'vars' as const,
            items: [
              ['round', `${i} / ${width}`],
              ['n & 1', bit],
              ['n (next)', n],
              ['result', result],
            ] as [string, Value][],
          },
          bitRows(
            `in binary (${width} bits)`,
            [
              ['n (before)', prevN],
              ['result', result],
            ],
            width,
            tones,
          ),
        ],
        row: {
          Round: `${i}/${width}`,
          'n (before)': prevN.toString(2).padStart(width, '0'),
          'n & 1': bit,
          result: `${result} (${result.toString(2).padStart(width, '0')})`,
        },
      };
    }

    const endTones: Record<string, Tone> = {};
    const bits = result.toString(2).padStart(width, '0');
    for (let c = 0; c < width; c++) {
      if (bits[c] === '1') endTones[`1,${c}`] = 'found';
    }
    yield {
      at: 'end',
      say: `After all ${width} rounds, ${input.toString(2).padStart(width, '0')} reversed is ${bits} (${result}).`,
      view: view(`done`, '-', endTones),
    };
    return result;
  },
});
