import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

interface Input {
  matrix: number[][];
  top: number;
  left: number;
  bottom: number;
  right: number;
}

export const blockSum = defineAlgorithm<Input>({
  title: 'Cut off the top, cut off the left, give the corner back',
  python: `
def block_sum(matrix: list[list[int]], top: int, left: int, bottom: int, right: int) -> int:
    rows, columns = len(matrix), len(matrix[0])
    prefix = [[0] * (columns + 1) for _ in range(rows + 1)]
    for r in range(rows):
        for c in range(columns):
            above, beside, corner = prefix[r][c + 1], prefix[r + 1][c], prefix[r][c]
            prefix[r + 1][c + 1] = matrix[r][c] + above + beside - corner
    total = prefix[bottom + 1][right + 1]  # @all
    total -= prefix[top][right + 1]  # @top
    total -= prefix[bottom + 1][left]  # @left
    total += prefix[top][left]  # @corner
    return total  # @end
`,
  typescript: `
function blockSum(
  matrix: number[][], top: number, left: number, bottom: number, right: number,
): number {
  const [rows, columns] = [matrix.length, matrix[0].length];
  const prefix = Array.from({ length: rows + 1 }, () => Array<number>(columns + 1).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      prefix[r + 1][c + 1] = matrix[r][c] + prefix[r][c + 1] + prefix[r + 1][c] - prefix[r][c];
    }
  }
  let total = prefix[bottom + 1][right + 1]; // @all
  total -= prefix[top][right + 1]; // @top
  total -= prefix[bottom + 1][left]; // @left
  total += prefix[top][left]; // @corner
  return total; // @end
}
`,
  call: {
    python: 'block_sum(matrix, top, left, bottom, right)',
    typescript: 'blockSum(matrix, top, left, bottom, right)',
  },
  input: {
    matrix: [
      [3, 1, 2, 4],
      [2, 5, 1, 3],
      [1, 2, 6, 1],
      [4, 1, 3, 2],
    ],
    top: 1,
    left: 1,
    bottom: 2,
    right: 2,
  },
  alsoCheck: [
    { matrix: [[7]], top: 0, left: 0, bottom: 0, right: 0 },
    {
      matrix: [
        [1, 2, 3],
        [4, 5, 6],
      ],
      top: 0,
      left: 1,
      bottom: 1,
      right: 2,
    },
  ],
  refuse: ({ matrix, top, left, bottom, right }) => {
    const columns = matrix[0]?.length ?? 0;
    if (matrix.length > 6 || columns > 6 || columns === 0) return 'Use up to six rows and columns.';
    if (matrix.some((r) => r.length !== columns)) return 'Every row needs the same length.';
    return top < 0 ||
      left < 0 ||
      bottom < top ||
      right < left ||
      bottom >= matrix.length ||
      right >= columns
      ? 'The block has to lie inside the grid.'
      : undefined;
  },
  legend: {
    lit: 'Counted once',
    waiting: 'Taken away twice',
    out: 'Taken away',
    found: 'The block',
  },
  *run({ matrix, top, left, bottom, right }) {
    const rectangle = (toRow: number, toColumn: number) =>
      matrix
        .slice(0, toRow + 1)
        .reduce((sum, r) => sum + r.slice(0, toColumn + 1).reduce((a, b) => a + b, 0), 0);
    let total = rectangle(bottom, right);
    const view = (tone: (r: number, c: number) => Tone) => {
      const tones: Record<string, Tone> = {};
      for (let r = 0; r <= bottom; r++)
        for (let c = 0; c <= right; c++) tones[`${r},${c}`] = tone(r, c);
      return [
        { kind: 'grid' as const, label: 'matrix', rows: matrix, tones },
        { kind: 'vars' as const, items: [['total', total]] as [string, number][] },
      ];
    };
    yield {
      at: 'all',
      say: `Take everything from the top left corner to the end of the block: ${total}.`,
      view: view(() => 'lit'),
    };
    const above = rectangle(top - 1, right);
    total -= above;
    yield {
      at: 'top',
      say: `Take away the rows above the block: ${above}.`,
      view: view((r) => (r < top ? 'out' : 'lit')),
    };
    const beside = rectangle(bottom, left - 1);
    total -= beside;
    yield {
      at: 'left',
      say: `Take away the columns left of it: ${beside}. The corner has now been taken away twice.`,
      view: view((r, c) => (r < top && c < left ? 'waiting' : r < top || c < left ? 'out' : 'lit')),
    };
    const corner = rectangle(top - 1, left - 1);
    total += corner;
    yield {
      at: 'corner',
      say: `Give the corner back once: ${corner}.`,
      view: view((r, c) => (r < top || c < left ? 'out' : 'lit')),
    };
    yield {
      at: 'end',
      say: `The block adds up to ${total}.`,
      view: view((r, c) => (r < top || c < left ? 'out' : 'found')),
    };
    return total;
  },
});
