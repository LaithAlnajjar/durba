import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const firstAtLeast = defineAlgorithm<{ nums: number[]; target: number }>({
  title: 'Find the first yes',
  python: `
def first_at_least(nums: list[int], target: int) -> int:
    low, high = 0, len(nums)  # @start
    while low < high:
        middle = (low + high) // 2  # @yes, no
        if nums[middle] >= target:
            high = middle  # @yes
        else:
            low = middle + 1  # @no
    return low  # @end
`,
  typescript: `
function firstAtLeast(nums: number[], target: number): number {
  let low = 0; // @start
  let high = nums.length; // @start
  while (low < high) {
    const middle = Math.floor((low + high) / 2); // @yes, no
    if (nums[middle] >= target) high = middle; // @yes
    else low = middle + 1; // @no
  }
  return low; // @end
}
`,
  call: { python: 'first_at_least(nums, target)', typescript: 'firstAtLeast(nums, target)' },
  input: { nums: [1, 3, 5, 5, 5, 8, 9], target: 5 },
  alsoCheck: [
    { nums: [], target: 1 },
    { nums: [1, 2], target: 9 },
    { nums: [4, 6], target: 1 },
    { nums: [2, 4, 6], target: 5 },
  ],
  refuse: ({ nums }) => {
    if (nums.length > 14) return 'Use up to fourteen numbers.';
    return nums.some((n, i) => i > 0 && (nums[i - 1] as number) > n)
      ? 'The numbers must be sorted, smallest first.'
      : undefined;
  },
  legend: { here: 'The middle', out: 'Known no', lit: 'Known yes', found: 'The first yes' },
  *run({ nums, target }) {
    let [low, high] = [0, nums.length];
    const view = (middle?: number, done = false) => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i < nums.length; i++) {
        if (i < low) tones[i] = 'out';
        if (i >= high) tones[i] = 'lit';
      }
      if (middle !== undefined) tones[middle] = 'here';
      if (done && low < nums.length) tones[low] = 'found';
      return [
        {
          kind: 'row' as const,
          label: `nums: is it at least ${target}?`,
          values: nums,
          tones,
          ...(low < high && { range: { from: low, to: high - 1 } }),
        },
        {
          kind: 'vars' as const,
          items: [
            ['low', low],
            ['high', high],
          ] as [string, number][],
        },
      ];
    };
    yield {
      at: 'start',
      say: 'Nothing is known yet. The answer can be any position, or one past the end.',
      view: view(),
    };
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      const value = nums[middle] as number;
      const yes = value >= target;
      yield {
        at: yes ? 'yes' : 'no',
        say: yes
          ? `${value} is at least ${target}: yes. It may be the first one, so keep it and look left.`
          : `${value} is below ${target}: no. The first yes is further right.`,
        view: view(middle),
        row: {
          low,
          high,
          middle,
          Value: value,
          [`At least ${target}?`]: yes ? 'yes' : 'no',
          Next: yes ? `high = ${middle}` : `low = ${middle + 1}`,
        },
      };
      if (yes) high = middle;
      else low = middle + 1;
    }
    yield {
      at: 'end',
      say:
        low < nums.length
          ? `low and high have met. The first yes is at position ${low}.`
          : `No number is at least ${target}, so the answer is ${low}, one past the end.`,
      view: view(undefined, true),
    };
    return low;
  },
});
