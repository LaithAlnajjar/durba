import { defineAlgorithm, type Step } from '../define';
import type { Tone } from '../views';

export const spiralOrder = defineAlgorithm<{ matrix: number[][] }>({
  title: 'Walk around, then step inside',
  python: `
def spiral_order(matrix: list[list[int]]) -> list[int]:
    top, bottom = 0, len(matrix) - 1  # @start
    left, right = 0, len(matrix[0]) - 1  # @start
    order: list[int] = []
    while top <= bottom and left <= right:
        for c in range(left, right + 1):  # @top
            order.append(matrix[top][c])  # @top
        top += 1  # @top
        for r in range(top, bottom + 1):  # @right
            order.append(matrix[r][right])  # @right
        right -= 1  # @right
        if top <= bottom:  # @bottom
            for c in range(right, left - 1, -1):  # @bottom
                order.append(matrix[bottom][c])  # @bottom
            bottom -= 1  # @bottom
        if left <= right:  # @left
            for r in range(bottom, top - 1, -1):  # @left
                order.append(matrix[r][left])  # @left
            left += 1  # @left
    return order  # @end
`,
  typescript: `
function spiralOrder(matrix: number[][]): number[] {
  let [top, bottom] = [0, matrix.length - 1]; // @start
  let [left, right] = [0, matrix[0].length - 1]; // @start
  const order: number[] = [];
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) order.push(matrix[top][c]); // @top
    top++; // @top
    for (let r = top; r <= bottom; r++) order.push(matrix[r][right]); // @right
    right--; // @right
    if (top <= bottom) { // @bottom
      for (let c = right; c >= left; c--) order.push(matrix[bottom][c]); // @bottom
      bottom--; // @bottom
    }
    if (left <= right) { // @left
      for (let r = bottom; r >= top; r--) order.push(matrix[r][left]); // @left
      left++; // @left
    }
  }
  return order; // @end
}
`,
  call: { python: 'spiral_order(matrix)', typescript: 'spiralOrder(matrix)' },
  input: {
    matrix: [
      [1, 2, 3, 4],
      [5, 6, 7, 8],
      [9, 10, 11, 12],
    ],
  },
  alsoCheck: [
    { matrix: [[7]] },
    { matrix: [[1, 2, 3]] },
    { matrix: [[1], [2], [3]] },
    {
      matrix: [
        [1, 2],
        [3, 4],
      ],
    },
  ],
  refuse: ({ matrix }) => {
    const width = matrix[0]?.length ?? 0;
    return matrix.length < 1 ||
      matrix.length > 6 ||
      width < 1 ||
      width > 6 ||
      matrix.some((row) => row.length !== width)
      ? 'Use one to six rows, all with the same one to six columns.'
      : undefined;
  },
  legend: { here: 'This side', lit: 'Already read' },
  *run({ matrix }) {
    let [top, bottom] = [0, matrix.length - 1];
    let [left, right] = [0, (matrix[0] as number[]).length - 1];
    const order: number[] = [];
    const tones: Record<string, Tone> = {};

    const view = () => [
      { kind: 'grid' as const, label: 'matrix', rows: matrix, tones },
      {
        kind: 'vars' as const,
        items: [
          ['top', top],
          ['bottom', bottom],
          ['left', left],
          ['right', right],
        ] as [string, number][],
      },
    ];
    function side(at: string, name: string, cells: [number, number][], after: () => void): Step {
      for (const key of Object.keys(tones)) tones[key] = 'lit';
      for (const [r, c] of cells) tones[`${r},${c}`] = 'here';
      const values = cells.map(([r, c]) => matrix[r]?.[c] as number);
      order.push(...values);
      after();
      const walls = `top ${top}, bottom ${bottom}, left ${left}, right ${right}`;
      return {
        at,
        say:
          values.length > 0
            ? `Read the ${name}: ${values.join(', ')}. Then move that wall in.`
            : `The ${name} has nothing left to read. Move that wall in.`,
        view: view(),
        row: { Side: name, Read: values.join(', ') || 'nothing', 'Walls after': walls },
      };
    }
    const span = (from: number, to: number) =>
      Array.from({ length: Math.max(0, Math.abs(to - from) + 1) }, (_, i) =>
        from <= to ? from + i : from - i,
      );

    yield {
      at: 'start',
      say: 'Four walls mark the part that has not been read yet.',
      view: view(),
    };
    while (top <= bottom && left <= right) {
      const t = top;
      yield side(
        'top',
        'top row',
        span(left, right).map((c) => [t, c]),
        () => top++,
      );
      const r = right;
      const down = top <= bottom ? span(top, bottom) : [];
      yield side(
        'right',
        'right column',
        down.map((x) => [x, r]),
        () => right--,
      );
      if (top <= bottom) {
        const b = bottom;
        const back = left <= right ? span(right, left) : [];
        yield side(
          'bottom',
          'bottom row',
          back.map((c) => [b, c]),
          () => bottom--,
        );
      }
      if (left <= right) {
        const l = left;
        const up = top <= bottom ? span(bottom, top) : [];
        yield side(
          'left',
          'left column',
          up.map((x) => [x, l]),
          () => left++,
        );
      }
    }
    for (const key of Object.keys(tones)) tones[key] = 'lit';
    yield {
      at: 'end',
      say: 'The walls have crossed, so every cell has been read once.',
      view: view(),
    };
    return order;
  },
});
