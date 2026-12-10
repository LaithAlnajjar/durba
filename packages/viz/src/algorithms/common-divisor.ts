import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const commonDivisor = defineAlgorithm<{ a: number; b: number }>({
  title: 'Keep the remainder',
  python: `
def gcd(a: int, b: int) -> int:
    while b:  # @check
        a, b = b, a % b  # @step
    return a  # @end
`,
  typescript: `
function gcd(a: number, b: number): number {
  while (b !== 0) { // @check
    [a, b] = [b, a % b]; // @step
  }
  return a; // @end
}
`,
  call: { python: 'gcd(a, b)', typescript: 'gcd(a, b)' },
  input: { a: 84, b: 30 },
  alsoCheck: [
    { a: 30, b: 84 },
    { a: 7, b: 0 },
    { a: 17, b: 5 },
  ],
  refuse: ({ a, b }) =>
    [a, b].some((n) => !Number.isInteger(n) || n < 0 || n > 999) || a + b === 0
      ? 'Use whole numbers from 0 to 999, and not 0 twice.'
      : undefined,
  legend: { here: 'This step', lit: 'Done', found: 'The answer' },
  *run({ a: first, b: second }) {
    let [a, b] = [first, second];
    const rows: Value[][] = [];
    const view = (tone: Tone) => {
      const tones: Record<string, Tone> = {};
      for (const r of rows.keys())
        for (let c = 0; c < 3; c++) tones[`${r},${c}`] = r === rows.length - 1 ? tone : 'lit';
      return [
        {
          kind: 'grid' as const,
          label: 'each step in a row',
          rows: [...rows],
          tones,
          columnNames: ['a', 'b', 'a % b'],
        },
      ];
    };
    rows.push([a, b, '']);
    yield {
      at: 'check',
      say: `Which is the largest number that divides both ${a} and ${b}?`,
      view: view('here'),
    };
    while (b) {
      const rest = a % b;
      (rows.at(-1) as Value[])[2] = rest;
      rows.push([b, rest, '']);
      const times = Math.floor(a / b);
      yield {
        at: 'step',
        say: rest
          ? `${b} fits into ${a} ${times === 1 ? 'once' : `${times} times`}, and ${rest} is left. Go on with ${b} and ${rest}.`
          : `${b} fits into ${a} exactly. Nothing is left.`,
        view: view('here'),
      };
      [a, b] = [b, rest];
    }
    const tones = view('here');
    const grid = tones[0];
    if (grid) grid.tones[`${rows.length - 1},0`] = 'found';
    yield {
      at: 'end',
      say: `The remainder is 0, so ${a} is the largest number that divides both.`,
      view: tones,
    };
    return a;
  },
});
