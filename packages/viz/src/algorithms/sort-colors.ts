import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const sortColors = defineAlgorithm<{ nums: number[] }>({
  title: 'Three zones and an unknown middle',
  python: `
def sort_colors(nums: list[int]) -> None:
    low, i, high = 0, 0, len(nums) - 1  # @start
    while i <= high:
        if nums[i] == 0:
            nums[low], nums[i] = nums[i], nums[low]  # @zero
            low += 1  # @zero
            i += 1  # @zero
        elif nums[i] == 2:
            nums[high], nums[i] = nums[i], nums[high]  # @two
            high -= 1  # @two
        else:
            i += 1  # @one
`,
  typescript: `
function sortColors(nums: number[]): void {
  let [low, i, high] = [0, 0, nums.length - 1]; // @start
  while (i <= high) {
    if (nums[i] === 0) {
      [nums[low], nums[i]] = [nums[i], nums[low]]; // @zero
      low++; // @zero
      i++; // @zero
    } else if (nums[i] === 2) {
      [nums[high], nums[i]] = [nums[i], nums[high]]; // @two
      high--; // @two
    } else {
      i++; // @one
    }
  }
}
`,
  call: { python: 'sort_colors(nums) or nums', typescript: '(sortColors(nums), nums)' },
  input: { nums: [1, 2, 0, 2, 1, 0] },
  alsoCheck: [{ nums: [] }, { nums: [2, 0] }, { nums: [0, 0, 0] }, { nums: [2, 2, 1, 1, 0, 0] }],
  refuse: ({ nums }) =>
    nums.length > 12 || nums.some((n) => ![0, 1, 2].includes(n))
      ? 'Use up to twelve values, only 0, 1 and 2.'
      : undefined,
  legend: { here: 'Just placed', lit: 'In its final zone' },
  *run({ nums }) {
    let [low, i, high] = [0, 0, nums.length - 1];
    const view = (placed?: number) => {
      const tones: Record<number, Tone> = {};
      nums.forEach((_, k) => {
        if (k < i || k > high) tones[k] = 'lit';
      });
      if (placed !== undefined) tones[placed] = 'here';
      const pointers = [
        { name: 'low', at: low },
        { name: 'i', at: i },
        { name: 'high', at: high },
      ].filter((p) => p.at >= 0 && p.at < nums.length);
      return [{ kind: 'row' as const, label: 'nums', values: nums, tones, pointers }];
    };
    yield {
      at: 'start',
      say: 'Everything between i and high is unknown. At the start, that is the whole list.',
      view: view(),
    };
    while (i <= high) {
      const n = nums[i] as number;
      if (n === 0) {
        [nums[low], nums[i]] = [n, nums[low] as number];
        low++;
        i++;
        yield {
          at: 'zero',
          say: 'A 0. Swap it to the end of the zeros, and move on.',
          view: view(low - 1),
          row: { Value: 0, Action: 'swap with low', nums: nums.join(' '), low, i, high },
        };
      } else if (n === 2) {
        [nums[high], nums[i]] = [n, nums[high] as number];
        high--;
        yield {
          at: 'two',
          say: 'A 2. Swap it to the front of the twos. What came back is unknown, so i stays.',
          view: view(high + 1),
          row: { Value: 2, Action: 'swap with high', nums: nums.join(' '), low, i, high },
        };
      } else {
        i++;
        yield {
          at: 'one',
          say: 'A 1. It is already in the middle zone, so move on.',
          view: view(i - 1),
          row: { Value: 1, Action: 'leave it', nums: nums.join(' '), low, i, high },
        };
      }
    }
    return nums;
  },
});
