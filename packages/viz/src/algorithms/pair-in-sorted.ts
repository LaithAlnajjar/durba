import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const pairInSorted = defineAlgorithm<{ nums: number[]; target: number }>({
  title: 'Close in from both ends',
  python: `
def pair_with_sum(nums: list[int], target: int) -> list[int]:
    left, right = 0, len(nums) - 1  # @start
    while left < right:
        total = nums[left] + nums[right]  # @small, big, found
        if total == target:
            return [left, right]  # @found
        if total < target:
            left += 1  # @small
        else:
            right -= 1  # @big
    return []  # @end
`,
  typescript: `
function pairWithSum(nums: number[], target: number): number[] {
  let left = 0; // @start
  let right = nums.length - 1; // @start
  while (left < right) {
    const total = nums[left] + nums[right]; // @small, big, found
    if (total === target) return [left, right]; // @found
    if (total < target) left++; // @small
    else right--; // @big
  }
  return []; // @end
}
`,
  call: { python: 'pair_with_sum(nums, target)', typescript: 'pairWithSum(nums, target)' },
  input: { nums: [1, 3, 4, 7, 9, 12], target: 11 },
  alsoCheck: [
    { nums: [], target: 1 },
    { nums: [5], target: 10 },
    { nums: [1, 2, 3], target: 100 },
    { nums: [2, 2, 8], target: 4 },
  ],
  refuse: ({ nums }) => {
    if (nums.length > 12) return 'Use up to twelve numbers.';
    return nums.some((n, i) => i > 0 && (nums[i - 1] as number) > n)
      ? 'The numbers must be sorted, smallest first.'
      : undefined;
  },
  legend: { here: 'The pair being tested', out: 'Ruled out', found: 'The answer' },
  *run({ nums, target }) {
    let left = 0;
    let right = nums.length - 1;
    const view = (tone: Tone = 'here') => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i < nums.length; i++) if (i < left || i > right) tones[i] = 'out';
      if (left < right) {
        tones[left] = tone;
        tones[right] = tone;
      }
      return [
        {
          kind: 'row' as const,
          label: 'nums',
          values: nums,
          tones,
          pointers:
            left < right
              ? [
                  { name: 'left', at: left },
                  { name: 'right', at: right },
                ]
              : [],
        },
        {
          kind: 'vars' as const,
          items: [
            ['target', target],
            ['total', left < right ? (nums[left] as number) + (nums[right] as number) : null],
          ] as [string, number | null][],
        },
      ];
    };
    yield { at: 'start', say: 'Start with the smallest and the largest number.', view: view() };
    while (left < right) {
      const a = nums[left] as number;
      const b = nums[right] as number;
      const total = a + b;
      const row = { left: a, right: b, Total: total };
      if (total === target) {
        yield {
          at: 'found',
          say: `${a} + ${b} = ${target}. Found it, at positions ${left} and ${right}.`,
          view: view('found'),
          row: { ...row, Decision: 'found' },
        };
        return [left, right];
      }
      if (total < target) {
        yield {
          at: 'small',
          say: `${a} + ${b} = ${total} is too small. ${b} is the biggest partner ${a} has left, so ${a} is out.`,
          view: view(),
          row: { ...row, Decision: `too small, drop ${a}` },
        };
        left++;
      } else {
        yield {
          at: 'big',
          say: `${a} + ${b} = ${total} is too big. ${a} is the smallest partner ${b} has left, so ${b} is out.`,
          view: view(),
          row: { ...row, Decision: `too big, drop ${b}` },
        };
        right--;
      }
    }
    yield { at: 'end', say: 'The pointers have met, so no pair works.', view: view() };
    return [];
  },
});
