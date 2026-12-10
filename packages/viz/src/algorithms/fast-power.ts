import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const fastPower = defineAlgorithm<{ x: number; n: number }>({
  title: 'Square, and use what you need',
  python: `
def power(x: int, n: int) -> int:
    result = 1  # @start
    while n:
        if n % 2 == 1:
            result *= x  # @use
        x *= x  # @square
        n //= 2  # @square
    return result  # @end
`,
  typescript: `
function power(x: number, n: number): number {
  let result = 1; // @start
  while (n > 0) {
    if (n % 2 === 1) result *= x; // @use
    x *= x; // @square
    n = Math.floor(n / 2); // @square
  }
  return result; // @end
}
`,
  call: { python: 'power(x, n)', typescript: 'power(x, n)' },
  input: { x: 2, n: 13 },
  alsoCheck: [
    { x: 5, n: 0 },
    { x: 3, n: 1 },
    { x: 3, n: 8 },
  ],
  refuse: ({ x, n }) =>
    Number.isInteger(x) && x >= 1 && x <= 5 && Number.isInteger(n) && n >= 0 && n <= 20
      ? undefined
      : 'Use 1 to 5 for x, and 0 to 20 for n.',
  legend: { here: 'This power', found: 'Used', out: 'Not needed' },
  *run({ x: base, n: exponent }) {
    // The powers are named by their exponent, so the row stays readable.
    const powers: number[] = [];
    for (let p = 1; p <= Math.max(exponent, 1); p *= 2) powers.push(p);
    const tones: Record<number, Tone> = {};
    let result = 1;
    let x = base;
    let n = exponent;
    const used: number[] = [];
    const view = (at?: number) => [
      {
        kind: 'row' as const,
        label: 'exponents you get by squaring',
        values: powers,
        tones: at === undefined || tones[at] ? { ...tones } : { ...tones, [at]: 'here' as const },
        noIndex: true,
      },
      {
        kind: 'vars' as const,
        items: [
          ['x', x],
          ['n', n],
          ['result', result],
        ] as [string, number][],
      },
    ];
    yield {
      at: 'start',
      say: `${base} to the power of ${exponent}. Begin with 1.`,
      view: view(),
    };
    for (let i = 0; n > 0; i++) {
      const odd = n % 2 === 1;
      const name = `${base}^${powers[i]}`;
      if (odd) {
        result *= x;
        used.push(powers[i] as number);
      }
      tones[i] = odd ? 'found' : 'out';
      yield {
        at: odd ? ['use', 'square'] : 'square',
        say: odd
          ? `n is ${n}, which is odd. So ${name} = ${x} is needed: the result is ${result}. Then square x and halve n.`
          : `n is ${n}, which is even. ${name} = ${x} isn't needed. Square x and halve n.`,
        view: view(i),
      };
      x *= x;
      n = Math.floor(n / 2);
    }
    yield {
      at: 'end',
      say: used.length
        ? `${used.join(' + ')} = ${exponent}. So ${base}^${exponent} is ${result}.`
        : `Nothing was multiplied, so the result is 1.`,
      view: view().slice(0, 1),
    };
    return result;
  },
});
