import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const fewestWalls = defineAlgorithm<{ grid: number[][] }>({
  title: 'Free steps go to the front',
  python: `
from collections import deque

def fewest_walls(grid: list[list[int]]) -> int:
    rows, columns = len(grid), len(grid[0])
    best = {(0, 0): 0}  # @start
    queue = deque([(0, 0)])  # @start
    while queue:
        r, c = queue.popleft()  # @take
        for nr, nc in ((r, c + 1), (r + 1, c), (r, c - 1), (r - 1, c)):
            if not (0 <= nr < rows and 0 <= nc < columns):
                continue
            cost = best[r, c] + grid[nr][nc]
            if cost < best.get((nr, nc), float("inf")):
                best[nr, nc] = cost
                if grid[nr][nc] == 0:
                    queue.appendleft((nr, nc))  # @front
                else:
                    queue.append((nr, nc))  # @back
    return best[rows - 1, columns - 1]  # @end
`,
  typescript: `
function fewestWalls(grid: number[][]): number {
  const best = grid.map((row) => row.map(() => Infinity));
  best[0][0] = 0; // @start
  const queue = [[0, 0]]; // @start
  while (queue.length > 0) {
    const [r, c] = queue.shift()!; // @take
    for (const [nr, nc] of [[r, c + 1], [r + 1, c], [r, c - 1], [r - 1, c]]) {
      if (grid[nr]?.[nc] === undefined) continue;
      const cost = best[r][c] + grid[nr][nc];
      if (cost >= best[nr][nc]) continue;
      best[nr][nc] = cost;
      if (grid[nr][nc] === 0) queue.unshift([nr, nc]); // @front
      else queue.push([nr, nc]); // @back
    }
  }
  return best.at(-1)!.at(-1)!; // @end
}
`,
  call: { python: 'fewest_walls(grid)', typescript: 'fewestWalls(grid)' },
  input: {
    grid: [
      [0, 1, 0, 0],
      [0, 1, 1, 0],
      [0, 0, 1, 0],
    ],
  },
  alsoCheck: [
    { grid: [[0]] },
    { grid: [[0, 1, 1, 0]] },
    {
      grid: [
        [0, 0, 0],
        [1, 1, 0],
        [0, 0, 0],
      ],
    },
  ],
  refuse: ({ grid }) =>
    grid.length < 1 ||
    grid.length > 4 ||
    grid.some(
      (row) =>
        row.length !== grid[0]?.length ||
        row.length < 1 ||
        row.length > 6 ||
        row.some((v) => v !== 0 && v !== 1),
    )
      ? 'Use up to 4 equally long rows of 0 (free) and 1 (wall), with up to 6 in a row.'
      : undefined,
  legend: { here: 'Looking from here', found: 'Better way found', lit: 'Reached' },
  *run({ grid }) {
    const best: (number | string)[][] = grid.map((row) => row.map(() => ''));
    const queue: [number, number][] = [[0, 0]];
    const lit = () => {
      const tones: Record<string, Tone> = {};
      for (const [r, row] of best.entries())
        for (const [c, cost] of row.entries()) if (cost !== '') tones[`${r},${c}`] = 'lit';
      return tones;
    };
    const view = (tones: Record<string, Tone>) => [
      { kind: 'grid' as const, label: 'grid: 1 is a wall', rows: grid },
      { kind: 'grid' as const, label: 'walls broken on the way here', rows: best, tones },
      { kind: 'queue' as const, label: 'queue', items: queue.map(([r, c]) => `${r},${c}`) },
    ];
    (best[0] as number[])[0] = 0;
    yield { at: 'start', say: 'Start in the corner, with no wall broken.', view: view(lit()) };
    while (queue.length > 0) {
      const [r, c] = queue.shift() as [number, number];
      const free: string[] = [];
      const walls: string[] = [];
      for (const [nr, nc] of [
        [r, c + 1],
        [r + 1, c],
        [r, c - 1],
        [r - 1, c],
      ] as [number, number][]) {
        const step = grid[nr]?.[nc];
        if (step === undefined) continue;
        const cost = (best[r]?.[c] as number) + step;
        const old = best[nr]?.[nc];
        if (old !== '' && cost >= (old as number)) continue;
        (best[nr] as (number | string)[])[nc] = cost;
        if (step === 0) {
          queue.unshift([nr, nc]);
          free.push(`${nr},${nc}`);
        } else {
          queue.push([nr, nc]);
          walls.push(`${nr},${nc}`);
        }
      }
      const tones = lit();
      for (const key of [...free, ...walls]) tones[key] = 'found';
      tones[`${r},${c}`] = 'here';
      const names = (keys: string[]) => keys.map((k) => `(${k.replace(',', ', ')})`).join(' and ');
      yield {
        at: ['take', ...(free.length ? ['front'] : []), ...(walls.length ? ['back'] : [])],
        say: [
          `Take (${r}, ${c}) from the front.`,
          free.length ? `${names(free)} costs nothing: to the front.` : '',
          walls.length ? `${names(walls)} costs a wall: to the back.` : '',
          free.length + walls.length ? '' : 'Nothing gets better from here.',
        ]
          .filter(Boolean)
          .join(' '),
        view: view(tones),
      };
    }
    const answer = best.at(-1)?.at(-1) as number;
    yield {
      at: 'end',
      say: `The other corner can be reached by breaking ${answer} wall${answer === 1 ? '' : 's'}.`,
      view: view({ ...lit(), [`${grid.length - 1},${(grid[0]?.length ?? 1) - 1}`]: 'found' }),
    };
    return answer;
  },
});
