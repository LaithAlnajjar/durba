import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const shortestWithSum = defineAlgorithm<{ nums: number[]; target: number }>({
  title: 'Shrink while it still works',
  python: `
def shortest_with_sum(nums: list[int], target: int) -> int:
    left = total = 0
    best = len(nums) + 1  # longer than any real window
    for right, n in enumerate(nums):
        total += n  # @grow
        while total >= target:
            best = min(best, right - left + 1)  # @shrink
            total -= nums[left]  # @shrink
            left += 1  # @shrink
    return best if best <= len(nums) else 0  # @end
`,
  typescript: `
function shortestWithSum(nums: number[], target: number): number {
  let [left, total] = [0, 0];
  let best = Infinity; // longer than any real window
  for (let right = 0; right < nums.length; right++) {
    total += nums[right]; // @grow
    while (total >= target) {
      best = Math.min(best, right - left + 1); // @shrink
      total -= nums[left]; // @shrink
      left++; // @shrink
    }
  }
  return best === Infinity ? 0 : best; // @end
}
`,
  call: {
    python: 'shortest_with_sum(nums, target)',
    typescript: 'shortestWithSum(nums, target)',
  },
  input: { nums: [2, 1, 5, 2, 4, 3], target: 8 },
  alsoCheck: [
    { nums: [1, 1, 1], target: 10 },
    { nums: [9], target: 9 },
    { nums: [], target: 1 },
    { nums: [2, 3, 1, 2, 4, 3], target: 7 },
  ],
  refuse: ({ nums, target }) =>
    nums.length > 12 || target < 1 || nums.some((n) => !(n > 0))
      ? 'Use up to twelve numbers, all above zero, and a target above zero.'
      : undefined,
  legend: {
    here: 'Just came in',
    lit: 'In the window',
    waiting: 'About to leave',
    out: 'Left behind',
  },
  *run({ nums, target }) {
    let [left, total] = [0, 0];
    let best = Number.POSITIVE_INFINITY;
    const shown = () => (best === Number.POSITIVE_INFINITY ? null : best);
    const view = (right: number, leaving = false) => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i <= right && i < nums.length; i++) tones[i] = i < left ? 'out' : 'lit';
      if (leaving) tones[left] = 'waiting';
      else if (right < nums.length) tones[right] = 'here';
      return [
        {
          kind: 'row' as const,
          label: 'nums',
          values: nums,
          tones,
          ...(right < nums.length && left <= right && { range: { from: left, to: right } }),
        },
        {
          kind: 'vars' as const,
          items: [
            ['target', target],
            ['total', total],
            ['best', shown()],
          ] as [string, number | null][],
        },
      ];
    };
    for (const [right, n] of nums.entries()) {
      total += n;
      yield {
        at: 'grow',
        say: `${n} comes in. The total is ${total}, ${total >= target ? 'which is enough' : 'not enough yet'}.`,
        view: view(right),
        row: {
          Window: nums.slice(left, right + 1).join(', '),
          Total: total,
          'Enough?': total >= target ? 'yes' : 'no',
          Best: shown(),
        },
      };
      while (total >= target) {
        const length = right - left + 1;
        best = Math.min(best, length);
        const leaving = nums[left] as number;
        yield {
          at: 'shrink',
          say: `This window works with ${length}. Note it, then let ${leaving} leave.`,
          view: view(right, true),
        };
        total -= leaving;
        left++;
        if (total >= target) continue;
        yield {
          at: 'shrink',
          say: `Without ${leaving} the total is ${total}. That is not enough, so we have to grow again.`,
          view: view(right),
          row: {
            Window: nums.slice(left, right + 1).join(', '),
            Total: total,
            'Enough?': 'no',
            Best: shown(),
          },
        };
      }
    }
    const answer = shown() ?? 0;
    yield {
      at: 'end',
      say: answer
        ? `The shortest window has ${answer} numbers.`
        : 'No window reaches the target, so the answer is 0.',
      view: view(nums.length),
    };
    return answer;
  },
});
