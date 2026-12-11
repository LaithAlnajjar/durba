import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const threeSum = defineAlgorithm<{ nums: number[] }>({
  title: 'Fix one number, then find a pair',
  python: `
def three_sum(nums: list[int]) -> list[list[int]]:
    nums.sort()  # @start
    result: list[list[int]] = []
    for i, first in enumerate(nums):
        if i > 0 and first == nums[i - 1]:  # @repeat
            continue  # @repeat
        left, right = i + 1, len(nums) - 1  # @fix
        while left < right:
            total = first + nums[left] + nums[right]
            if total < 0:
                left += 1  # @small
            elif total > 0:
                right -= 1  # @big
            else:
                result.append([first, nums[left], nums[right]])  # @found
                left += 1  # @found
                while left < right and nums[left] == nums[left - 1]:  # @found
                    left += 1  # @found
    return result  # @end
`,
  typescript: `
function threeSum(nums: number[]): number[][] {
  nums.sort((a, b) => a - b); // @start
  const result: number[][] = [];
  for (const [i, first] of nums.entries()) {
    if (i > 0 && first === nums[i - 1]) continue; // @repeat
    let left = i + 1; // @fix
    let right = nums.length - 1; // @fix
    while (left < right) {
      const total = first + nums[left] + nums[right];
      if (total < 0) left++; // @small
      else if (total > 0) right--; // @big
      else {
        result.push([first, nums[left], nums[right]]); // @found
        left++; // @found
        while (left < right && nums[left] === nums[left - 1]) left++; // @found
      }
    }
  }
  return result; // @end
}
`,
  call: { python: 'three_sum(nums)', typescript: 'threeSum(nums)' },
  input: { nums: [2, -3, 1, -1, -1, 0, 4] },
  alsoCheck: [
    { nums: [] },
    { nums: [0, 0, 0, 0] },
    { nums: [1, 2, 3] },
    { nums: [-2, 0, 1, 1, 2] },
  ],
  refuse: ({ nums }) => (nums.length > 8 ? 'Use up to eight numbers.' : undefined),
  legend: {
    waiting: 'The fixed number',
    here: 'The pair being tested',
    out: 'Ruled out',
    found: 'Adds up to 0',
  },
  *run({ nums }) {
    nums.sort((a, b) => a - b);
    const result: number[][] = [];
    const view = (i = -1, left = 0, right = nums.length - 1, pair?: Tone) => {
      const tones: Record<number, Tone> = {};
      if (i >= 0) {
        nums.forEach((_, k) => {
          if (k < left || k > right) tones[k] = 'out';
        });
        tones[i] = pair === 'found' ? 'found' : 'waiting';
        if (pair && left < right) {
          tones[left] = pair;
          tones[right] = pair;
        }
      }
      return [
        { kind: 'row' as const, label: 'nums, sorted', values: nums, tones },
        {
          kind: 'map' as const,
          label: 'result',
          entries: result.map((r): [string] => [r.join(' ')]),
        },
      ];
    };
    yield {
      at: 'start',
      say: 'Sort first. Then equal numbers stand together, and we can close in from both ends.',
      view: view(),
    };
    for (const [i, first] of nums.entries()) {
      if (i > 0 && first === nums[i - 1]) {
        yield {
          at: 'repeat',
          say: `${first} again. It would only give the same triples, so skip it.`,
          view: view(i, i + 1),
        };
        continue;
      }
      let left = i + 1;
      let right = nums.length - 1;
      if (left >= right) continue;
      yield {
        at: 'fix',
        say: `Fix ${first}. Now look for a pair on its right that adds up to ${0 - first}.`,
        view: view(i, left, right, 'here'),
      };
      while (left < right) {
        const [a, b] = [nums[left] as number, nums[right] as number];
        const total = first + a + b;
        const row = { Fixed: first, left: a, right: b, Total: total };
        if (total < 0) {
          yield {
            at: 'small',
            say: `${first}, ${a} and ${b} give ${total}. Too small, so drop ${a}.`,
            view: view(i, left, right, 'here'),
            row: { ...row, Action: `drop ${a}` },
          };
          left++;
        } else if (total > 0) {
          yield {
            at: 'big',
            say: `${first}, ${a} and ${b} give ${total}. Too big, so drop ${b}.`,
            view: view(i, left, right, 'here'),
            row: { ...row, Action: `drop ${b}` },
          };
          right--;
        } else {
          result.push([first, a, b]);
          yield {
            at: 'found',
            say: `${first}, ${a} and ${b} add up to 0. Keep them, then move past ${a}.`,
            view: view(i, left, right, 'found'),
            row: { ...row, Action: 'keep' },
          };
          left++;
          while (left < right && nums[left] === nums[left - 1]) left++;
        }
      }
    }
    yield {
      at: 'end',
      say: `Done. ${result.length === 1 ? 'One triple adds' : `${result.length} triples add`} up to 0.`,
      view: view(),
    };
    return result;
  },
});
