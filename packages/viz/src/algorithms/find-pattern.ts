import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const findPattern = defineAlgorithm<{ text: string; pattern: string }>({
  title: 'Never go back in the text',
  python: `
def find(text: str, pattern: str) -> int:
    lengths = prefix_lengths(pattern)
    matched = 0  # @start
    for i, letter in enumerate(text):
        while matched and letter != pattern[matched]:
            matched = lengths[matched - 1]  # @back
        if letter == pattern[matched]:
            matched += 1  # @match
        if matched == len(pattern):
            return i - matched + 1  # @found
    return -1  # @missing

def prefix_lengths(pattern: str) -> list[int]:
    lengths, matched = [0] * len(pattern), 0
    for i in range(1, len(pattern)):
        while matched and pattern[i] != pattern[matched]:
            matched = lengths[matched - 1]
        if pattern[i] == pattern[matched]:
            matched += 1
        lengths[i] = matched
    return lengths
`,
  typescript: `
function find(text: string, pattern: string): number {
  const lengths = prefixLengths(pattern);
  let matched = 0; // @start
  for (let i = 0; i < text.length; i++) {
    while (matched > 0 && text[i] !== pattern[matched]) {
      matched = lengths[matched - 1]; // @back
    }
    if (text[i] === pattern[matched]) matched++; // @match
    if (matched === pattern.length) return i - matched + 1; // @found
  }
  return -1; // @missing
}

function prefixLengths(pattern: string): number[] {
  const lengths = new Array<number>(pattern.length).fill(0);
  let matched = 0;
  for (let i = 1; i < pattern.length; i++) {
    while (matched > 0 && pattern[i] !== pattern[matched]) matched = lengths[matched - 1];
    if (pattern[i] === pattern[matched]) matched++;
    lengths[i] = matched;
  }
  return lengths;
}
`,
  call: { python: 'find(text, pattern)', typescript: 'find(text, pattern)' },
  input: { text: 'ababaca', pattern: 'abac' },
  alsoCheck: [
    { text: 'aabaabaaab', pattern: 'aabaaab' },
    { text: 'abcd', pattern: 'xy' },
    { text: 'aaaab', pattern: 'aab' },
  ],
  refuse: ({ text, pattern }) =>
    text.length < 1 || text.length > 14
      ? 'Use a text of 1 to 14 letters.'
      : pattern.length < 1 || pattern.length > 8
        ? 'Use a pattern of 1 to 8 letters.'
        : undefined,
  legend: { here: 'Compared now', lit: 'Fits so far', found: 'Found' },
  *run({ text, pattern }) {
    const lengths: number[] = [0];
    for (let i = 1, k = 0; i < pattern.length; i++) {
      while (k && pattern[i] !== pattern[k]) k = lengths[k - 1] as number;
      if (pattern[i] === pattern[k]) k++;
      lengths[i] = k;
    }
    // The pattern is drawn under the place in the text where it is being tried.
    const view = (i: number, matched: number, now?: Tone) => {
      const start = i - matched;
      const textTones: Record<string, Tone> = {};
      for (let k = 0; k < matched; k++) {
        textTones[`0,${start + k}`] = 'lit';
        textTones[`1,${start + k}`] = 'lit';
      }
      if (now) {
        textTones[`0,${i}`] = now;
        if (matched < pattern.length) textTones[`1,${i}`] = now;
      }
      const under: Value[] = Array.from(
        { length: text.length },
        (_, c) => pattern[c - start] ?? '',
      );
      return [
        {
          kind: 'grid' as const,
          label: 'the text, and the pattern under it',
          rows: [[...text], under],
          tones: textTones,
          rowNames: ['', ''],
        },
        { kind: 'row' as const, label: 'lengths, for each place in the pattern', values: lengths },
      ];
    };
    yield {
      at: 'start',
      say: `Where does “${pattern}” begin?`,
      view: view(0, 0),
    };
    let matched = 0;
    for (let i = 0; i < text.length; i++) {
      while (matched && text[i] !== pattern[matched]) {
        const shorter = lengths[matched - 1] as number;
        yield {
          at: 'back',
          say: `${text[i]} isn't ${pattern[matched]}. ${matched} fitted, and ${shorter ? `${shorter} of them can be kept` : 'none of them can be kept'}. Move the pattern, not the text.`,
          view: view(i, matched, 'here'),
        };
        matched = shorter;
      }
      const same = text[i] === pattern[matched];
      if (same && matched + 1 === pattern.length) {
        const start = i - matched;
        const found = view(i, matched);
        const grid = found[0];
        if (grid?.kind === 'grid')
          for (let k = 0; k < pattern.length; k++) {
            grid.tones[`0,${start + k}`] = 'found';
            grid.tones[`1,${start + k}`] = 'found';
          }
        yield {
          at: ['match', 'found'],
          say: `${text[i]} fits, and the pattern is complete. It begins at ${start}.`,
          view: found,
        };
        return start;
      }
      yield {
        at: same ? 'match' : 'start',
        say: same
          ? `${text[i]} fits. That makes ${matched + 1}.`
          : `${text[i]} isn't even the first letter. Go on.`,
        view: view(i, matched, 'here'),
      };
      if (same) matched++;
    }
    yield {
      at: 'missing',
      say: 'The text ends before the pattern is complete. It isn’t there.',
      view: view(text.length, matched),
    };
    return -1;
  },
});
