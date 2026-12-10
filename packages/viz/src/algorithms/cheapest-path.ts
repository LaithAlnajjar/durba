import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const cheapestPath = defineAlgorithm<{ grid: number[][] }>({
  title: 'From above or from the left',
  python: `
def cheapest_path(grid: list[list[int]]) -> int:
    rows, columns = len(grid), len(grid[0])
    best = [[float("inf")] * (columns + 1) for _ in range(rows + 1)]
    best[0][1] = 0
    for r in range(1, rows + 1):
        for c in range(1, columns + 1):
            before = min(best[r - 1][c], best[r][c - 1])  # @fill
            best[r][c] = before + grid[r - 1][c - 1]  # @fill
    return best[rows][columns]  # @end
`,
  typescript: `
function cheapestPath(grid: number[][]): number {
  const rows = grid.length, columns = grid[0].length;
  const best = Array.from({ length: rows + 1 }, () => new Array<number>(columns + 1).fill(Infinity));
  best[0][1] = 0;
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= columns; c++) {
      const before = Math.min(best[r - 1][c], best[r][c - 1]); // @fill
      best[r][c] = before + grid[r - 1][c - 1]; // @fill
    }
  }
  return best[rows][columns]; // @end
}
`,
  call: { python: 'cheapest_path(grid)', typescript: 'cheapestPath(grid)' },
  input: {
    grid: [
      [1, 4, 2, 1],
      [2, 1, 5, 1],
      [6, 1, 1, 3],
    ],
  },
  alsoCheck: [{ grid: [[5]] }, { grid: [[1, 2, 3]] }, { grid: [[1], [2]] }],
  refuse: ({ grid }) =>
    grid.length < 1 ||
    grid.length > 5 ||
    grid.some((row) => row.length !== grid[0]?.length || row.length < 1 || row.length > 6)
      ? 'Use up to 5 equally long rows, with up to 6 numbers each.'
      : undefined,
  legend: {
    here: 'Worked out now',
    waiting: 'Where you can come from',
    lit: 'Known',
    found: 'The way',
  },
  *run({ grid }) {
    const best: Value[][] = grid.map((row) => row.map(() => ''));
    const from: string[][] = grid.map((row) => row.map(() => ''));
    const known = () => {
      const tones: Record<string, Tone> = {};
      for (const [r, row] of best.entries())
        for (const [c, b] of row.entries()) if (b !== '') tones[`${r},${c}`] = 'lit';
      return tones;
    };
    const view = (tones: Record<string, Tone>) => [
      { kind: 'grid' as const, label: 'cost of each square', rows: grid },
      { kind: 'grid' as const, label: 'best: cheapest way to each square', rows: best, tones },
    ];
    for (const [r, row] of grid.entries()) {
      for (const [c, cost] of row.entries()) {
        const above = best[r - 1]?.[c] as number | undefined;
        const left = c > 0 ? (best[r]?.[c - 1] as number) : undefined;
        const tones = known();
        if (above !== undefined) tones[`${r - 1},${c}`] = 'waiting';
        if (left !== undefined) tones[`${r},${c - 1}`] = 'waiting';
        tones[`${r},${c}`] = 'here';
        const start = above === undefined && left === undefined;
        const before = start ? 0 : Math.min(above ?? Infinity, left ?? Infinity);
        (best[r] as Value[])[c] = before + cost;
        (from[r] as string[])[c] = start
          ? ''
          : before === above
            ? `${r - 1},${c}`
            : `${r},${c - 1}`;
        yield {
          at: 'fill',
          say: start
            ? `The way begins here, for ${cost}.`
            : above !== undefined && left !== undefined
              ? `From above it's ${above}, from the left ${left}. Take the cheaper ${before}, plus ${cost}: ${before + cost}.`
              : `Here you can only come from ${above === undefined ? 'the left' : 'above'}: ${before} + ${cost} = ${before + cost}.`,
          view: view(tones),
        };
      }
    }
    const tones = known();
    const answer = best.at(-1)?.at(-1) as number;
    let at = `${grid.length - 1},${(grid[0]?.length ?? 1) - 1}`;
    while (at) {
      tones[at] = 'found';
      const [r = 0, c = 0] = at.split(',').map(Number);
      at = from[r]?.[c] ?? '';
    }
    yield { at: 'end', say: `The cheapest way costs ${answer}.`, view: view(tones) };
    return answer;
  },
});
