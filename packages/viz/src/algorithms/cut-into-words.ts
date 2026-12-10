import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const cutIntoWords = defineAlgorithm<{ text: string; words: string[] }>({
  title: 'Which beginnings can be cut up?',
  python: `
def can_cut(text: str, words: list[str]) -> bool:
    works = [True] + [False] * len(text)  # @start
    for end in range(1, len(text) + 1):
        for word in words:
            start = end - len(word)
            if start >= 0 and works[start] and text[start:end] == word:  # @try
                works[end] = True  # @yes
    return works[-1]  # @end
`,
  typescript: `
function canCut(text: string, words: string[]): boolean {
  const works = [true, ...new Array(text.length).fill(false)]; // @start
  for (let end = 1; end <= text.length; end++) {
    for (const word of words) {
      const start = end - word.length;
      if (start >= 0 && works[start] && text.slice(start, end) === word) { // @try
        works[end] = true; // @yes
      }
    }
  }
  return works.at(-1)!; // @end
}
`,
  call: { python: 'can_cut(text, words)', typescript: 'canCut(text, words)' },
  input: { text: 'teatime', words: ['tea', 'team', 'at', 'time', 'me'] },
  alsoCheck: [
    { text: 'aaab', words: ['a', 'aa'] },
    { text: 'ab', words: ['ab'] },
    { text: 'catsand', words: ['cats', 'cat', 'sand', 'and'] },
  ],
  refuse: ({ text, words }) =>
    text.length < 1 || text.length > 10
      ? 'Use a text of 1 to 10 letters.'
      : words.length < 1 || words.length > 6 || words.some((w) => w.length < 1)
        ? 'Use 1 to 6 words.'
        : undefined,
  legend: { here: 'This end', waiting: 'The word before it', lit: 'Can be cut up to here' },
  *run({ text, words }) {
    const works: (boolean | undefined)[] = [true, ...new Array(text.length).fill(undefined)];
    const view = (end = -1, start = -1) => {
      const letters: Record<number, Tone> = {};
      if (start >= 0) for (let i = start; i < end; i++) letters[i] = 'waiting';
      const tones: Record<number, Tone> = {};
      for (const [i, w] of works.entries()) if (w) tones[i] = 'lit';
      if (end >= 0) tones[end] = 'here';
      if (start >= 0) tones[start] = 'waiting';
      return [
        { kind: 'row' as const, label: 'text', values: [...text], tones: letters },
        {
          kind: 'row' as const,
          label: 'works: the first i letters can be cut up',
          values: works.map((w) => (w === undefined ? '' : w ? '✓' : '–')),
          tones,
        },
        { kind: 'row' as const, label: 'words', values: words, noIndex: true },
      ];
    };
    yield {
      at: 'start',
      say: 'The first 0 letters are nothing at all. Nothing is left to cut, so that works.',
      view: view(),
    };
    for (let end = 1; end <= text.length; end++) {
      const fits = words.filter((w) => text.slice(0, end).endsWith(w));
      const good = fits.find((w) => works[end - w.length]);
      works[end] = good !== undefined;
      const start = good === undefined ? -1 : end - good.length;
      const first = `“${text.slice(0, end)}”`;
      yield {
        at: good ? ['try', 'yes'] : 'try',
        say: good
          ? `${first} ends with “${good}”, and the first ${start} letters work. So this works too.`
          : fits[0]
            ? `${first} ends with “${fits[0]}”, but the first ${end - fits[0].length} letters don't work.`
            : `${first} doesn't end with any of the words.`,
        view: view(end, start),
      };
    }
    const answer = works.at(-1) as boolean;
    yield {
      at: 'end',
      say: answer ? 'The whole text can be cut into words.' : "The whole text can't be cut up.",
      view: view(),
    };
    return answer;
  },
});
