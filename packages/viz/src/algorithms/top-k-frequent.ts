import { defineAlgorithm } from '../define';
import type { MapView } from '../views';

export const topKFrequent = defineAlgorithm<{ nums: number[]; k: number }>({
  title: 'Sort by count without sorting',
  python: `
def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts: dict[int, int] = {}
    for n in nums:
        counts[n] = counts.get(n, 0) + 1  # @count
    shelves: list[list[int]] = [[] for _ in range(len(nums) + 1)]
    for n, count in counts.items():
        shelves[count].append(n)  # @shelve
    result: list[int] = []
    for count in range(len(nums), 0, -1):
        for n in shelves[count]:
            if len(result) < k:
                result.append(n)  # @take
    return result  # @end
`,
  typescript: `
function topKFrequent(nums: number[], k: number): number[] {
  const counts = new Map<number, number>();
  for (const n of nums) counts.set(n, (counts.get(n) ?? 0) + 1); // @count
  const shelves: number[][] = Array.from({ length: nums.length + 1 }, () => []);
  for (const [n, count] of counts) shelves[count].push(n); // @shelve
  const result: number[] = [];
  for (let count = nums.length; count > 0; count--) {
    for (const n of shelves[count]) {
      if (result.length < k) result.push(n); // @take
    }
  }
  return result; // @end
}
`,
  call: { python: 'top_k_frequent(nums, k)', typescript: 'topKFrequent(nums, k)' },
  input: { nums: [7, 4, 7, 9, 4, 7], k: 2 },
  alsoCheck: [
    { nums: [1], k: 1 },
    { nums: [3, 3, 2, 2, 1], k: 2 },
    { nums: [5, 6, 8], k: 3 },
  ],
  refuse: ({ nums, k }) =>
    nums.length > 10 || k < 1 || k > new Set(nums).size
      ? 'Use up to ten numbers, and a k no larger than the number of different values.'
      : undefined,
  legend: { here: 'In hand', found: 'Taken for the answer' },
  *run({ nums, k }) {
    const counts = new Map<number, number>();
    const shelves: number[][] = Array.from({ length: nums.length + 1 }, () => []);
    const result: number[] = [];
    const view = (here?: number, showShelves = false, shelf?: number) => {
      const map: MapView = {
        kind: 'map',
        label: 'counts: number, how often',
        entries: [...counts],
      };
      if (here !== undefined) map.here = here;
      if (!showShelves) return [map];
      const shelfMap: MapView = {
        kind: 'map',
        label: 'shelves: count, numbers with that count',
        entries: shelves.map((s, c): [number, string] => [c, s.join(', ') || '–']).slice(1),
      };
      if (shelf !== undefined) shelfMap.here = shelf;
      return [
        map,
        shelfMap,
        {
          kind: 'row' as const,
          label: 'result',
          values: result,
          tones: Object.fromEntries(result.map((_, i) => [i, 'found' as const])),
        },
      ];
    };
    for (const n of nums) {
      counts.set(n, (counts.get(n) ?? 0) + 1);
      yield {
        at: 'count',
        say: `Count ${n}. It has appeared ${counts.get(n) === 1 ? 'once' : `${counts.get(n)} times`}.`,
        view: view(n),
      };
    }
    for (const [n, count] of counts) {
      shelves[count]?.push(n);
      yield {
        at: 'shelve',
        say: `${n} appeared ${count === 1 ? 'once' : `${count} times`}, so it goes on shelf ${count}.`,
        view: view(n, true, count),
        row: { Number: n, Count: count, Shelf: count },
      };
    }
    for (let count = nums.length; count > 0; count--) {
      for (const n of shelves[count] ?? []) {
        if (result.length >= k) continue;
        result.push(n);
        yield {
          at: 'take',
          say: `Shelf ${count} is the highest with something left. Take ${n}.`,
          view: view(undefined, true, count),
        };
      }
    }
    yield { at: 'end', say: `We have ${k} numbers, so we are done.`, view: view(undefined, true) };
    return result;
  },
});
