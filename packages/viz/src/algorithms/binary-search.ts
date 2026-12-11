import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const binarySearch = defineAlgorithm<{ nums: number[]; target: number }>({
  title: 'Look in the middle, drop a half',
  python: `
def binary_search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1  # @start
    while low <= high:
        middle = (low + high) // 2  # @look, right, left
        if nums[middle] == target:
            return middle  # @found
        if nums[middle] < target:
            low = middle + 1  # @right
        else:
            high = middle - 1  # @left
    return -1  # @end
`,
  typescript: `
function binarySearch(nums: number[], target: number): number {
  let low = 0; // @start
  let high = nums.length - 1; // @start
  while (low <= high) {
    const middle = Math.floor((low + high) / 2); // @look, right, left
    if (nums[middle] === target) return middle; // @found
    if (nums[middle] < target) low = middle + 1; // @right
    else high = middle - 1; // @left
  }
  return -1; // @end
}
`,
  call: { python: 'binary_search(nums, target)', typescript: 'binarySearch(nums, target)' },
  input: { nums: [2, 5, 8, 12, 16, 23, 38, 45, 56, 72], target: 23 },
  alsoCheck: [
    { nums: [], target: 1 },
    { nums: [4], target: 4 },
    { nums: [1, 3, 5], target: 4 },
    { nums: [1, 3, 5], target: 9 },
  ],
  refuse: ({ nums }) => {
    if (nums.length > 14) return 'Use up to fourteen numbers.';
    return nums.some((n, i) => i > 0 && (nums[i - 1] as number) > n)
      ? 'The numbers must be sorted, smallest first.'
      : undefined;
  },
  legend: { here: 'The middle', out: 'Ruled out', found: 'The target' },
  *run({ nums, target }) {
    let [low, high] = [0, nums.length - 1];
    const view = (middle?: number, tone: Tone = 'here') => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i < nums.length; i++) if (i < low || i > high) tones[i] = 'out';
      if (middle !== undefined) tones[middle] = tone;
      return [
        {
          kind: 'row' as const,
          label: 'nums',
          values: nums,
          tones,
          pointers:
            low <= high
              ? [
                  { name: 'low', at: low },
                  { name: 'high', at: high },
                ]
              : [],
        },
        { kind: 'vars' as const, items: [['target', target]] as [string, number][] },
      ];
    };
    yield { at: 'start', say: `If ${target} is here, it is between low and high.`, view: view() };
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      const value = nums[middle] as number;
      const row = { low, high, middle, Value: value, Left: high - low + 1 };
      if (value === target) {
        yield {
          at: 'found',
          say: `The middle is ${value}. Found it, at position ${middle}.`,
          view: view(middle, 'found'),
          row: { ...row, Decision: 'found' },
        };
        return middle;
      }
      const goRight = value < target;
      yield {
        at: goRight ? 'right' : 'left',
        say: goRight
          ? `The middle is ${value}, smaller than ${target}. So it and everything left of it are out.`
          : `The middle is ${value}, larger than ${target}. So it and everything right of it are out.`,
        view: view(middle),
        row: { ...row, Decision: goRight ? 'go right' : 'go left' },
      };
      if (goRight) low = middle + 1;
      else high = middle - 1;
    }
    yield { at: 'end', say: `Nothing is left, so ${target} is not in the list.`, view: view() };
    return -1;
  },
});
