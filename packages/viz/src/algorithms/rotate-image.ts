import { defineAlgorithm } from '../define';
import type { GridView, Tone } from '../views';

export const rotateImage = defineAlgorithm<{ matrix: number[][] }>({
  title: 'Turn a square a quarter to the right',
  python: `
def rotate(matrix: list[list[int]]) -> None:
    n = len(matrix)  # @start
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]  # @swap
    for row in matrix:
        row.reverse()  # @reverse
`,
  typescript: `
function rotate(matrix: number[][]): void {
  const n = matrix.length; // @start
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {
      [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]]; // @swap
    }
  }
  for (const row of matrix) row.reverse(); // @reverse
}
`,
  call: { python: 'rotate(matrix) or matrix', typescript: '(rotate(matrix), matrix)' },
  input: {
    matrix: [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ],
  },
  alsoCheck: [
    { matrix: [[5]] },
    {
      matrix: [
        [1, 2],
        [3, 4],
      ],
    },
  ],
  refuse: ({ matrix }) =>
    matrix.length < 1 || matrix.length > 5 || matrix.some((row) => row.length !== matrix.length)
      ? 'Use a square of one to five rows.'
      : undefined,
  legend: { here: 'Just swapped', lit: 'Finished' },
  *run({ matrix }) {
    const n = matrix.length;
    const view = (tones: Record<string, Tone> = {}): [GridView] => [
      { kind: 'grid', label: 'matrix', rows: matrix, tones },
    ];
    const done: Record<string, Tone> = {};
    yield {
      at: 'start',
      say: 'First flip the square over its diagonal. Then reverse every row.',
      view: view(
        Object.fromEntries(matrix.map((_, i): [string, Tone] => [`${i},${i}`, 'waiting'])),
      ),
    };
    for (let r = 0; r < n; r++) {
      for (let c = r + 1; c < n; c++) {
        const a = matrix[r]?.[c] as number;
        const b = matrix[c]?.[r] as number;
        (matrix[r] as number[])[c] = b;
        (matrix[c] as number[])[r] = a;
        yield {
          at: 'swap',
          say: `Swap ${a} at row ${r}, column ${c} with ${b} at row ${c}, column ${r}.`,
          view: view({ ...done, [`${r},${c}`]: 'here', [`${c},${r}`]: 'here' }),
        };
      }
    }
    for (const [r, row] of matrix.entries()) {
      row.reverse();
      for (let c = 0; c < n; c++) done[`${r},${c}`] = 'lit';
      yield {
        at: 'reverse',
        say: `Reverse row ${r}. It now holds what was column ${r}, read from the bottom up.`,
        view: view(done),
        row: {
          Row: r,
          'After the flip': [...row].reverse().join(' '),
          'After reversing': row.join(' '),
        },
      };
    }
    return matrix;
  },
});
