import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const bestStretch = defineAlgorithm<{ nums: number[] }>({
  title: 'Leave the past behind when it only costs you',
  python: `
def best_sum(nums: list[int]) -> int:
    best = running = nums[0]  # @start
    for n in nums[1:]:
        if running < 0:
            running = n  # @fresh
        else:
            running += n  # @on
        best = max(best, running)  # @fresh @on
    return best  # @end
`,
  typescript: `
function bestSum(nums: number[]): number {
  let best = nums[0], running = nums[0]; // @start
  for (const n of nums.slice(1)) {
    if (running < 0) running = n; // @fresh
    else running += n; // @on
    best = Math.max(best, running); // @fresh @on
  }
  return best; // @end
}
`,
  call: { python: 'best_sum(nums)', typescript: 'bestSum(nums)' },
  input: { nums: [2, -5, 4, -1, 3, -8, 2, 3] },
  alsoCheck: [{ nums: [-3] }, { nums: [-4, -2, -7] }, { nums: [1, 2, 3] }],
  refuse: ({ nums }) => (nums.length < 1 || nums.length > 12 ? 'Use 1 to 12 numbers.' : undefined),
  legend: { here: 'Here', waiting: 'The running stretch', found: 'The best stretch' },
  *run({ nums }) {
    let running = nums[0] as number;
    let best = running;
    let [start, from, to] = [0, 0, 0];
    const view = (i: number, done = false) => {
      const tones: Record<number, Tone> = {};
      if (done) for (let j = from; j <= to; j++) tones[j] = 'found';
      else {
        for (let j = start; j < i; j++) tones[j] = 'waiting';
        tones[i] = 'here';
      }
      return [
        {
          kind: 'row' as const,
          label: 'nums',
          values: nums,
          tones,
          range: done
            ? { from, to, label: `sum ${best}` }
            : { from: start, to: i, label: `sum ${running}` },
        },
        {
          kind: 'vars' as const,
          items: [
            ['running', running],
            ['best', best],
          ] as [string, number][],
        },
      ];
    };
    yield { at: 'start', say: `Start with ${running}. It's the best so far.`, view: view(0) };
    for (let i = 1; i < nums.length; i++) {
      const n = nums[i] as number;
      const before = running;
      const fresh = running < 0;
      running = fresh ? n : running + n;
      if (fresh) start = i;
      const better = running > best;
      if (better) {
        best = running;
        [from, to] = [start, i];
      }
      yield {
        at: fresh ? 'fresh' : 'on',
        say: `${
          fresh
            ? `The stretch before was worth ${before}, so it would only pull us down. Start again at ${n}.`
            : `The stretch before is worth ${before}, which can't hurt. Go on: ${running}.`
        }${better ? ' A new best.' : ''}`,
        view: view(i),
      };
    }
    yield { at: 'end', say: `The best stretch has the sum ${best}.`, view: view(-1, true) };
    return best;
  },
});
