import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const commonLetters = defineAlgorithm<{ a: string; b: string }>({
  title: 'Two positions, one table',
  python: `
def longest_common(a: str, b: str) -> int:
    best = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]  # @start
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                best[i][j] = best[i - 1][j - 1] + 1  # @same
            else:
                best[i][j] = max(best[i - 1][j], best[i][j - 1])  # @other
    return best[-1][-1]  # @end
`,
  typescript: `
function longestCommon(a: string, b: string): number {
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0)); // @start
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      best[i][j] = a[i - 1] === b[j - 1]
        ? best[i - 1][j - 1] + 1 // @same
        : Math.max(best[i - 1][j], best[i][j - 1]); // @other
    }
  }
  return best[a.length][b.length]; // @end
}
`,
  call: { python: 'longest_common(a, b)', typescript: 'longestCommon(a, b)' },
  input: { a: 'stone', b: 'tonic' },
  alsoCheck: [
    { a: 'a', b: 'b' },
    { a: 'abc', b: 'abc' },
    { a: 'bat', b: 'table' },
  ],
  refuse: ({ a, b }) =>
    [a, b].some((t) => t.length < 1 || t.length > 7)
      ? 'Use two texts of 1 to 7 letters.'
      : undefined,
  legend: {
    here: 'Worked out now',
    waiting: 'Looked up',
    lit: 'Known',
    found: 'Letters in common',
  },
  *run({ a, b }) {
    const best: Value[][] = Array.from({ length: a.length + 1 }, (_, i) =>
      Array.from({ length: b.length + 1 }, (_, j) => (i === 0 || j === 0 ? 0 : '')),
    );
    const get = (i: number, j: number) => best[i]?.[j] as number;
    const view = (tones: Record<string, Tone> = {}) => {
      const known: Record<string, Tone> = {};
      for (const [i, row] of best.entries())
        for (const [j, v] of row.entries()) if (v !== '') known[`${i},${j}`] = 'lit';
      return [
        {
          kind: 'grid' as const,
          label: 'best: letters in common so far',
          rows: best,
          tones: { ...known, ...tones },
          rowNames: ['–', ...a],
          columnNames: ['–', ...b],
        },
      ];
    };
    yield {
      at: 'start',
      say: 'With an empty text, nothing is in common. So the first row and column are 0.',
      view: view(),
    };
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const same = a[i - 1] === b[j - 1];
        const [above, left] = [get(i - 1, j), get(i, j - 1)];
        const value = same ? get(i - 1, j - 1) + 1 : Math.max(above, left);
        (best[i] as Value[])[j] = value;
        const looked: Record<string, Tone> = same
          ? { [`${i - 1},${j - 1}`]: 'waiting' }
          : { [`${i - 1},${j}`]: 'waiting', [`${i},${j - 1}`]: 'waiting' };
        yield {
          at: same ? 'same' : 'other',
          say: same
            ? `Both end with ${a[i - 1]}. Use it: 1 more than without both of them, so ${value}.`
            : `${a[i - 1]} and ${b[j - 1]} differ, so one of them isn't used. The better of ${above} and ${left} is ${value}.`,
          view: view({ ...looked, [`${i},${j}`]: 'here' }),
        };
      }
    }
    const tones: Record<string, Tone> = {};
    const letters: string[] = [];
    let [i, j] = [a.length, b.length];
    while (i > 0 && j > 0) {
      if (a[i - 1] === b[j - 1]) {
        tones[`${i},${j}`] = 'found';
        letters.unshift(a[i - 1] as string);
        i--;
        j--;
      } else if (get(i - 1, j) >= get(i, j - 1)) i--;
      else j--;
    }
    const answer = get(a.length, b.length);
    yield {
      at: 'end',
      say: answer
        ? `${answer} letter${answer === 1 ? '' : 's'} in common. Going back from the corner finds them: ${letters.join(', ')}.`
        : 'They have no letter in common.',
      view: view(tones),
    };
    return answer;
  },
});
