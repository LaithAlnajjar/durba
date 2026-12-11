import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const searchRotated = defineAlgorithm<{ nums: number[]; target: number }>({
  title: 'One half is always in order',
  python: `
def search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1  # @start
    while low <= high:
        middle = (low + high) // 2
        if nums[middle] == target:
            return middle  # @found
        if nums[low] <= nums[middle]:  # @leftin, leftout
            if nums[low] <= target < nums[middle]:  # @leftin, leftout
                high = middle - 1  # @leftin
            else:
                low = middle + 1  # @leftout
        else:
            if nums[middle] < target <= nums[high]:  # @rightin, rightout
                low = middle + 1  # @rightin
            else:
                high = middle - 1  # @rightout
    return -1  # @end
`,
  typescript: `
function search(nums: number[], target: number): number {
  let [low, high] = [0, nums.length - 1]; // @start
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (nums[middle] === target) return middle; // @found
    if (nums[low] <= nums[middle]) { // @leftin, leftout
      if (nums[low] <= target && target < nums[middle]) high = middle - 1; // @leftin
      else low = middle + 1; // @leftout
    } else {
      if (nums[middle] < target && target <= nums[high]) low = middle + 1; // @rightin
      else high = middle - 1; // @rightout
    }
  }
  return -1; // @end
}
`,
  call: { python: 'search(nums, target)', typescript: 'search(nums, target)' },
  input: { nums: [12, 15, 18, 21, 2, 5, 7, 9], target: 7 },
  alsoCheck: [
    { nums: [], target: 1 },
    { nums: [3, 1], target: 1 },
    { nums: [1, 2, 3], target: 3 },
    { nums: [4, 5, 6, 7, 0, 1, 2], target: 3 },
  ],
  refuse: ({ nums }) => {
    if (nums.length > 14) return 'Use up to fourteen numbers.';
    if (new Set(nums).size !== nums.length) return 'Every number may appear only once.';
    const drops = nums.filter((n, i) => n > (nums[(i + 1) % nums.length] as number)).length;
    return drops > 1 ? 'Use a sorted list that was rotated, such as 4, 5, 1, 2, 3.' : undefined;
  },
  legend: {
    here: 'The middle',
    lit: 'The half that is in order',
    out: 'Ruled out',
    found: 'The target',
  },
  *run({ nums, target }) {
    let [low, high] = [0, nums.length - 1];
    const view = (middle?: number, ordered?: [number, number], tone: Tone = 'here') => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i < nums.length; i++) {
        if (i < low || i > high) tones[i] = 'out';
        else if (ordered && i >= ordered[0] && i <= ordered[1]) tones[i] = 'lit';
      }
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
    yield {
      at: 'start',
      say: 'The list was sorted, then its front part was moved to the end.',
      view: view(),
    };
    while (low <= high) {
      const middle = Math.floor((low + high) / 2);
      const [first, value, last] = [nums[low], nums[middle], nums[high]] as [
        number,
        number,
        number,
      ];
      if (value === target) {
        yield {
          at: 'found',
          say: `The middle is ${value}. Found it, at position ${middle}.`,
          view: view(middle, undefined, 'found'),
          row: { low, high, Middle: value, 'In order': '', 'Target in it?': 'found' },
        };
        return middle;
      }
      const left = first <= value;
      const inside = left ? first <= target && target < value : value < target && target <= last;
      const [from, to] = left ? [first, value] : [value, last];
      yield {
        at: left ? (inside ? 'leftin' : 'leftout') : inside ? 'rightin' : 'rightout',
        say: `${from} to ${to} is in order. ${target} ${inside ? 'fits' : 'does not fit'} in there, so go ${left === inside ? 'left' : 'right'}.`,
        view: view(middle, left ? [low, middle] : [middle, high]),
        row: {
          low,
          high,
          Middle: value,
          'In order': `${from} to ${to}`,
          'Target in it?': inside ? 'yes' : 'no',
        },
      };
      if (left === inside) high = middle - 1;
      else low = middle + 1;
    }
    yield { at: 'end', say: `Nothing is left, so ${target} is not in the list.`, view: view() };
    return -1;
  },
});
