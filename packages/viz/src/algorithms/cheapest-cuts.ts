import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const cheapestCuts = defineAlgorithm<{ length: number; cuts: number[] }>({
  title: 'Short pieces first, then longer ones',
  python: `
def cheapest_cuts(length: int, cuts: list[int]) -> int:
    marks = [0, *sorted(cuts), length]  # @start
    n = len(marks)
    best = [[0] * n for _ in range(n)]
    for gap in range(2, n):
        for left in range(n - gap):
            right = left + gap
            first = min(best[left][m] + best[m][right] for m in range(left + 1, right))  # @fill
            best[left][right] = first + marks[right] - marks[left]  # @fill
    return best[0][n - 1]  # @end
`,
  typescript: `
function cheapestCuts(length: number, cuts: number[]): number {
  const marks = [0, ...cuts.toSorted((a, b) => a - b), length]; // @start
  const n = marks.length;
  const best = marks.map(() => new Array<number>(n).fill(0));
  for (let gap = 2; gap < n; gap++) {
    for (let left = 0; left + gap < n; left++) {
      const right = left + gap;
      let first = Infinity; // @fill
      for (let m = left + 1; m < right; m++) {
        first = Math.min(first, best[left][m] + best[m][right]); // @fill
      }
      best[left][right] = first + marks[right] - marks[left]; // @fill
    }
  }
  return best[0][n - 1]; // @end
}
`,
  call: { python: 'cheapest_cuts(length, cuts)', typescript: 'cheapestCuts(length, cuts)' },
  input: { length: 10, cuts: [2, 4, 7] },
  alsoCheck: [
    { length: 5, cuts: [2] },
    { length: 7, cuts: [1, 3, 4, 5] },
    { length: 9, cuts: [5, 6, 1, 4, 2] },
  ],
  refuse: ({ length, cuts }) =>
    cuts.length < 1 || cuts.length > 5
      ? 'Use 1 to 5 cuts.'
      : new Set(cuts).size < cuts.length ||
          [length, ...cuts].some((c) => !Number.isInteger(c)) ||
          cuts.some((c) => c < 1 || c >= length) ||
          length > 99
        ? 'Cuts are different whole numbers inside the stick, which is at most 99 long.'
        : undefined,
  legend: { here: 'This piece', waiting: 'The two parts', lit: 'Known', found: 'The whole stick' },
  *run({ length, cuts }) {
    const marks = [0, ...cuts.toSorted((a, b) => a - b), length];
    const n = marks.length;
    const best: Value[][] = marks.map((_, l) => marks.map((_, r) => (r === l + 1 ? 0 : '')));
    const get = (l: number, r: number) => best[l]?.[r] as number;
    const at = (i: number) => marks[i] as number;
    const view = (extra: Record<string, Tone> = {}) => {
      const tones: Record<string, Tone> = {};
      for (const [l, row] of best.entries())
        for (const [r, v] of row.entries()) if (v !== '') tones[`${l},${r}`] = 'lit';
      return [
        {
          kind: 'grid' as const,
          label: 'cheapest way to cut up the piece from (row) to (column)',
          rows: best,
          tones: { ...tones, ...extra },
          rowNames: marks,
          columnNames: marks,
        },
      ];
    };
    yield {
      at: 'start',
      say: 'A piece between two neighbouring marks needs no cut, so it costs 0.',
      view: view(),
    };
    for (let gap = 2; gap < n; gap++) {
      for (let left = 0; left + gap < n; left++) {
        const right = left + gap;
        let cheapest = Number.POSITIVE_INFINITY;
        let cut = left + 1;
        const tried: string[] = [];
        for (let m = left + 1; m < right; m++) {
          const cost = get(left, m) + get(m, right);
          tried.push(`at ${at(m)}: ${get(left, m)} + ${get(m, right)}`);
          if (cost < cheapest) [cheapest, cut] = [cost, m];
        }
        const size = at(right) - at(left);
        (best[left] as Value[])[right] = cheapest + size;
        yield {
          at: 'fill',
          say: `From ${at(left)} to ${at(right)}, the first cut costs ${size}. ${
            tried.length > 1
              ? `Then ${tried.join(', ')}. Best at ${at(cut)}:`
              : `Cut at ${at(cut)}:`
          } ${cheapest + size}.`,
          view: view({
            [`${left},${cut}`]: 'waiting',
            [`${cut},${right}`]: 'waiting',
            [`${left},${right}`]: 'here',
          }),
        };
      }
    }
    const answer = get(0, n - 1);
    yield {
      at: 'end',
      say: `Cutting up the whole stick costs at least ${answer}.`,
      view: view({ [`0,${n - 1}`]: 'found' }),
    };
    return answer;
  },
});
