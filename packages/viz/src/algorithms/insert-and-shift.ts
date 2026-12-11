import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const insertAndShift = defineAlgorithm<{ nums: number[]; index: number; value: number }>({
  title: 'Making room in the middle',
  python: `
def insert_at(nums: list[int], index: int, value: int) -> list[int]:
    nums.append(0)  # @grow
    for i in range(len(nums) - 1, index, -1):
        nums[i] = nums[i - 1]  # @shift
    nums[index] = value  # @write
    return nums
`,
  typescript: `
function insertAt(nums: number[], index: number, value: number): number[] {
  nums.push(0); // @grow
  for (let i = nums.length - 1; i > index; i--) {
    nums[i] = nums[i - 1]; // @shift
  }
  nums[index] = value; // @write
  return nums;
}
`,
  call: { python: 'insert_at(nums, index, value)', typescript: 'insertAt(nums, index, value)' },
  input: { nums: [4, 7, 2, 9], index: 1, value: 5 },
  alsoCheck: [
    { nums: [], index: 0, value: 3 },
    { nums: [1, 2], index: 2, value: 8 },
    { nums: [1, 2, 3], index: 0, value: 0 },
  ],
  refuse: ({ nums, index }) => {
    if (nums.length > 9) return 'Use up to nine numbers.';
    return Number.isInteger(index) && index >= 0 && index <= nums.length
      ? undefined
      : `The index must be between 0 and ${nums.length}.`;
  },
  legend: { here: 'Being written', lit: 'Moved one place right' },
  *run({ nums, index, value }) {
    const row = (here: number, movedFrom = nums.length) => {
      const tones: Record<number, Tone> = {};
      for (let i = movedFrom; i < nums.length; i++) tones[i] = 'lit';
      tones[here] = 'here';
      return [{ kind: 'row' as const, label: 'nums', values: nums as Value[], tones }];
    };
    nums.push(0);
    const last = nums.length - 1;
    yield {
      at: 'grow',
      say: 'Add one slot at the end. Its value will be overwritten.',
      view: row(last),
    };
    for (let i = last; i > index; i--) {
      nums[i] = nums[i - 1] as number;
      yield {
        at: 'shift',
        say: `Copy ${nums[i]} from position ${i - 1} to position ${i}.`,
        view: row(i, i + 1),
        row: { i, 'nums[i] becomes': nums[i] as number, nums: nums.join(', ') },
      };
    }
    nums[index] = value;
    yield {
      at: 'write',
      say: `Position ${index} is free now. Write ${value} there.`,
      view: row(index, index + 1),
      row: { i: index, 'nums[i] becomes': value, nums: nums.join(', ') },
    };
    return nums;
  },
});
