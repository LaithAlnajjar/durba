import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const cutIntoPieces = defineAlgorithm<{ text: string }>({
  title: 'Go on until every letter is finished',
  python: `
def pieces(text: str) -> list[int]:
    last = {letter: i for i, letter in enumerate(text)}  # @last
    lengths = []
    start = end = 0
    for i, letter in enumerate(text):
        end = max(end, last[letter])  # @reach
        if i == end:
            lengths.append(end - start + 1)  # @cut
            start = i + 1  # @cut
    return lengths
`,
  typescript: `
function pieces(text: string): number[] {
  const last = new Map([...text].map((letter, i) => [letter, i])); // @last
  const lengths: number[] = [];
  let start = 0, end = 0;
  for (let i = 0; i < text.length; i++) {
    end = Math.max(end, last.get(text[i])!); // @reach
    if (i === end) {
      lengths.push(end - start + 1); // @cut
      start = i + 1; // @cut
    }
  }
  return lengths;
}
`,
  call: { python: 'pieces(text)', typescript: 'pieces(text)' },
  input: { text: 'abcacded' },
  alsoCheck: [{ text: 'a' }, { text: 'abc' }, { text: 'abca' }],
  refuse: ({ text }) =>
    text.length < 1 || text.length > 14 ? 'Use a text of 1 to 14 letters.' : undefined,
  legend: { here: 'Here', waiting: 'This piece, so far', lit: 'Finished piece' },
  *run({ text }) {
    const last = new Map([...text].map((letter, i) => [letter, i]));
    const lengths: number[] = [];
    let [start, end] = [0, 0];
    const view = (i = -1) => {
      const tones: Record<number, Tone> = {};
      for (let j = 0; j < text.length; j++) {
        if (j < start) tones[j] = 'lit';
        else if (i >= 0 && j < i) tones[j] = 'waiting';
      }
      if (i >= start && i >= 0) tones[i] = 'here';
      return [
        {
          kind: 'row' as const,
          label: 'text',
          values: [...text],
          tones,
          ...(i >= start && i >= 0 && { pointers: [{ name: 'end', at: end }] }),
        },
        {
          kind: 'map' as const,
          label: 'last place of each letter',
          entries: [...last] as [string, number][],
          here: text[i],
        },
        { kind: 'row' as const, label: 'lengths', values: [...lengths], noIndex: true },
      ];
    };
    yield {
      at: 'last',
      say: 'Write down where each letter appears for the last time.',
      view: view(),
    };
    for (const [i, letter] of [...text].entries()) {
      const lastPlace = last.get(letter) as number;
      const further = lastPlace > end;
      end = Math.max(end, lastPlace);
      const done = i === end;
      const shown = view(i);
      const from = start;
      if (done) {
        lengths.push(end - start + 1);
        start = i + 1;
      }
      yield {
        at: done ? ['reach', 'cut'] : 'reach',
        say: done
          ? `${letter} is the last letter we had to wait for. Cut here: a piece of ${end - from + 1}.`
          : further
            ? `${letter} appears again, as late as ${lastPlace}. The piece has to reach that far.`
            : `${letter} is finished by ${end} at the latest. The end stays there.`,
        view: done ? view() : shown,
      };
    }
    return lengths;
  },
});
