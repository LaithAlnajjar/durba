import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const insertionSort = defineAlgorithm<{ nums: number[] }>({
  title: 'Insertion sort',
  python: `
def insertion_sort(nums: list[int]) -> list[int]:
    for i in range(1, len(nums)):
        current = nums[i]  # @take
        j = i - 1
        while j >= 0 and nums[j] > current:
            nums[j + 1] = nums[j]  # @shift
            j -= 1  # @shift
        nums[j + 1] = current  # @place
    return nums  # @end
`,
  typescript: `
function insertionSort(nums: number[]): number[] {
  for (let i = 1; i < nums.length; i++) {
    const current = nums[i]; // @take
    let j = i - 1;
    while (j >= 0 && nums[j] > current) {
      nums[j + 1] = nums[j]; // @shift
      j--; // @shift
    }
    nums[j + 1] = current; // @place
  }
  return nums; // @end
}
`,
  call: { python: 'insertion_sort(nums)', typescript: 'insertionSort(nums)' },
  input: { nums: [5, 2, 8, 1, 6] },
  alsoCheck: [{ nums: [] }, { nums: [3] }, { nums: [1, 2, 3] }, { nums: [4, 3, 3, 1] }],
  refuse: ({ nums }) => (nums.length > 8 ? 'Use up to eight numbers.' : undefined),
  legend: { here: 'The gap', lit: 'Sorted so far' },
  *run({ nums }) {
    const view = (sorted: number, current?: number, gap?: number) => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i < sorted; i++) tones[i] = 'lit';
      if (gap !== undefined) tones[gap] = 'here';
      const values = nums.map((n, i) => (i === gap ? null : n));
      return [
        { kind: 'row' as const, label: 'nums', values, tones },
        {
          kind: 'vars' as const,
          items: [['current', current ?? null]] as [string, number | null][],
        },
      ];
    };
    for (let i = 1; i < nums.length; i++) {
      const current = nums[i] as number;
      yield {
        at: 'take',
        say: `Pick up ${current}. Everything to its left is already in order.`,
        view: view(i, current, i),
      };
      let j = i - 1;
      let moves = 0;
      while (j >= 0 && (nums[j] as number) > current) {
        const moved = nums[j] as number;
        nums[j + 1] = moved;
        j--;
        moves++;
        yield {
          at: 'shift',
          say: `${moved} is larger than ${current}, so it moves one place right.`,
          view: view(i + 1, current, j + 1),
        };
      }
      nums[j + 1] = current;
      yield {
        at: 'place',
        say: `Put ${current} in the gap. The first ${i + 1} numbers are in order.`,
        view: view(i + 1, current),
        row: { 'Pick up': current, 'Numbers moved': moves, 'nums after': nums.join(', ') },
      };
    }
    yield {
      at: 'end',
      say: 'Every number has been placed, so the list is sorted.',
      view: view(nums.length),
    };
    return nums;
  },
});
