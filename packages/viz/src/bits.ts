import type { GridView, Tone } from './views';

/** The digits of `n` in base two, filled with zeros on the left. */
export const bitsOf = (n: number, width: number): string[] => [
  ...n.toString(2).padStart(width, '0'),
];

/** How many digits it takes to write each of the numbers. */
export const widthFor = (...numbers: number[]): number => Math.max(...numbers).toString(2).length;

/**
 * Numbers below each other, digit by digit, with the worth of each place on top. `tones` can colour
 * a place in one row, as `row,column`. Every 1 is lit unless it has another colour.
 */
export function bitRows(
  label: string,
  rows: [name: string, n: number][],
  width: number,
  tones: Record<string, Tone> = {},
): GridView {
  const digits = rows.map(([, n]) => bitsOf(n, width));
  const lit: Record<string, Tone> = {};
  for (const [r, row] of digits.entries())
    for (const [c, digit] of row.entries()) if (digit === '1') lit[`${r},${c}`] = 'lit';
  return {
    kind: 'grid',
    label,
    rows: digits,
    tones: { ...lit, ...tones },
    rowNames: rows.map(([name]) => name),
    columnNames: Array.from({ length: width }, (_, c) => 2 ** (width - 1 - c)),
  };
}
