import { defineAlgorithm } from '../define';
import type { Tone, Value } from '../views';

export const longestRising = defineAlgorithm<{ nums: number[] }>({
  title: 'Who could stand just before me?',
  python: `
def longest_rising(nums: list[int]) -> int:
    best = [1] * len(nums)  # @start
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                best[i] = max(best[i], best[j] + 1)  # @look
    return max(best)  # @end
`,
  typescript: `
function longestRising(nums: number[]): number {
  const best: number[] = nums.map(() => 1); // @start
  for (let i = 0; i < nums.length; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) best[i] = Math.max(best[i], best[j] + 1); // @look
    }
  }
  return Math.max(...best); // @end
}
`,
  call: { python: 'longest_rising(nums)', typescript: 'longestRising(nums)' },
  input: { nums: [4, 6, 2, 5, 8, 3, 7] },
  alsoCheck: [{ nums: [1] }, { nums: [3, 2, 1] }, { nums: [2, 2, 2] }],
  refuse: ({ nums }) => (nums.length < 1 || nums.length > 10 ? 'Use 1 to 10 numbers.' : undefined),
  legend: {
    here: 'Here',
    waiting: 'Smaller, and before it',
    lit: 'The one to build on',
    found: 'A longest one',
  },
  *run({ nums }) {
    const best: Value[] = nums.map(() => '');
    const from: number[] = nums.map(() => -1);
    const view = (tones: Record<number, Tone> = {}) => [
      { kind: 'row' as const, label: 'nums', values: nums, tones },
      {
        kind: 'row' as const,
        label: 'best: longest rising row that ends here',
        values: [...best],
        tones,
      },
    ];
    yield {
      at: 'start',
      say: 'Each number alone is a rising row of length 1. Can it be longer?',
      view: view(),
    };
    for (const [i, n] of nums.entries()) {
      const smaller = nums.flatMap((m, j) => (j < i && m < n ? [j] : []));
      let pick = -1;
      for (const j of smaller) {
        if (pick < 0 || (best[j] as number) > (best[pick] as number)) pick = j;
      }
      best[i] = pick < 0 ? 1 : (best[pick] as number) + 1;
      from[i] = pick;
      const tones: Record<number, Tone> = {};
      for (const j of smaller) tones[j] = 'waiting';
      if (pick >= 0) tones[pick] = 'lit';
      tones[i] = 'here';
      yield {
        at: 'look',
        say:
          pick < 0
            ? `Nothing before ${n} is smaller. It starts a new row, of length 1.`
            : `The longest row that ${n} can follow ends with ${nums[pick]} and has length ${best[pick]}. So now it's ${best[i]}.`,
        view: view(tones),
      };
    }
    const answer = Math.max(...(best as number[]));
    const tones: Record<number, Tone> = {};
    for (let i = best.indexOf(answer); i >= 0; i = from[i] as number) tones[i] = 'found';
    yield {
      at: 'end',
      say: `The longest one has length ${answer}. Going back from its end shows which numbers it uses.`,
      view: view(tones),
    };
    return answer;
  },
});
