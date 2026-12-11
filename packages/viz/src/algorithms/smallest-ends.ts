import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const smallestEnds = defineAlgorithm<{ nums: number[] }>({
  title: 'Keep the smallest end for each length',
  python: `
from bisect import bisect_left

def longest_rising(nums: list[int]) -> int:
    ends = []
    for n in nums:
        i = bisect_left(ends, n)  # @find
        if i == len(ends):
            ends.append(n)  # @longer
        else:
            ends[i] = n  # @smaller
    return len(ends)  # @end
`,
  typescript: `
function longestRising(nums: number[]): number {
  const ends: number[] = [];
  for (const n of nums) {
    let left = 0, right = ends.length;
    while (left < right) { // @find
      const middle = (left + right) >> 1; // @find
      if (ends[middle] < n) left = middle + 1; // @find
      else right = middle; // @find
    }
    if (left === ends.length) ends.push(n); // @longer
    else ends[left] = n; // @smaller
  }
  return ends.length; // @end
}
`,
  call: { python: 'longest_rising(nums)', typescript: 'longestRising(nums)' },
  input: { nums: [4, 6, 2, 5, 8, 3, 7] },
  alsoCheck: [{ nums: [1] }, { nums: [3, 2, 1] }, { nums: [2, 2, 2] }, { nums: [1, 5, 2, 3] }],
  refuse: ({ nums }) => (nums.length < 1 || nums.length > 12 ? 'Use 1 to 12 numbers.' : undefined),
  legend: { here: 'This number', lit: 'Seen', found: 'Changed' },
  *run({ nums }) {
    const ends: number[] = [];
    const view = (at = -1, changed = -1) => {
      const tones: Record<number, Tone> = {};
      for (let j = 0; j < (at < 0 ? nums.length : at); j++) tones[j] = 'lit';
      if (at >= 0) tones[at] = 'here';
      return [
        { kind: 'row' as const, label: 'nums', values: nums, tones },
        {
          kind: 'row' as const,
          label: 'ends: position i holds the smallest end of a row of length i + 1',
          values: [...ends],
          ...(changed >= 0 && { tones: { [changed]: 'found' as const } }),
        },
      ];
    };
    for (const [at, n] of nums.entries()) {
      let i = ends.findIndex((e) => e >= n);
      const longer = i < 0;
      if (longer) i = ends.length;
      const old = ends[i];
      ends[i] = n;
      yield {
        at: ['find', longer ? 'longer' : 'smaller'],
        say: longer
          ? i === 0
            ? `${n} is the first. It ends a row of length 1.`
            : `${n} is larger than every end. It makes the longest row longer: ${i + 1}.`
          : old === n
            ? `${n} is already the smallest end for length ${i + 1}. Nothing changes.`
            : `A row of length ${i + 1} can now end with ${n} instead of ${old}. That's easier to build on.`,
        view: view(at, i),
      };
    }
    yield {
      at: 'end',
      say: `There are ${ends.length} ends, so the longest row has length ${ends.length}.`,
      view: view(),
    };
    return ends.length;
  },
});
