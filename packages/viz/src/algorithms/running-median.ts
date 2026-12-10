import { defineAlgorithm } from '../define';
import { drawHeap, heapPop, heapPush } from '../heap';
import type { Tone } from '../views';

const larger = (a: number, b: number) => a > b;
const smaller = (a: number, b: number) => a < b;

export const runningMedian = defineAlgorithm<{ nums: number[] }>({
  title: 'Two heaps that meet in the middle',
  python: `
import heapq

def running_medians(nums: list[int]) -> list[float]:
    low = []   # the smaller half, largest on top (stored as negatives)
    high = []  # the larger half, smallest on top
    medians = []
    for value in nums:
        heapq.heappush(low, -value)  # @add
        heapq.heappush(high, -heapq.heappop(low))  # @add
        if len(high) > len(low):
            heapq.heappush(low, -heapq.heappop(high))  # @even
        if len(low) > len(high):
            medians.append(-low[0])  # @read
        else:
            medians.append((-low[0] + high[0]) / 2)  # @read
    return medians
`,
  typescript: `
function runningMedians(nums: number[]): number[] {
  const low = new Heap<number>((a, b) => a > b); // the smaller half, largest on top
  const high = new Heap<number>((a, b) => a < b); // the larger half, smallest on top
  return nums.map((value) => {
    low.push(value); // @add
    high.push(low.pop()!); // @add
    if (high.size > low.size) low.push(high.pop()!); // @even
    return low.size > high.size ? low.peek()! : (low.peek()! + high.peek()!) / 2; // @read
  });
}
`,
  call: { python: 'running_medians(nums)', typescript: 'runningMedians(nums)' },
  input: { nums: [5, 2, 8, 9, 3] },
  alsoCheck: [{ nums: [] }, { nums: [1] }, { nums: [1, 2, 3, 4] }, { nums: [2, 2, 2] }],
  refuse: ({ nums }) => (nums.length > 10 ? 'Use up to 10 numbers.' : undefined),
  legend: { here: 'Just moved', found: 'In the middle' },
  *run({ nums }) {
    const low: number[] = [];
    const high: number[] = [];
    const medians: number[] = [];
    const heapView = (label: string, heap: number[], moved?: number, middle?: boolean) => {
      const tones: Record<number, Tone> = {};
      if (moved !== undefined) tones[heap.indexOf(moved)] = 'here';
      if (middle && heap.length > 0) tones[0] = 'found';
      return {
        kind: 'tree' as const,
        label,
        nodes: heap.length ? drawHeap(heap, tones) : [{ id: 'none', value: 'empty' }],
      };
    };
    const view = (at: number, moved?: { low?: number; high?: number }, read?: boolean) => [
      { kind: 'row' as const, label: 'nums', values: nums, tones: { [at]: 'here' as const } },
      heapView('low: largest on top', low, moved?.low, read),
      heapView('high: smallest on top', high, moved?.high, read && low.length === high.length),
      {
        kind: 'vars' as const,
        items: [['medians', medians.join('  ') || '-']] as [string, string][],
      },
    ];
    for (const [i, value] of nums.entries()) {
      heapPush(low, value, larger);
      const across = heapPop(low, larger) as number;
      heapPush(high, across, smaller);
      yield {
        at: 'add',
        say: `Put ${value} into low, then move low's largest, ${across}, over to high. Now everything in low is at most as large as everything in high.`,
        view: view(i, { high: across }),
      };
      if (high.length > low.length) {
        const back = heapPop(high, smaller) as number;
        heapPush(low, back, larger);
        yield {
          at: 'even',
          say: `high has more than low. Its smallest, ${back}, moves back.`,
          view: view(i, { low: back }),
        };
      }
      const a = low[0] as number;
      const b = high[0] as number;
      const median = low.length > high.length ? a : (a + b) / 2;
      medians.push(median);
      yield {
        at: 'read',
        say:
          low.length > high.length
            ? `low has one more, so the median is its top: ${a}.`
            : `Both have the same size. The median is between the two tops: (${a} + ${b}) / 2 = ${median}.`,
        view: view(i, undefined, true),
        row: { Added: value, 'Top of low': a, 'Top of high': b ?? '-', Median: median },
      };
    }
    return medians;
  },
});
