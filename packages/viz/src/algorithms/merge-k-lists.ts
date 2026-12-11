import { defineAlgorithm } from '../define';
import { heapPop, heapPush } from '../heap';
import type { Tone } from '../views';

type Front = [value: number, list: number, at: number];
const before = (a: Front, b: Front) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);

export const mergeKLists = defineAlgorithm<{ lists: number[][] }>({
  title: 'Only the first of each list can be next',
  python: `
import heapq

def merge_all(lists: list[list[int]]) -> list[int]:
    fronts = [(nums[0], which, 0) for which, nums in enumerate(lists) if nums]  # @start
    heapq.heapify(fronts)  # @start
    merged = []
    while fronts:
        value, which, at = heapq.heappop(fronts)  # @take
        merged.append(value)  # @take
        if at + 1 < len(lists[which]):
            heapq.heappush(fronts, (lists[which][at + 1], which, at + 1))  # @take
    return merged
`,
  typescript: `
function mergeAll(lists: number[][]): number[] {
  type Front = { value: number; which: number; at: number };
  const fronts = new Heap<Front>((a, b) => a.value < b.value);
  lists.forEach((nums, which) => { // @start
    if (nums.length > 0) fronts.push({ value: nums[0], which, at: 0 }); // @start
  });
  const merged: number[] = [];
  while (fronts.size > 0) {
    const { value, which, at } = fronts.pop()!; // @take
    merged.push(value); // @take
    const nums = lists[which];
    if (at + 1 < nums.length) fronts.push({ value: nums[at + 1], which, at: at + 1 }); // @take
  }
  return merged;
}
`,
  call: { python: 'merge_all(lists)', typescript: 'mergeAll(lists)' },
  input: {
    lists: [
      [2, 6, 9],
      [1, 7],
      [3, 4, 8],
    ],
  },
  alsoCheck: [{ lists: [[]] }, { lists: [[1, 1], [1], []] }, { lists: [[5]] }],
  refuse: ({ lists }) =>
    lists.length > 4 || lists.some((l) => l.length > 6)
      ? 'Use up to 4 lists with up to 6 numbers.'
      : lists.every((l) => l.every((v, i) => i === 0 || (l[i - 1] as number) <= v))
        ? undefined
        : 'Each list must be sorted.',
  legend: { here: 'In the heap', found: 'The smallest, taken now', lit: 'Merged' },
  *run({ lists }) {
    const fronts: Front[] = [];
    const merged: number[] = [];
    const taken = lists.map(() => 0);
    const view = (now?: Front) => [
      ...lists.map((values, which) => {
        const tones: Record<number, Tone> = {};
        for (let i = 0; i < (taken[which] as number); i++) tones[i] = 'lit';
        for (const [, list, at] of fronts) if (list === which) tones[at] = 'here';
        if (now?.[1] === which) tones[now[2]] = 'found';
        return { kind: 'row' as const, label: `list ${which}`, values, tones, noIndex: true };
      }),
      {
        kind: 'vars' as const,
        items: [['heap', fronts.map((f) => f[0]).join(' ') || 'empty']] as [string, string][],
      },
      {
        kind: 'vars' as const,
        items: [['merged', merged.join(' ') || 'empty']] as [string, string][],
      },
    ];
    for (const [which, nums] of lists.entries()) {
      if (nums.length > 0) heapPush(fronts, [nums[0] as number, which, 0], before);
    }
    yield { at: 'start', say: 'Put the first number of each list into the heap.', view: view() };
    for (;;) {
      const now = heapPop(fronts, before);
      if (!now) return merged;
      const [value, which, at] = now;
      const nums = lists[which] as number[];
      merged.push(value);
      taken[which] = at + 1;
      const next = nums[at + 1];
      if (next !== undefined) heapPush(fronts, [next, which, at + 1], before);
      yield {
        at: 'take',
        say: `${value} is the smallest in the heap. ${next === undefined ? `List ${which} is used up.` : `The next one from list ${which}, ${next}, takes its place.`}`,
        view: view(now),
        row: { Taken: value, From: `list ${which}`, Added: next ?? '-' },
      };
    }
  },
});
