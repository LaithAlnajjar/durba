import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const spreadFromMany = defineAlgorithm<{ grid: number[][] }>({
  title: 'One wave from all fires at once',
  python: `
from collections import deque

def minutes_to_burn(grid: list[list[int]]) -> int:
    queue = deque()
    trees = 0
    for r, row in enumerate(grid):
        for c, value in enumerate(row):
            if value == 2:
                queue.append((r, c))  # @start
            elif value == 1:
                trees += 1

    minutes = 0
    while queue and trees:
        minutes += 1
        for _ in range(len(queue)):
            r, c = queue.popleft()
            for nr, nc in ((r, c + 1), (r + 1, c), (r, c - 1), (r - 1, c)):
                if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) and grid[nr][nc] == 1:
                    grid[nr][nc] = 2  # @spread
                    trees -= 1  # @spread
                    queue.append((nr, nc))  # @spread
    return -1 if trees else minutes  # @end
`,
  typescript: `
function minutesToBurn(grid: number[][]): number {
  let front: number[][] = [];
  let trees = 0;
  grid.forEach((row, r) => {
    row.forEach((value, c) => {
      if (value === 2) front.push([r, c]); // @start
      else if (value === 1) trees++;
    });
  });

  let minutes = 0;
  while (front.length > 0 && trees > 0) {
    minutes++;
    const next: number[][] = [];
    for (const [r, c] of front) {
      for (const [nr, nc] of [[r, c + 1], [r + 1, c], [r, c - 1], [r - 1, c]]) {
        if (grid[nr]?.[nc] !== 1) continue;
        grid[nr][nc] = 2; // @spread
        trees--; // @spread
        next.push([nr, nc]); // @spread
      }
    }
    front = next;
  }
  return trees > 0 ? -1 : minutes; // @end
}
`,
  call: { python: 'minutes_to_burn(grid)', typescript: 'minutesToBurn(grid)' },
  input: {
    grid: [
      [2, 1, 1, 0, 1],
      [1, 1, 0, 1, 1],
      [0, 1, 1, 1, 1],
      [1, 1, 0, 1, 2],
    ],
  },
  alsoCheck: [
    { grid: [[0]] },
    { grid: [[1]] },
    { grid: [[2, 1, 0, 1]] },
    { grid: [[2, 1, 1, 1, 1, 2]] },
  ],
  refuse: ({ grid }) =>
    grid.length < 1 ||
    grid.length > 6 ||
    grid.some(
      (row) =>
        row.length !== grid[0]?.length || row.length > 8 || row.some((v) => ![0, 1, 2].includes(v)),
    )
      ? 'Use up to 6 equally long rows of 0 (bare ground), 1 (tree) and 2 (fire), with up to 8 in a row.'
      : undefined,
  legend: { found: 'Caught fire this minute', lit: 'Burning' },
  *run({ grid }) {
    const at: (number | string)[][] = grid.map((row) => row.map((v) => (v === 2 ? 0 : '')));
    const walls = grid.flatMap((row, r) => row.flatMap((v, c) => (v === 0 ? [`${r},${c}`] : [])));
    let trees = grid.flat().filter((v) => v === 1).length;
    let front = grid.flatMap((row, r) => row.flatMap((v, c) => (v === 2 ? [[r, c]] : [])));
    let minutes = 0;
    const view = () => {
      const tones: Record<string, Tone> = {};
      for (const [r, row] of at.entries()) {
        for (const [c, minute] of row.entries()) {
          if (minute !== '') tones[`${r},${c}`] = minute === minutes ? 'found' : 'lit';
        }
      }
      return [
        {
          kind: 'grid' as const,
          label: 'minute in which each place catches fire',
          rows: at,
          tones,
          walls,
        },
        {
          kind: 'vars' as const,
          items: [
            ['minutes', minutes],
            ['trees left', trees],
          ] as [string, number][],
        },
      ];
    };
    yield {
      at: 'start',
      say:
        front.length === 1
          ? 'One place is burning. It goes into the queue.'
          : `${front.length || 'No'} places are burning. ${front.length ? 'All of them go into the queue, with minute 0.' : ''}`.trim(),
      view: view(),
    };
    while (front.length > 0 && trees > 0) {
      minutes++;
      const next: number[][] = [];
      for (const [r = 0, c = 0] of front) {
        for (const [nr, nc] of [
          [r, c + 1],
          [r + 1, c],
          [r, c - 1],
          [r - 1, c],
        ] as const) {
          const row = grid[nr];
          if (row?.[nc] !== 1) continue;
          row[nc] = 2;
          (at[nr] as (number | string)[])[nc] = minutes;
          trees--;
          next.push([nr, nc]);
        }
      }
      front = next;
      yield {
        at: 'spread',
        say: next.length
          ? `Minute ${minutes}: every burning place lights the trees next to it. That's ${next.length} more.`
          : `Minute ${minutes}: no tree stands next to a fire any more.`,
        view: view(),
      };
    }
    yield {
      at: 'end',
      say: trees
        ? `${trees} ${trees === 1 ? 'tree is' : 'trees are'} out of reach, so the answer is -1.`
        : `No tree is left. It took ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`,
      view: view(),
    };
    return trees ? -1 : minutes;
  },
});
