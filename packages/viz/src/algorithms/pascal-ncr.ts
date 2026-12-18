import { defineAlgorithm } from '../define';
import type { Pointer, Tone, Value } from '../views';

export const pascalNcr = defineAlgorithm<{ n: number; k: number }>({
  title: 'Update one row backwards to sum the two entries above',
  python: `
def ncr_pascal(n: int, k: int) -> int:
    if k < 0 or k > n:
        return 0  # @out
    k = min(k, n - k)  # @start
    row = [1] + [0] * k  # @start
    for i in range(1, n + 1):
        for j in range(min(i, k), 0, -1):
            row[j] += row[j - 1]  # @add
    return row[k]  # @end
`,
  typescript: `
function ncrPascal(n: number, k: number): number {
  if (k < 0 || k > n) return 0; // @out
  k = Math.min(k, n - k); // @start
  const row = [1, ...new Array<number>(k).fill(0)]; // @start
  for (let i = 1; i <= n; i++) {
    for (let j = Math.min(i, k); j > 0; j--) {
      row[j] += row[j - 1]; // @add
    }
  }
  return row[k]; // @end
}
`,
  call: { python: 'ncr_pascal(n, k)', typescript: 'ncrPascal(n, k)' },
  input: { n: 5, k: 3 },
  alsoCheck: [
    { n: 5, k: 2 },
    { n: 6, k: 0 },
    { n: 6, k: 6 },
    { n: 6, k: 7 },
    { n: 0, k: 0 },
  ],
  refuse: ({ n, k }) =>
    !Number.isInteger(n) || !Number.isInteger(k) || n < 0 || n > 8 || k < -1 || k > 9
      ? 'Use whole numbers with n from 0 to 8 and k from -1 to 9.'
      : undefined,
  legend: {
    here: 'Updated now',
    waiting: 'Summed from previous row',
    lit: 'Filled',
    found: 'Final answer',
  },
  *run({ n, k }) {
    if (k < 0 || k > n) {
      yield {
        at: 'out',
        say: `You cannot choose ${k} items from ${n}, so C(${n}, ${k}) = 0.`,
        view: [
          { kind: 'grid' as const, label: "Pascal's triangle", rows: [['']] },
          { kind: 'row' as const, label: 'rolling row', values: [] },
          {
            kind: 'vars' as const,
            items: [
              ['n', n],
              ['k', k],
              ['answer', 0],
            ] as [string, Value][],
          },
        ],
      };
      return 0;
    }

    const effK = Math.min(k, n - k);
    const flipped = effK !== k;
    const row = [1, ...new Array<number>(effK).fill(0)];
    const grid: Value[][] = Array.from({ length: n + 1 }, () =>
      new Array<Value>(effK + 1).fill(''),
    );
    (grid[0] as Value[])[0] = 1;

    const filledTones = (): Record<string, Tone> => {
      const tones: Record<string, Tone> = {};
      for (const [r, line] of grid.entries()) {
        for (const [c, val] of line.entries()) {
          if (val !== '') tones[`${r},${c}`] = 'lit';
        }
      }
      return tones;
    };

    const rowNames = Array.from({ length: n + 1 }, (_, i) => i);
    const columnNames = Array.from({ length: effK + 1 }, (_, j) => j);

    const view = (
      gridTones: Record<string, Tone>,
      rowTones: Record<number, Tone>,
      pointers: Pointer[],
      iVal: Value,
      jVal: Value,
    ) => [
      {
        kind: 'grid' as const,
        label: `Pascal's triangle (columns 0..${effK})`,
        rows: grid,
        tones: gridTones,
        rowNames,
        columnNames,
      },
      {
        kind: 'row' as const,
        label: 'rolling row (updated right to left)',
        values: [...row],
        tones: rowTones,
        pointers,
      },
      {
        kind: 'vars' as const,
        items: [
          ['i', iVal],
          ['j', jVal],
          [`C(${n}, ${k})`, row[effK] ?? 0],
        ] as [string, Value][],
      },
    ];

    yield {
      at: 'start',
      say: flipped
        ? `By symmetry, C(${n}, ${k}) = C(${n}, ${effK}), so shrink k to ${effK}. Start row 0 with [1${effK > 0 ? `, ${new Array(effK).fill(0).join(', ')}` : ''}].`
        : `Start row 0 with C(0, 0) = 1. Each later row updates j backwards so row[j − 1] still holds the previous row.`,
      view: view({ ...filledTones(), '0,0': 'here' }, { 0: 'here' }, [], 0, '-'),
    };

    for (let i = 1; i <= n; i++) {
      (grid[i] as Value[])[0] = 1;
      for (let j = Math.min(i, effK); j > 0; j--) {
        const leftPrev = row[j - 1] as number;
        const abovePrev = row[j] as number;
        const sum = abovePrev + leftPrev;
        row[j] = sum;
        (grid[i] as Value[])[j] = sum;
        const gTones = filledTones();
        gTones[`${i - 1},${j - 1}`] = 'waiting';
        if (j <= i - 1) gTones[`${i - 1},${j}`] = 'waiting';
        gTones[`${i},${j}`] = 'here';
        yield {
          at: 'add',
          say: `Row ${i}, col ${j}: add previous row[${j - 1}] (${leftPrev}) + row[${j}] (${abovePrev}) = ${sum}.`,
          view: view(gTones, { [j - 1]: 'waiting', [j]: 'here' }, [{ name: 'j', at: j }], i, j),
          row: {
            Row: i,
            Col: j,
            'Previous (j−1, j)': `${leftPrev}, ${abovePrev}`,
            'New row[j]': sum,
          },
        };
      }
    }

    const answer = row[effK] as number;
    const endGridTones = filledTones();
    endGridTones[`${n},${effK}`] = 'found';
    yield {
      at: 'end',
      say: `Finished row ${n}. C(${n}, ${k}) = row[${effK}] = ${answer}.`,
      view: view(endGridTones, { [effK]: 'found' }, [{ name: 'k', at: effK }], n, effK),
    };
    return answer;
  },
});
