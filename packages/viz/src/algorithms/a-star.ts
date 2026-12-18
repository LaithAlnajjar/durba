import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

const DIRS: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export const aStar = defineAlgorithm<{ grid: number[][] }>({
  title: 'Steer the heap towards the goal with g + h',
  python: `
from heapq import heappop, heappush

def a_star(grid: list[list[int]]) -> int:
    rows, cols = len(grid), len(grid[0])
    goal = (rows - 1, cols - 1)
    if grid[0][0] == 1 or grid[goal[0]][goal[1]] == 1:
        return -1  # @blocked

    def h(r: int, c: int) -> int:
        return abs(r - goal[0]) + abs(c - goal[1])

    best: dict[tuple[int, int], int] = {(0, 0): 0}  # @start
    heap: list[tuple[int, int, int, int]] = [(h(0, 0), 0, 0, 0)]  # @start
    while heap:
        _, g, r, c = heappop(heap)  # @take
        if g > best[(r, c)]:
            continue  # @old
        if (r, c) == goal:
            return g  # @goal
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if not (0 <= nr < rows and 0 <= nc < cols) or grid[nr][nc] == 1:
                continue
            ng = g + 1
            if ng < best.get((nr, nc), rows * cols + 1):
                best[(nr, nc)] = ng  # @push
                heappush(heap, (ng + h(nr, nc), ng, nr, nc))  # @push
    return -1  # @end
`,
  typescript: `
function aStar(grid: number[][]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  const gr = rows - 1;
  const gc = cols - 1;
  if (grid[0][0] === 1 || grid[gr][gc] === 1) return -1; // @blocked

  const h = (r: number, c: number) => Math.abs(r - gr) + Math.abs(c - gc);
  const best = grid.map((row) => row.map(() => Infinity));
  best[0][0] = 0; // @start
  const heap = new Heap<[number, number, number, number]>(
    (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]),
  );
  heap.push([h(0, 0), 0, 0, 0]); // @start

  while (heap.size > 0) {
    const [, g, r, c] = heap.pop()!; // @take
    if (g > best[r][c]) continue; // @old
    if (r === gr && c === gc) return g; // @goal
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] === 1) continue;
      const ng = g + 1;
      if (ng >= best[nr][nc]) continue;
      best[nr][nc] = ng; // @push
      heap.push([ng + h(nr, nc), ng, nr, nc]); // @push
    }
  }
  return -1; // @end
}
`,
  call: { python: 'a_star(grid)', typescript: 'aStar(grid)' },
  input: {
    grid: [
      [0, 0, 0, 0],
      [1, 1, 0, 1],
      [0, 0, 0, 0],
      [0, 1, 1, 0],
    ],
  },
  alsoCheck: [
    { grid: [[0]] },
    {
      grid: [
        [0, 1],
        [1, 0],
      ],
    },
    {
      grid: [
        [0, 1, 0],
        [0, 1, 0],
        [0, 0, 0],
      ],
    },
    {
      grid: [
        [0, 0, 0],
        [0, 1, 1],
        [0, 0, 0],
      ],
    },
  ],
  refuse: ({ grid }) =>
    grid.length < 1 ||
    grid.length > 5 ||
    grid.some(
      (row) =>
        row.length !== grid[0]?.length ||
        row.length < 1 ||
        row.length > 6 ||
        row.some((v) => v !== 0 && v !== 1),
    )
      ? 'Use up to 5 equally long rows of 0 (open) and 1 (wall), with up to 6 cells per row.'
      : undefined,
  legend: {
    here: 'Expanded now',
    found: 'Updated / shortest path',
    waiting: 'In the heap',
    lit: 'Expanded',
  },
  *run({ grid }) {
    const rows = grid.length;
    const cols = grid[0]?.length ?? 0;
    const gr = rows - 1;
    const gc = cols - 1;
    const h = (r: number, c: number) => Math.abs(r - gr) + Math.abs(c - gc);
    const walls: string[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r]?.[c] === 1) walls.push(`${r},${c}`);
      }
    }

    const best: number[][] = grid.map((row) => row.map(() => Infinity));
    const labels: Value[][] = grid.map((row, r) =>
      row.map((v, c) => (v === 1 ? '' : r === gr && c === gc ? 'G' : '')),
    );
    const parent = new Map<string, string | null>();
    const tones: Record<string, Tone> = {};
    const heap: [f: number, g: number, r: number, c: number][] = [];

    const sortHeap = () =>
      heap.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3]);

    const view = () => [
      {
        kind: 'grid' as const,
        label: 'grid: g+h (walls shaded)',
        rows: labels,
        walls,
        tones: { ...tones },
      },
      {
        kind: 'queue' as const,
        label: 'heap: f (g+h) → (r, c), smallest f first',
        items: heap.map(([f, g, r, c]) => `${f} (${g}+${f - g})→(${r},${c})`),
      },
    ];

    if (grid[0]?.[0] === 1 || grid[gr]?.[gc] === 1) {
      yield {
        at: 'blocked',
        say: 'The start or the goal is a wall, so no path exists.',
        view: view(),
      };
      return -1;
    }

    (best[0] as number[])[0] = 0;
    parent.set('0,0', null);
    const h0 = h(0, 0);
    (labels[0] as Value[])[0] = `0+${h0}`;
    tones['0,0'] = 'waiting';
    heap.push([h0, 0, 0, 0]);
    yield {
      at: 'start',
      say: `Start at (0, 0): g = 0 and Manhattan distance h = ${h0}, so f = ${h0}.`,
      view: view(),
    };

    while (heap.length > 0) {
      sortHeap();
      const [f, g, r, c] = heap.shift() as [number, number, number, number];
      for (const k of Object.keys(tones)) {
        if (tones[k] === 'found') tones[k] = 'waiting';
        if (tones[k] === 'here') tones[k] = 'lit';
      }
      if (g > (best[r]?.[c] ?? Infinity)) {
        yield {
          at: ['take', 'old'],
          say: `Pop (${r}, ${c}) with g = ${g}. That is stale: we already have g = ${best[r]?.[c]}. Skip it.`,
          view: view(),
        };
        continue;
      }

      if (r === gr && c === gc) {
        let cur: string | null = `${gr},${gc}`;
        while (cur !== null) {
          tones[cur] = 'found';
          cur = parent.get(cur) ?? null;
        }
        yield {
          at: ['take', 'goal'],
          say: `Pop the goal (${gr}, ${gc}) with f = g = ${g}. Because h never overestimates, this path is optimal.`,
          view: view(),
          row: { Cell: `(${r}, ${c})`, g, h: 0, 'f = g + h': g },
        };
        return g;
      }

      tones[`${r},${c}`] = 'here';
      const pushed: string[] = [];
      for (const [dr, dc] of DIRS) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr]?.[nc] === 1) continue;
        const ng = g + 1;
        if (ng >= (best[nr]?.[nc] ?? Infinity)) continue;
        (best[nr] as number[])[nc] = ng;
        parent.set(`${nr},${nc}`, `${r},${c}`);
        const nh = h(nr, nc);
        const nf = ng + nh;
        (labels[nr] as Value[])[nc] = `${ng}+${nh}`;
        tones[`${nr},${nc}`] = 'found';
        heap.push([nf, ng, nr, nc]);
        pushed.push(`(${nr}, ${nc}) with f = ${nf}`);
      }
      sortHeap();
      yield {
        at: pushed.length > 0 ? ['take', 'push'] : 'take',
        say:
          pushed.length > 0
            ? `Pop (${r}, ${c}) at f = ${f} (g = ${g}, h = ${f - g}). Push ${pushed.join(' and ')}.`
            : `Pop (${r}, ${c}) at f = ${f}. No neighbour improves from here.`,
        view: view(),
        row: { Cell: `(${r}, ${c})`, g, h: f - g, 'f = g + h': f },
      };
    }

    for (const k of Object.keys(tones)) {
      if (tones[k] === 'here') tones[k] = 'lit';
    }
    yield {
      at: 'end',
      say: 'The heap is empty before reaching the goal, so it is unreachable.',
      view: view(),
    };
    return -1;
  },
});
