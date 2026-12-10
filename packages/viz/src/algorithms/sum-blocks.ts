import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

const lowest = (i: number) => i & -i;

export const sumBlocks = defineAlgorithm<{
  nums: number[];
  position: number;
  change: number;
  count: number;
}>({
  title: 'A sum from a few blocks',
  python: `
def sum_after_change(nums: list[int], position: int, change: int, count: int) -> int:
    n = len(nums)
    blocks = [0] * (n + 1)

    def add(i: int, amount: int) -> None:
        while i <= n:
            blocks[i] += amount  # @add
            i += i & -i  # @add

    def total(i: int) -> int:
        """The sum of the first i numbers."""
        result = 0
        while i > 0:
            result += blocks[i]  # @take
            i -= i & -i  # @take
        return result

    for i, n_i in enumerate(nums, start=1):
        add(i, n_i)  # @build
    add(position, change)
    return total(count)  # @end
`,
  typescript: `
function sumAfterChange(nums: number[], position: number, change: number, count: number): number {
  const n = nums.length;
  const blocks = new Array<number>(n + 1).fill(0);

  function add(i: number, amount: number): void {
    for (; i <= n; i += i & -i) blocks[i] += amount; // @add
  }

  // the sum of the first i numbers
  function total(i: number): number {
    let result = 0;
    for (; i > 0; i -= i & -i) result += blocks[i]; // @take
    return result;
  }

  nums.forEach((value, i) => add(i + 1, value)); // @build
  add(position, change);
  return total(count); // @end
}
`,
  call: {
    python: 'sum_after_change(nums, position, change, count)',
    typescript: 'sumAfterChange(nums, position, change, count)',
  },
  input: { nums: [3, 1, 4, 2, 5, 1, 2], position: 3, change: 2, count: 7 },
  alsoCheck: [
    { nums: [5], position: 1, change: -2, count: 1 },
    { nums: [1, 2, 3, 4, 5], position: 5, change: 10, count: 4 },
    { nums: [1, 2, 3], position: 1, change: 1, count: 0 },
  ],
  refuse: ({ nums, position, count }) =>
    nums.length < 1 || nums.length > 8
      ? 'Use 1 to 8 numbers.'
      : !Number.isInteger(position) || position < 1 || position > nums.length
        ? 'The position counts from 1, and has to be inside the list.'
        : !Number.isInteger(count) || count < 0 || count > nums.length
          ? 'The count can’t be larger than the list.'
          : undefined,
  legend: { here: 'Here', lit: 'Counted', waiting: 'What this block covers', found: 'The answer' },
  *run({ nums, position, change, count }) {
    const n = nums.length;
    const values = [...nums];
    const blocks: number[] = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      for (let j = i; j <= n; j += lowest(j))
        blocks[j] = (blocks[j] as number) + (values[i - 1] as number);
    }
    // Each block stands under the numbers it covers, so its size can be seen.
    const levels: number[] = [];
    for (let size = 1; size <= n; size *= 2) levels.push(size);
    const view = (numberTones: Record<number, Tone>, blockTones: Record<number, Tone>) => {
      const rows: Value[][] = [values];
      const tones: Record<string, Tone> = {};
      for (const [i, tone] of Object.entries(numberTones)) tones[`0,${Number(i) - 1}`] = tone;
      for (const [r, size] of levels.entries()) {
        rows.push(
          Array.from({ length: n }, (_, c) =>
            lowest(c + 1) === size ? (blocks[c + 1] as number) : '',
          ),
        );
        for (let i = size; i <= n; i += 2 * size) {
          const tone = blockTones[i];
          if (!tone) continue;
          for (let c = i - size + 1; c < i; c++) tones[`${r + 1},${c - 1}`] = 'waiting';
          tones[`${r + 1},${i - 1}`] = tone;
        }
      }
      return {
        kind: 'grid' as const,
        label: 'the numbers, and the blocks by size',
        rows,
        tones,
        rowNames: ['', ...levels.map(String)],
        columnNames: Array.from({ length: n }, (_, c) => c + 1),
      };
    };
    const vars = (result: Value) => ({
      kind: 'vars' as const,
      items: [['result', result]] as [string, Value][],
    });
    yield {
      at: 'build',
      say: 'Each block ends under its position, and holds the sum of the numbers it covers.',
      view: [view({}, {}), vars('–')],
    };
    values[position - 1] = (values[position - 1] as number) + change;
    const changed: Record<number, Tone> = {};
    for (let i = position; i <= n; i += lowest(i)) {
      blocks[i] = (blocks[i] as number) + change;
      yield {
        at: 'add',
        say: `${i === position ? `Position ${position} changes by ${change}. ` : ''}Block ${i} covers it, so it's now ${blocks[i]}. ${
          i + lowest(i) <= n
            ? `Next is ${i} + ${lowest(i)} = ${i + lowest(i)}.`
            : 'No larger block is left.'
        }`,
        view: [view({ [position]: 'here' }, { ...changed, [i]: 'here' }), vars('–')],
      };
      changed[i] = 'lit';
    }
    let result = 0;
    const taken: Record<number, Tone> = {};
    for (let i = count; i > 0; i -= lowest(i)) {
      result += blocks[i] as number;
      yield {
        at: 'take',
        say: `${i === count ? `The sum of the first ${count}: ` : ''}Block ${i} covers ${
          lowest(i) === 1 ? `only ${i}` : `${i - lowest(i) + 1} to ${i}`
        }. Add ${blocks[i]}. ${
          i - lowest(i) > 0
            ? `Next is ${i} − ${lowest(i)} = ${i - lowest(i)}.`
            : 'Nothing is left in front of it.'
        }`,
        view: [view({}, { ...taken, [i]: 'here' }), vars(result)],
      };
      taken[i] = 'lit';
    }
    const all: Record<number, Tone> = {};
    for (let i = 1; i <= count; i++) all[i] = 'found';
    yield {
      at: 'end',
      say: `The first ${count} numbers add up to ${result}.`,
      view: [view(all, taken), vars(result)],
    };
    return result;
  },
});
