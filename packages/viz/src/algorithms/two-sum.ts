import { defineAlgorithm } from '../define';
import type { MapView, Tone } from '../views';

export const twoSum = defineAlgorithm<{ nums: number[]; target: number }>({
  title: 'Have I seen the number I need?',
  python: `
def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}  # number -> position  # @start
    for i, n in enumerate(nums):
        need = target - n  # @look, found
        if need in seen:  # @look, found
            return [seen[need], i]  # @found
        seen[n] = i  # @store
    return []  # @end
`,
  typescript: `
function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>(); // number -> position // @start
  for (const [i, n] of nums.entries()) {
    const j = seen.get(target - n); // @look, found
    if (j !== undefined) return [j, i]; // @found
    seen.set(n, i); // @store
  }
  return []; // @end
}
`,
  call: { python: 'two_sum(nums, target)', typescript: 'twoSum(nums, target)' },
  input: { nums: [8, 3, 11, 4, 6], target: 10 },
  alsoCheck: [
    { nums: [5, 5], target: 10 },
    { nums: [5, 1], target: 10 },
    { nums: [], target: 3 },
    { nums: [-2, 7, 4], target: 5 },
  ],
  refuse: ({ nums }) => (nums.length > 10 ? 'Use up to ten numbers.' : undefined),
  legend: { here: 'The number you are on', lit: 'Stored with its position', found: 'The pair' },
  *run({ nums, target }) {
    const seen = new Map<number, number>();
    const view = (i: number, found?: number) => {
      const tones: Record<number, Tone> = {};
      for (let k = 0; k < i; k++) tones[k] = 'lit';
      if (i >= 0) tones[i] = found === undefined ? 'here' : 'found';
      if (found !== undefined) tones[found] = 'found';
      const map: MapView = { kind: 'map', label: 'seen: number, position', entries: [...seen] };
      if (found !== undefined) map.found = nums[found];
      return [
        { kind: 'row' as const, label: 'nums', values: nums, tones },
        map,
        { kind: 'vars' as const, items: [['target', target]] as [string, number][] },
      ];
    };
    yield { at: 'start', say: `Find two numbers that add up to ${target}.`, view: view(-1) };
    for (const [i, n] of nums.entries()) {
      const need = target - n;
      const j = seen.get(need);
      if (j !== undefined) {
        yield {
          at: 'found',
          say: `${n} needs ${need}. We saw ${need} at position ${j}, so the answer is ${j} and ${i}.`,
          view: view(i, j),
          row: { Position: i, Number: n, Needs: need, 'Seen before?': `yes, at ${j}` },
        };
        return [j, i];
      }
      yield {
        at: 'look',
        say: `${n} needs ${need} to reach ${target}. We have not seen ${need}.`,
        view: view(i),
        row: { Position: i, Number: n, Needs: need, 'Seen before?': 'no' },
      };
      seen.set(n, i);
      yield { at: 'store', say: `Store ${n} with its position, ${i}.`, view: view(i) };
    }
    yield { at: 'end', say: `No two numbers add up to ${target}.`, view: view(nums.length) };
    return [];
  },
});
