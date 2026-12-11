import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const uniqueSorted = defineAlgorithm<{ nums: number[] }>({
  title: 'One pointer reads, one writes',
  python: `
def remove_duplicates(nums: list[int]) -> int:
    write = 0  # @start
    for n in nums:
        if write == 0 or n != nums[write - 1]:  # @skip, keep
            nums[write] = n  # @keep
            write += 1  # @keep
    return write  # @end
`,
  typescript: `
function removeDuplicates(nums: number[]): number {
  let write = 0; // @start
  for (const n of nums) {
    if (write === 0 || n !== nums[write - 1]) { // @skip, keep
      nums[write] = n; // @keep
      write++; // @keep
    }
  }
  return write; // @end
}
`,
  call: { python: 'remove_duplicates(nums)', typescript: 'removeDuplicates(nums)' },
  input: { nums: [2, 2, 5, 5, 5, 8, 9, 9] },
  alsoCheck: [{ nums: [] }, { nums: [4] }, { nums: [1, 1, 1] }, { nums: [1, 2, 3] }],
  refuse: ({ nums }) => {
    if (nums.length > 12) return 'Use up to twelve numbers.';
    return nums.some((n, i) => i > 0 && (nums[i - 1] as number) > n)
      ? 'The numbers must be sorted, smallest first.'
      : undefined;
  },
  legend: { here: 'Being read', lit: 'Kept' },
  *run({ nums }) {
    let write = 0;
    const view = (read?: number) => {
      const tones: Record<number, Tone> = {};
      if (read !== undefined) tones[read] = 'here';
      for (let i = 0; i < write; i++) tones[i] = 'lit';
      const pointers = [];
      if (write < nums.length) pointers.push({ name: 'write', at: write });
      if (read !== undefined) pointers.push({ name: 'read', at: read });
      return [{ kind: 'row' as const, label: 'nums', values: nums, tones, pointers }];
    };
    yield {
      at: 'start',
      say: 'Nothing has been kept yet. The first free place is 0.',
      view: view(),
    };
    for (let read = 0; read < nums.length; read++) {
      const n = nums[read] as number;
      const last = nums[write - 1];
      if (write === 0 || n !== last) {
        nums[write] = n;
        write++;
        yield {
          at: 'keep',
          say: `${n} is new. Write it to place ${write - 1}${write - 1 === read ? ', where it already was' : ''}.`,
          view: view(read),
          row: {
            Read: n,
            'Last kept': last ?? 'none',
            Action: `write to ${write - 1}`,
            Kept: nums.slice(0, write).join(', '),
          },
        };
      } else {
        yield {
          at: 'skip',
          say: `${n} equals the last one we kept, so skip it.`,
          view: view(read),
          row: {
            Read: n,
            'Last kept': last ?? 'none',
            Action: 'skip',
            Kept: nums.slice(0, write).join(', '),
          },
        };
      }
    }
    yield {
      at: 'end',
      say: `The first ${write} places hold the answer. What comes after them no longer matters.`,
      view: view(),
    };
    return write;
  },
});
