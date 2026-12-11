import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const zValues = defineAlgorithm<{ text: string }>({
  title: 'How far does the beginning reach from here?',
  python: `
def z_values(text: str) -> list[int]:
    n = len(text)
    z = [n] + [0] * (n - 1)  # @start
    left = right = 0
    for i in range(1, n):
        if i < right:
            z[i] = min(right - i, z[i - left])  # @copy
        while i + z[i] < n and text[z[i]] == text[i + z[i]]:
            z[i] += 1  # @compare
        if i + z[i] > right:
            left, right = i, i + z[i]  # @window
    return z  # @end
`,
  typescript: `
function zValues(text: string): number[] {
  const n = text.length;
  const z = [n, ...new Array<number>(n - 1).fill(0)]; // @start
  let left = 0, right = 0;
  for (let i = 1; i < n; i++) {
    if (i < right) z[i] = Math.min(right - i, z[i - left]); // @copy
    while (i + z[i] < n && text[z[i]] === text[i + z[i]]) z[i]++; // @compare
    if (i + z[i] > right) [left, right] = [i, i + z[i]]; // @window
  }
  return z; // @end
}
`,
  call: { python: 'z_values(text)', typescript: 'zValues(text)' },
  input: { text: 'aabcaaba' },
  alsoCheck: [{ text: 'a' }, { text: 'aaaaa' }, { text: 'abcabcab' }],
  refuse: ({ text }) =>
    text.length < 1 || text.length > 10 ? 'Use a text of 1 to 10 letters.' : undefined,
  legend: { here: 'Here', lit: 'The beginning', waiting: 'The same from here on' },
  *run({ text }) {
    const n = text.length;
    const z: number[] = [n, ...new Array(n - 1).fill(0)];
    let [left, right] = [0, 0];
    const view = (upTo: number, tones: Record<number, Tone>) => [
      {
        kind: 'row' as const,
        label: 'text',
        values: [...text],
        tones,
        ...(right > 0 ? { range: { from: left, to: right - 1, label: 'known stretch' } } : {}),
      },
      {
        kind: 'row' as const,
        label: 'z',
        values: z.map((v, i): Value => (i <= upTo ? v : '')),
      },
    ];
    yield {
      at: 'start',
      say: 'From the first place on, the whole text is the same as itself.',
      view: view(0, {}),
    };
    for (let i = 1; i < n; i++) {
      const inside = i < right;
      const copied = inside ? Math.min(right - i, z[i - left] as number) : 0;
      const source = i - left;
      let length = copied;
      while (i + length < n && text[length] === text[i + length]) length++;
      z[i] = length;
      const tones: Record<number, Tone> = {};
      for (let k = 0; k < length; k++) tones[k] = 'lit';
      for (let k = i; k < i + length; k++) tones[k] = 'waiting';
      if (!length) tones[i] = 'here';
      const moved = i + length > right;
      if (moved) [left, right] = [i, i + length];
      yield {
        at: [
          ...(inside ? ['copy'] : []),
          ...(length > copied ? ['compare'] : []),
          ...(moved ? ['window'] : []),
        ].length
          ? [
              ...(inside ? ['copy'] : []),
              ...(length > copied ? ['compare'] : []),
              ...(moved ? ['window'] : []),
            ]
          : 'compare',
        say: inside
          ? `Place ${i} lies in the known stretch, so look at place ${source}: at least ${copied}. ${
              length > copied
                ? `Comparing gives ${length - copied} more: ${length}.`
                : `It doesn't go any further.`
            }`
          : length
            ? `Nothing is known here, so compare. ${length} ${length === 1 ? 'letter is' : 'letters are'} the same as the beginning.`
            : `${text[i]} isn't ${text[0]}. So 0.`,
        view: view(i, tones),
      };
    }
    yield {
      at: 'end',
      say: 'Each letter was compared successfully at most once.',
      view: view(n, {}),
    };
    return z;
  },
});
