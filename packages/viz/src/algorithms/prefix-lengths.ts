import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const prefixLengths = defineAlgorithm<{ pattern: string }>({
  title: 'How much of the beginning stands here again?',
  python: `
def prefix_lengths(pattern: str) -> list[int]:
    lengths = [0] * len(pattern)  # @start
    matched = 0
    for i in range(1, len(pattern)):
        while matched and pattern[i] != pattern[matched]:
            matched = lengths[matched - 1]  # @back
        if pattern[i] == pattern[matched]:
            matched += 1  # @longer
        lengths[i] = matched  # @write
    return lengths  # @end
`,
  typescript: `
function prefixLengths(pattern: string): number[] {
  const lengths = new Array<number>(pattern.length).fill(0); // @start
  let matched = 0;
  for (let i = 1; i < pattern.length; i++) {
    while (matched > 0 && pattern[i] !== pattern[matched]) {
      matched = lengths[matched - 1]; // @back
    }
    if (pattern[i] === pattern[matched]) matched++; // @longer
    lengths[i] = matched; // @write
  }
  return lengths; // @end
}
`,
  call: { python: 'prefix_lengths(pattern)', typescript: 'prefixLengths(pattern)' },
  input: { pattern: 'aabaaab' },
  alsoCheck: [{ pattern: 'a' }, { pattern: 'abcd' }, { pattern: 'ababaca' }, { pattern: 'aaaa' }],
  refuse: ({ pattern }) =>
    pattern.length < 1 || pattern.length > 10 ? 'Use a pattern of 1 to 10 letters.' : undefined,
  legend: { here: 'Compared now', lit: 'The beginning', waiting: 'The same, ending here' },
  *run({ pattern }) {
    const n = pattern.length;
    const lengths: number[] = new Array(n).fill(0);
    let done = 1;
    const view = (tones: Record<number, Tone>) => [
      { kind: 'row' as const, label: 'pattern', values: [...pattern], tones },
      {
        kind: 'row' as const,
        label: 'lengths',
        values: lengths.map((v, i): Value => (i < done ? v : '')),
      },
    ];
    const parts = (i: number, matched: number, compare: boolean) => {
      const tones: Record<number, Tone> = {};
      for (let k = 0; k < matched; k++) tones[k] = 'lit';
      for (let k = i - matched + (compare ? 0 : 1); k < i + (compare ? 0 : 1); k++)
        tones[k] = 'waiting';
      if (compare) {
        tones[matched] = 'here';
        tones[i] = 'here';
      }
      return tones;
    };
    yield {
      at: 'start',
      say: 'The first letter has nothing in front of it, so it gets 0.',
      view: view({}),
    };
    let matched = 0;
    for (let i = 1; i < n; i++) {
      while (matched && pattern[i] !== pattern[matched]) {
        const shorter = lengths[matched - 1] as number;
        yield {
          at: 'back',
          say: `${pattern[i]} doesn't continue the beginning, where ${pattern[matched]} comes next. ${
            shorter
              ? `The last ${shorter} still fit, so compare with place ${shorter}.`
              : 'No shorter part fits, so compare with the first letter.'
          }`,
          view: view(parts(i, matched, true)),
        };
        matched = shorter;
      }
      const same = pattern[i] === pattern[matched];
      if (same) matched++;
      lengths[i] = matched;
      done = i + 1;
      yield {
        at: same ? ['longer', 'write'] : 'write',
        say: same
          ? `Up to here, the last ${matched === 1 ? 'letter is' : `${matched} letters are`} the same as the beginning: “${pattern.slice(0, matched)}”.`
          : `${pattern[i]} isn't the first letter either. So 0.`,
        view: view(same ? parts(i, matched, false) : { [i]: 'here' }),
      };
    }
    yield {
      at: 'end',
      say: 'Every place knows how much of the beginning ends there.',
      view: view({}),
    };
    return lengths;
  },
});
