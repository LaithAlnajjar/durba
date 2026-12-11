import { defineAlgorithm, type Step } from '../define';
import type { Tone } from '../views';

export const countIslands = defineAlgorithm<{ grid: number[][] }>({
  title: 'Each new shore is a new island',
  python: `
def count_islands(grid: list[list[int]]) -> int:
    rows, columns = len(grid), len(grid[0])
    seen = set()

    def explore(r: int, c: int) -> None:
        if not (0 <= r < rows and 0 <= c < columns):
            return
        if grid[r][c] == 0 or (r, c) in seen:
            return
        seen.add((r, c))  # @explore
        for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            explore(r + dr, c + dc)  # @explore

    islands = 0
    for r in range(rows):
        for c in range(columns):
            if grid[r][c] == 1 and (r, c) not in seen:
                islands += 1  # @new
                explore(r, c)  # @new
    return islands
`,
  typescript: `
function countIslands(grid: number[][]): number {
  const seen = grid.map((row) => row.map(() => false));

  function explore(r: number, c: number): void {
    if (!grid[r]?.[c] || seen[r][c]) return; // outside, water, or seen
    seen[r][c] = true; // @explore
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      explore(r + dr, c + dc); // @explore
    }
  }

  let islands = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1 && !seen[r][c]) {
        islands++; // @new
        explore(r, c); // @new
      }
    }
  }
  return islands;
}
`,
  call: { python: 'count_islands(grid)', typescript: 'countIslands(grid)' },
  input: {
    grid: [
      [1, 1, 0, 0, 1],
      [0, 1, 0, 1, 1],
      [0, 0, 0, 0, 0],
      [1, 0, 1, 1, 0],
    ],
  },
  alsoCheck: [
    { grid: [[0]] },
    { grid: [[1]] },
    {
      grid: [
        [1, 0],
        [0, 1],
      ],
    },
  ],
  refuse: ({ grid }) =>
    grid.length < 1 ||
    grid.length > 6 ||
    grid.some(
      (row) =>
        row.length !== grid[0]?.length || row.length > 8 || row.some((v) => v !== 0 && v !== 1),
    )
      ? 'Use up to 6 equally long rows of 0 and 1, with up to 8 in a row.'
      : undefined,
  legend: { here: 'Here', waiting: 'On the way here', lit: 'Seen' },
  *run({ grid }) {
    const tones: Record<string, Tone> = {};
    let islands = 0;
    const walls = grid.flatMap((row, r) => row.flatMap((v, c) => (v === 0 ? [`${r},${c}`] : [])));
    const view = () => [
      { kind: 'grid' as const, label: 'grid: 1 is land', rows: grid, tones, walls },
      { kind: 'vars' as const, items: [['islands', islands]] as [string, number][] },
    ];

    function* explore(r: number, c: number, first: boolean): Generator<Step> {
      const key = `${r},${c}`;
      if (!grid[r]?.[c] || tones[key]) return;
      tones[key] = 'here';
      yield {
        at: first ? ['new', 'explore'] : 'explore',
        say: first
          ? `Land that nobody has seen, at row ${r}, column ${c}. That's island number ${islands}.`
          : `More land at row ${r}, column ${c}. It belongs to the same island.`,
        view: view(),
      };
      tones[key] = 'waiting';
      for (const [dr, dc] of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ] as const) {
        yield* explore(r + dr, c + dc, false);
      }
      tones[key] = 'lit';
    }

    for (const [r, row] of grid.entries()) {
      for (const [c, value] of row.entries()) {
        if (value === 1 && !tones[`${r},${c}`]) {
          islands++;
          yield* explore(r, c, true);
        }
      }
    }
    return islands;
  },
});
