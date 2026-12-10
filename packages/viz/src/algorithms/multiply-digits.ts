import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const multiplyDigits = defineAlgorithm<{ a: string; b: string }>({
  title: 'Every product has its place',
  python: `
def multiply(a: str, b: str) -> str:
    digits = [0] * (len(a) + len(b))  # @start
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            total = digits[i + j + 1] + int(a[i]) * int(b[j])  # @multiply
            digits[i + j + 1] = total % 10  # @multiply
            digits[i + j] += total // 10  # @multiply
    return "".join(map(str, digits)).lstrip("0") or "0"  # @end
`,
  typescript: `
function multiply(a: string, b: string): string {
  const digits = new Array<number>(a.length + b.length).fill(0); // @start
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      const total = digits[i + j + 1] + Number(a[i]) * Number(b[j]); // @multiply
      digits[i + j + 1] = total % 10; // @multiply
      digits[i + j] += Math.floor(total / 10); // @multiply
    }
  }
  return digits.join('').replace(/^0+(?=\\d)/, ''); // @end
}
`,
  call: { python: 'multiply(a, b)', typescript: 'multiply(a, b)' },
  input: { a: '47', b: '36' },
  alsoCheck: [
    { a: '0', b: '52' },
    { a: '99', b: '99' },
    { a: '123', b: '456' },
  ],
  refuse: ({ a, b }) =>
    [a, b].every((t) => /^(0|[1-9]\d{0,2})$/.test(t))
      ? undefined
      : 'Use two numbers of up to 3 digits, written as text.',
  legend: { here: 'The two digits', waiting: 'Where the product goes', found: 'The answer' },
  *run({ a, b }) {
    const digits: number[] = new Array(a.length + b.length).fill(0);
    const view = (i?: number, j?: number, done?: Record<number, Tone>) => [
      {
        kind: 'row' as const,
        label: 'a',
        values: [...a],
        tones: i === undefined ? {} : { [i]: 'here' as const },
      },
      {
        kind: 'row' as const,
        label: 'b',
        values: [...b],
        tones: j === undefined ? {} : { [j]: 'here' as const },
      },
      {
        kind: 'row' as const,
        label: 'digits',
        values: [...digits],
        tones:
          done ??
          (i === undefined || j === undefined
            ? {}
            : { [i + j]: 'waiting' as const, [i + j + 1]: 'waiting' as const }),
      },
    ];
    yield {
      at: 'start',
      say: `${a.length} and ${b.length} digits: the result has at most ${digits.length}.`,
      view: view(),
    };
    for (let i = a.length - 1; i >= 0; i--) {
      for (let j = b.length - 1; j >= 0; j--) {
        const product = Number(a[i]) * Number(b[j]);
        const before = digits[i + j + 1] as number;
        const total = before + product;
        digits[i + j + 1] = total % 10;
        digits[i + j] = (digits[i + j] as number) + Math.floor(total / 10);
        yield {
          at: 'multiply',
          say: `${a[i]} · ${b[j]} = ${product}${
            before ? `, plus the ${before} that's there: ${total}` : ''
          }. Write ${total % 10} at place ${i + j + 1}, and add ${Math.floor(total / 10)} at place ${i + j}.`,
          view: view(i, j),
        };
      }
    }
    const answer = digits.join('').replace(/^0+(?=\d)/, '');
    const tones: Record<number, Tone> = {};
    for (let k = digits.length - answer.length; k < digits.length; k++) tones[k] = 'found';
    yield {
      at: 'end',
      say: `Leave out zeros at the front: ${a} · ${b} = ${answer}.`,
      view: view(undefined, undefined, tones),
    };
    return answer;
  },
});
