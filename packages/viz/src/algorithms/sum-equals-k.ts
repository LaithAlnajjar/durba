import { defineAlgorithm } from '../define';
import type { MapView, Tone } from '../views';

export const sumEqualsK = defineAlgorithm<{ nums: number[]; k: number }>({
  title: 'Has the total been k lower before?',
  python: `
def subarray_sum(nums: list[int], k: int) -> int:
    seen = {0: 1}  # running total -> how often  # @start
    total = count = 0
    for n in nums:
        total += n  # @look, hit
        count += seen.get(total - k, 0)  # @look, hit
        seen[total] = seen.get(total, 0) + 1  # @store
    return count  # @end
`,
  typescript: `
function subarraySum(nums: number[], k: number): number {
  const seen = new Map([[0, 1]]); // running total -> how often // @start
  let [total, count] = [0, 0];
  for (const n of nums) {
    total += n; // @look, hit
    count += seen.get(total - k) ?? 0; // @look, hit
    seen.set(total, (seen.get(total) ?? 0) + 1); // @store
  }
  return count; // @end
}
`,
  call: { python: 'subarray_sum(nums, k)', typescript: 'subarraySum(nums, k)' },
  input: { nums: [2, 3, -3, 1, 2], k: 3 },
  alsoCheck: [
    { nums: [], k: 0 },
    { nums: [1, 1, 1], k: 2 },
    { nums: [0, 0], k: 0 },
    { nums: [1, -1, 0], k: 0 },
  ],
  refuse: ({ nums }) => (nums.length > 10 ? 'Use up to ten numbers.' : undefined),
  legend: {
    here: 'The number you are on',
    lit: 'Added already',
    found: 'The earlier total we looked for',
  },
  *run({ nums, k }) {
    const seen = new Map([[0, 1]]);
    let [total, count] = [0, 0];
    const view = (i: number, mark: Pick<MapView, 'here' | 'found'> = {}) => {
      const tones: Record<number, Tone> = {};
      for (let j = 0; j < i; j++) tones[j] = 'lit';
      if (i >= 0 && i < nums.length) tones[i] = 'here';
      return [
        { kind: 'row' as const, label: 'nums', values: nums, tones },
        { kind: 'map' as const, label: 'seen: total, how often', entries: [...seen], ...mark },
        {
          kind: 'vars' as const,
          items: [
            ['k', k],
            ['total', total],
            ['count', count],
          ] as [string, number][],
        },
      ];
    };
    yield {
      at: 'start',
      say: 'Before any number, the total is 0. Write that down once.',
      view: view(-1),
    };
    for (const [i, n] of nums.entries()) {
      total += n;
      const want = total - k;
      const hits = seen.get(want) ?? 0;
      count += hits;
      yield {
        at: hits ? 'hit' : 'look',
        say: hits
          ? `The total is ${total}. It was ${want} ${hits === 1 ? 'once' : `${hits} times`} before, so ${hits === 1 ? 'one stretch ends' : `${hits} stretches end`} here.`
          : `The total is ${total}. It has never been ${want}, so no stretch ends here.`,
        view: view(i, hits ? { found: want } : {}),
        row: { Number: n, Total: total, 'Looking for': want, Found: hits, Count: count },
      };
      seen.set(total, (seen.get(total) ?? 0) + 1);
      yield {
        at: 'store',
        say: `Write down that the total was ${total}.`,
        view: view(i, { here: total }),
      };
    }
    yield {
      at: 'end',
      say: `${count} ${count === 1 ? 'stretch adds' : 'stretches add'} up to ${k}.`,
      view: view(nums.length),
    };
    return count;
  },
});
