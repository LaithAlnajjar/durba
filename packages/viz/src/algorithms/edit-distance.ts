import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const editDistance = defineAlgorithm<{ a: string; b: string }>({
  title: 'Three edits are three neighbours',
  python: `
def edits(a: str, b: str) -> int:
    best = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        best[i][0] = i  # @start
    for j in range(len(b) + 1):
        best[0][j] = j  # @start
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                best[i][j] = best[i - 1][j - 1]  # @same
            else:
                replace = best[i - 1][j - 1]  # @edit
                delete, insert = best[i - 1][j], best[i][j - 1]  # @edit
                best[i][j] = 1 + min(replace, delete, insert)  # @edit
    return best[-1][-1]  # @end
`,
  typescript: `
function edits(a: string, b: string): number {
  const best = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))); // @start
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        best[i][j] = best[i - 1][j - 1]; // @same
      } else {
        const replace = best[i - 1][j - 1]; // @edit
        const remove = best[i - 1][j], insert = best[i][j - 1]; // @edit
        best[i][j] = 1 + Math.min(replace, remove, insert); // @edit
      }
    }
  }
  return best[a.length][b.length]; // @end
}
`,
  call: { python: 'edits(a, b)', typescript: 'edits(a, b)' },
  input: { a: 'cart', b: 'heat' },
  alsoCheck: [
    { a: 'a', b: 'a' },
    { a: 'ab', b: 'cde' },
    { a: 'horse', b: 'ros' },
  ],
  refuse: ({ a, b }) =>
    [a, b].some((t) => t.length < 1 || t.length > 7)
      ? 'Use two texts of 1 to 7 letters.'
      : undefined,
  legend: { here: 'Worked out now', waiting: 'Looked up', lit: 'Known', found: 'The way back' },
  *run({ a, b }) {
    const best: Value[][] = Array.from({ length: a.length + 1 }, (_, i) =>
      Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : '')),
    );
    const get = (i: number, j: number) => best[i]?.[j] as number;
    const view = (tones: Record<string, Tone> = {}) => {
      const known: Record<string, Tone> = {};
      for (const [i, row] of best.entries())
        for (const [j, v] of row.entries()) if (v !== '') known[`${i},${j}`] = 'lit';
      return [
        {
          kind: 'grid' as const,
          label: 'best: edits from the row’s text to the column’s text',
          rows: best,
          tones: { ...known, ...tones },
          rowNames: ['–', ...a],
          columnNames: ['–', ...b],
        },
      ];
    };
    yield {
      at: 'start',
      say: 'To get from an empty text to j letters, insert j. To get to an empty text, delete them all.',
      view: view(),
    };
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const same = a[i - 1] === b[j - 1];
        const [both, remove, insert] = [get(i - 1, j - 1), get(i - 1, j), get(i, j - 1)];
        const value = same ? both : 1 + Math.min(both, remove, insert);
        (best[i] as Value[])[j] = value;
        const looked: Record<string, Tone> = { [`${i - 1},${j - 1}`]: 'waiting' };
        if (!same) {
          looked[`${i - 1},${j}`] = 'waiting';
          looked[`${i},${j - 1}`] = 'waiting';
        }
        yield {
          at: same ? 'same' : 'edit',
          say: same
            ? `Both end with ${a[i - 1]}. Nothing to do here, so it stays ${value}.`
            : `${a[i - 1]} isn't ${b[j - 1]}. Replace: ${both}, delete: ${remove}, insert: ${insert}. The smallest plus 1 is ${value}.`,
          view: view({ ...looked, [`${i},${j}`]: 'here' }),
        };
      }
    }
    const tones: Record<string, Tone> = {};
    let [i, j] = [a.length, b.length];
    tones[`${i},${j}`] = 'found';
    while (i > 0 || j > 0) {
      const here = get(i, j);
      if (i > 0 && j > 0 && a[i - 1] === b[j - 1]) [i, j] = [i - 1, j - 1];
      else if (i > 0 && j > 0 && here === get(i - 1, j - 1) + 1) [i, j] = [i - 1, j - 1];
      else if (i > 0 && here === get(i - 1, j) + 1) i--;
      else j--;
      tones[`${i},${j}`] = 'found';
    }
    const answer = get(a.length, b.length);
    yield {
      at: 'end',
      say: `It takes ${answer} edit${answer === 1 ? '' : 's'} to turn “${a}” into “${b}”.`,
      view: view(tones),
    };
    return answer;
  },
});
