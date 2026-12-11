import { defineAlgorithm } from '../define';
import { drawHeap, heapPop, heapPush } from '../heap';
import type { Tone } from '../views';

const before = (a: number, b: number) => a < b;

export const kLargest = defineAlgorithm<{ nums: number[]; k: number }>({
  title: 'Keep the best k, with the weakest on top',
  python: `
import heapq

def kth_largest(nums: list[int], k: int) -> int:
    best = []
    for value in nums:
        heapq.heappush(best, value)  # @push, drop
        if len(best) > k:
            heapq.heappop(best)  # @drop
    return best[0]  # @end
`,
  typescript: `
function kthLargest(nums: number[], k: number): number {
  const best = new Heap<number>((a, b) => a < b);
  for (const value of nums) {
    best.push(value); // @push, drop
    if (best.size > k) best.pop(); // @drop
  }
  return best.peek()!; // @end
}
`,
  call: { python: 'kth_largest(nums, k)', typescript: 'kthLargest(nums, k)' },
  input: { nums: [4, 9, 2, 7, 5, 8, 1], k: 3 },
  alsoCheck: [
    { nums: [1], k: 1 },
    { nums: [3, 3, 3], k: 2 },
    { nums: [5, 4, 3, 2, 1], k: 5 },
  ],
  refuse: ({ nums, k }) =>
    nums.length > 12
      ? 'Use up to 12 numbers.'
      : Number.isInteger(k) && k >= 1 && k <= nums.length
        ? undefined
        : `k should be from 1 to ${nums.length}.`,
  legend: { here: 'New', lit: 'Among the best so far', out: 'Out for good', found: 'The answer' },
  *run({ nums, k }) {
    const best: number[] = [];
    const tones: Record<number, Tone> = {};
    const view = (top?: Tone) => [
      { kind: 'row' as const, label: 'nums', values: nums, tones: { ...tones } },
      {
        kind: 'tree' as const,
        label: `best: at most ${k}`,
        nodes: best.length
          ? drawHeap(best, top ? { 0: top } : {})
          : [{ id: 'none', value: 'empty' }],
      },
    ];
    for (const [i, value] of nums.entries()) {
      heapPush(best, value, before);
      tones[i] = 'here';
      if (best.length <= k) {
        yield {
          at: 'push',
          say: `There is still room for ${value}. Keep it.`,
          view: view(),
          row: { Value: value, Dropped: '-', 'Weakest kept': best[0] as number },
        };
        tones[i] = 'lit';
        continue;
      }
      const dropped = heapPop(best, before) as number;
      const gone = nums.findIndex((v, j) => j <= i && v === dropped && tones[j] !== 'out');
      tones[i] = 'lit';
      tones[gone] = 'out';
      yield {
        at: 'drop',
        say:
          dropped === value
            ? `${value} is the weakest of the ${k + 1}, so it goes straight out again.`
            : `${value} comes in. The weakest is ${dropped} now, and ${k} others are at least as good. So it goes out.`,
        view: view(),
        row: { Value: value, Dropped: dropped, 'Weakest kept': best[0] as number },
      };
    }
    yield {
      at: 'end',
      say: `The ${k} largest are left. The one on top is the weakest of them, so it's number ${k}.`,
      view: view('found'),
    };
    return best[0];
  },
});
