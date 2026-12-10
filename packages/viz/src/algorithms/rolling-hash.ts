import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const rollingHash = defineAlgorithm<{ text: string; pattern: string }>({
  title: 'A key that rolls along',
  python: `
def find(text: str, pattern: str) -> int:
    size, base, mod = len(pattern), 10, 97

    def key_of(part: str) -> int:
        key = 0
        for digit in part:
            key = (key * base + int(digit)) % mod
        return key

    wanted, key = key_of(pattern), key_of(text[:size])  # @start
    front = pow(base, size - 1, mod)
    for start in range(len(text) - size + 1):
        if start:
            key -= int(text[start - 1]) * front  # @roll
            key = (key * base + int(text[start + size - 1])) % mod  # @roll
        if key == wanted and text[start:start + size] == pattern:
            return start  # @found
    return -1  # @missing
`,
  typescript: `
function find(text: string, pattern: string): number {
  const size = pattern.length, base = 10, mod = 97;
  const keyOf = (part: string) =>
    [...part].reduce((key, digit) => (key * base + Number(digit)) % mod, 0);

  const wanted = keyOf(pattern);
  let key = keyOf(text.slice(0, size)); // @start
  let front = 1;
  for (let i = 1; i < size; i++) front = (front * base) % mod;
  for (let start = 0; start + size <= text.length; start++) {
    if (start > 0) {
      key = (key + mod - (Number(text[start - 1]) * front) % mod) % mod; // @roll
      key = (key * base + Number(text[start + size - 1])) % mod; // @roll
    }
    if (key === wanted && text.slice(start, start + size) === pattern) return start; // @found
  }
  return -1; // @missing
}
`,
  call: { python: 'find(text, pattern)', typescript: 'find(text, pattern)' },
  input: { text: '31415926', pattern: '159' },
  alsoCheck: [
    { text: '12', pattern: '345' },
    { text: '98098', pattern: '98' },
    { text: '10099', pattern: '99' },
  ],
  refuse: ({ text, pattern }) =>
    !/^\d{1,10}$/.test(text) || !/^\d{1,5}$/.test(pattern)
      ? 'Use digits only: up to 10 in the text and up to 5 in the pattern.'
      : undefined,
  legend: { here: 'New', waiting: 'Window', out: 'Left behind', found: 'Found' },
  *run({ text, pattern }) {
    const size = pattern.length;
    const keyOf = (part: string) => [...part].reduce((key, d) => (key * 10 + Number(d)) % 97, 0);
    const wanted = keyOf(pattern);
    const view = (start: number, tone: Tone) => {
      const tones: Record<number, Tone> = {};
      const end = Math.min(start + size, text.length);
      for (let k = start; k < end; k++) tones[k] = tone;
      if (tone !== 'found' && start > 0) {
        tones[start - 1] = 'out';
        tones[end - 1] = 'here';
      }
      return [
        { kind: 'row' as const, label: 'text', values: [...text], tones },
        {
          kind: 'vars' as const,
          items: [
            ['wanted', wanted],
            ['key', size > text.length ? '–' : keyOf(text.slice(start, start + size))],
          ] as [string, string | number][],
        },
      ];
    };
    yield {
      at: 'start',
      say: `Read the pattern as a number, and keep the remainder when divided by 97: ${Number(pattern)} gives ${wanted}. ${
        size > text.length
          ? 'The text is shorter than the pattern.'
          : 'The first window gets its key in the same way.'
      }`,
      view: view(0, 'waiting'),
    };
    for (let start = 0; start + size <= text.length; start++) {
      const part = text.slice(start, start + size);
      const key = keyOf(part);
      if (start > 0) {
        yield {
          at: 'roll',
          say: `Take out ${text[start - 1]} at the front, move the rest up, and add ${text[start + size - 1]}. The new key is ${key}.${
            key === wanted && part !== pattern
              ? ` It's the same, but ${part} isn't ${pattern}. That was chance.`
              : ''
          }`,
          view: view(start, 'waiting'),
        };
      }
      if (part === pattern) {
        yield {
          at: 'found',
          say: `The keys are equal. Now compare the digits, to be sure. Found at ${start}.`,
          view: view(start, 'found'),
        };
        return start;
      }
    }
    yield {
      at: 'missing',
      say: 'No window fits. The pattern isn’t there.',
      view: view(Math.max(0, text.length - size), 'out'),
    };
    return -1;
  },
});
