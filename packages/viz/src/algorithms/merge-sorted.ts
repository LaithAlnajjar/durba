import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const mergeSorted = defineAlgorithm<{ left: number[]; right: number[] }>({
  title: 'Merging two sorted lists',
  python: `
def merge(left: list[int], right: list[int]) -> list[int]:
    merged: list[int] = []
    i = j = 0  # @start
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:  # @left, right
            merged.append(left[i])  # @left
            i += 1  # @left
        else:
            merged.append(right[j])  # @right
            j += 1  # @right
    return merged + left[i:] + right[j:]  # @rest
`,
  typescript: `
function merge(left: number[], right: number[]): number[] {
  const merged: number[] = [];
  let i = 0; // @start
  let j = 0; // @start
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) merged.push(left[i++]); // @left
    else merged.push(right[j++]); // @right
  }
  return [...merged, ...left.slice(i), ...right.slice(j)]; // @rest
}
`,
  call: { python: 'merge(left, right)', typescript: 'merge(left, right)' },
  input: { left: [2, 5, 9], right: [1, 5, 6, 8] },
  alsoCheck: [
    { left: [], right: [1, 2] },
    { left: [3], right: [] },
    { left: [1, 2], right: [7, 8] },
  ],
  refuse: ({ left, right }) => {
    const sorted = (a: number[]) => a.every((n, i) => i === 0 || (a[i - 1] as number) <= n);
    if (!sorted(left) || !sorted(right)) return 'Both lists must already be sorted.';
    return left.length + right.length > 14 ? 'Use up to fourteen numbers in total.' : undefined;
  },
  legend: { here: 'The two in front', lit: 'Already merged' },
  *run({ left, right }) {
    const merged: number[] = [];
    let i = 0;
    let j = 0;
    const tones = (length: number, at: number) => {
      const t: Record<number, Tone> = {};
      for (let k = 0; k < Math.min(at, length); k++) t[k] = 'out';
      if (at < length) t[at] = 'here';
      return t;
    };
    const view = () => [
      { kind: 'row' as const, label: 'left', values: left, tones: tones(left.length, i) },
      { kind: 'row' as const, label: 'right', values: right, tones: tones(right.length, j) },
      {
        kind: 'row' as const,
        label: 'merged',
        values: [...merged, ...Array<null>(left.length + right.length - merged.length).fill(null)],
        tones: Object.fromEntries(merged.map((_, k): [number, Tone] => [k, 'lit'])),
      },
    ];
    yield {
      at: 'start',
      say: 'Look only at the front of each list. The smallest number left must be one of those two.',
      view: view(),
    };
    while (i < left.length && j < right.length) {
      const a = left[i] as number;
      const b = right[j] as number;
      const fromLeft = a <= b;
      if (fromLeft) i++;
      else j++;
      merged.push(fromLeft ? a : b);
      yield {
        at: fromLeft ? 'left' : 'right',
        say:
          a === b
            ? `Both are ${a}. Take the one from the left list first.`
            : `Compare ${a} and ${b}. Take ${fromLeft ? a : b} from the ${fromLeft ? 'left' : 'right'} list.`,
        view: view(),
        row: {
          'Front of left': a,
          'Front of right': b,
          Take: fromLeft ? a : b,
          merged: merged.join(', '),
        },
      };
    }
    const rest = [...left.slice(i), ...right.slice(j)];
    merged.push(...rest);
    i = left.length;
    j = right.length;
    yield {
      at: 'rest',
      say:
        rest.length > 0
          ? `One list is empty. What is left (${rest.join(', ')}) is already sorted, so add it as it is.`
          : 'Both lists are empty, so the merge is done.',
      view: view(),
    };
    return merged;
  },
});
