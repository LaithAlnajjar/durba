import { defineAlgorithm } from '../define';
import type { Span, Tone, View } from '../views';

type Range = [number, number];

export const mergeIntervals = defineAlgorithm<{ intervals: number[][] }>({
  title: 'Sort by start, then extend or begin anew',
  python: `
def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    merged: list[list[int]] = []
    for start, end in sorted(intervals):  # @sort
        if merged and start <= merged[-1][1]:  # @extend
            merged[-1][1] = max(merged[-1][1], end)  # @extend
        else:
            merged.append([start, end])  # @new
    return merged  # @end
`,
  typescript: `
function mergeIntervals(intervals: number[][]): number[][] {
  const merged: number[][] = [];
  const sorted = intervals.toSorted((a, b) => a[0] - b[0]); // @sort
  for (const [start, end] of sorted) {
    const last = merged.at(-1);
    if (last && start <= last[1]) { // @extend
      last[1] = Math.max(last[1], end); // @extend
    } else {
      merged.push([start, end]); // @new
    }
  }
  return merged; // @end
}
`,
  call: { python: 'merge_intervals(intervals)', typescript: 'mergeIntervals(intervals)' },
  input: {
    intervals: [
      [7, 9],
      [1, 5],
      [4, 6],
      [2, 4],
      [8, 11],
    ],
  },
  alsoCheck: [
    { intervals: [[5, 7]] },
    { intervals: [] },
    {
      intervals: [
        [1, 10],
        [2, 3],
        [11, 12],
      ],
    },
  ],
  refuse: ({ intervals }) => refuseRanges(intervals, 8),
  legend: { here: 'The range you look at', lit: 'Merged so far', out: 'Already used' },
  *run({ intervals }) {
    const sorted = intervals.toSorted((a, b) => (a[0] ?? 0) - (b[0] ?? 0)) as Range[];
    const merged: Range[] = [];
    const scale = scaleOf(sorted);
    const view = (current: number, tone?: Tone): View[] => [
      {
        kind: 'timeline',
        label: 'sorted by start',
        scale,
        spans: sorted.map(
          ([from, to], line): Span => ({
            from,
            to,
            line,
            ...(line === current && { tone: 'here' }),
            ...(line < current && { tone: 'out' }),
          }),
        ),
      },
      {
        kind: 'timeline',
        label: 'merged',
        scale,
        spans: merged.map(
          ([from, to], i): Span => ({
            from,
            to,
            line: 0,
            tone: tone && i === merged.length - 1 ? tone : 'lit',
          }),
        ),
      },
    ];
    yield {
      at: 'sort',
      say: 'Sort the ranges by where they start. Now overlapping ones are neighbours.',
      view: view(-1),
    };
    for (const [i, [start, end]] of sorted.entries()) {
      const last = merged.at(-1);
      if (last && start <= last[1]) {
        const before = last[1];
        last[1] = Math.max(before, end);
        yield {
          at: 'extend',
          say:
            end > before
              ? `${start} is not after ${before}, so they overlap. The end moves to ${end}.`
              : `${start}–${end} lies completely inside. The end stays at ${before}.`,
          view: view(i, 'found'),
          row: {
            Range: `${start}–${end}`,
            'Last end': before,
            Action: 'extend',
            Merged: show(merged),
          },
        };
      } else {
        merged.push([start, end]);
        yield {
          at: 'new',
          say: last
            ? `${start} is after ${last[1]}. That leaves a gap, so a new range begins.`
            : `The first range, ${start}–${end}, begins the result.`,
          view: view(i, 'found'),
          row: {
            Range: `${start}–${end}`,
            'Last end': last?.[1] ?? null,
            Action: 'new',
            Merged: show(merged),
          },
        };
      }
    }
    yield {
      at: 'end',
      say: `${sorted.length} ranges became ${merged.length}.`,
      view: view(sorted.length),
    };
    return merged;
  },
});

const show = (ranges: Range[]) => ranges.map(([a, b]) => `${a}–${b}`).join(', ');

/** One unit of room on the left, so the first start is easy to read. */
export function scaleOf(ranges: number[][]): { from: number; to: number } {
  const times = ranges.flat();
  if (times.length === 0) return { from: 0, to: 10 };
  return { from: Math.min(...times) - 1, to: Math.max(...times) + 1 };
}

export function refuseRanges(ranges: number[][], most: number): string | undefined {
  if (ranges.length > most) return `Use at most ${most} ranges.`;
  const good = ranges.every(
    ([a, b, ...rest]) => a !== undefined && b !== undefined && a < b && rest.length === 0,
  );
  return good ? undefined : 'Each range needs a start and a later end, such as [2, 5].';
}
