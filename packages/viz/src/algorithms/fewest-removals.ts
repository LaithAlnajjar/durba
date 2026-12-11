import { defineAlgorithm } from '../define';
import type { View } from '../views';
import { refuseRanges, scaleOf } from './merge-intervals';

export const fewestRemovals = defineAlgorithm<{ intervals: number[][] }>({
  title: 'Keep whatever ends first',
  python: `
def fewest_removals(intervals: list[list[int]]) -> int:
    kept = 0
    free_from = float("-inf")
    for start, end in sorted(intervals, key=lambda r: r[1]):  # @sort
        if start >= free_from:  # @keep
            kept += 1  # @keep
            free_from = end  # @keep
        # otherwise it overlaps the last one we kept  # @drop
    return len(intervals) - kept  # @end
`,
  typescript: `
function fewestRemovals(intervals: number[][]): number {
  let kept = 0;
  let freeFrom = -Infinity;
  const byEnd = intervals.toSorted((a, b) => a[1] - b[1]); // @sort
  for (const [start, end] of byEnd) {
    if (start >= freeFrom) { // @keep
      kept++; // @keep
      freeFrom = end; // @keep
    } // otherwise it overlaps the last one we kept // @drop
  }
  return intervals.length - kept; // @end
}
`,
  call: { python: 'fewest_removals(intervals)', typescript: 'fewestRemovals(intervals)' },
  input: {
    intervals: [
      [1, 9],
      [2, 4],
      [3, 6],
      [4, 7],
      [6, 10],
      [8, 11],
    ],
  },
  alsoCheck: [
    { intervals: [] },
    {
      intervals: [
        [1, 2],
        [1, 2],
        [1, 2],
      ],
    },
    {
      intervals: [
        [1, 2],
        [2, 3],
      ],
    },
  ],
  refuse: ({ intervals }) => refuseRanges(intervals, 8),
  legend: { here: 'The range you look at', lit: 'Kept', out: 'Removed' },
  *run({ intervals }) {
    const sorted = intervals.toSorted((a, b) => (a[1] ?? 0) - (b[1] ?? 0)) as [number, number][];
    const scale = scaleOf(sorted);
    const kept = new Set<number>();
    let freeFrom = Number.NEGATIVE_INFINITY;
    const view = (seen: number, here = -1): View[] => [
      {
        kind: 'timeline',
        label: 'sorted by end',
        scale,
        spans: sorted.map(([from, to], line) => ({
          from,
          to,
          line,
          ...(line < seen && { tone: kept.has(line) ? ('lit' as const) : ('out' as const) }),
          ...(line === here && { tone: 'here' as const }),
        })),
        ...(freeFrom > Number.NEGATIVE_INFINITY && {
          moment: { at: freeFrom, name: `free from ${freeFrom}` },
        }),
      },
      { kind: 'vars', items: [['kept', kept.size]] },
    ];
    yield {
      at: 'sort',
      say: 'Sort the ranges by where they end.',
      view: view(0),
    };
    for (const [i, [start, end]] of sorted.entries()) {
      const fits = start >= freeFrom;
      const first = kept.size === 0;
      yield {
        at: fits ? 'keep' : 'drop',
        say: fits
          ? first
            ? `${start}–${end} ends first of all, so keep it.`
            : `${start}–${end} starts when we are free again. Keep it.`
          : `${start}–${end} starts before ${freeFrom}, so it overlaps. Remove it.`,
        view: view(i, i),
        row: {
          Range: `${start}–${end}`,
          'Free from': first ? '-∞' : freeFrom,
          Action: fits ? 'keep' : 'remove',
        },
      };
      if (fits) {
        kept.add(i);
        freeFrom = end;
      }
    }
    const removed = sorted.length - kept.size;
    yield {
      at: 'end',
      say: `We keep ${kept.size} of ${sorted.length}, so ${removed} must go.`,
      view: view(sorted.length),
    };
    return removed;
  },
});
