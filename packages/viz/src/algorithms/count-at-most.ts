import { defineAlgorithm } from '../define';
import type { MapView, Tone } from '../views';

export const countAtMost = defineAlgorithm<{ nums: number[]; k: number }>({
  title: 'Count every window by where it ends',
  python: `
def count_at_most(nums: list[int], k: int) -> int:
    counts: dict[int, int] = {}
    left = total = 0
    for right, n in enumerate(nums):
        counts[n] = counts.get(n, 0) + 1
        while len(counts) > k:
            counts[nums[left]] -= 1  # @shrink
            if counts[nums[left]] == 0:  # @shrink
                del counts[nums[left]]  # @shrink
            left += 1  # @shrink
        total += right - left + 1  # @count
    return total  # @end
`,
  typescript: `
function countAtMost(nums: number[], k: number): number {
  const counts = new Map<number, number>();
  let [left, total] = [0, 0];
  for (let right = 0; right < nums.length; right++) {
    counts.set(nums[right], (counts.get(nums[right]) ?? 0) + 1);
    while (counts.size > k) {
      const remaining = counts.get(nums[left])! - 1; // @shrink
      if (remaining === 0) counts.delete(nums[left]); // @shrink
      else counts.set(nums[left], remaining); // @shrink
      left++; // @shrink
    }
    total += right - left + 1; // @count
  }
  return total; // @end
}
`,
  call: { python: 'count_at_most(nums, k)', typescript: 'countAtMost(nums, k)' },
  input: { nums: [1, 2, 1, 3, 3], k: 2 },
  alsoCheck: [
    { nums: [], k: 2 },
    { nums: [1, 2, 3], k: 0 },
    { nums: [4, 4, 4], k: 1 },
    { nums: [1, 2, 1, 2, 3], k: 2 },
  ],
  refuse: ({ nums, k }) =>
    nums.length > 10 || k < 0 ? 'Use up to ten numbers, and a k of at least 0.' : undefined,
  legend: { here: 'Every counted window ends here', lit: 'A place to start', out: 'Left behind' },
  *run({ nums, k }) {
    const counts = new Map<number, number>();
    let [left, total] = [0, 0];
    const view = (right: number) => {
      const tones: Record<number, Tone> = {};
      for (let i = 0; i <= right && i < nums.length; i++) tones[i] = i < left ? 'out' : 'lit';
      if (right < nums.length && left <= right) tones[right] = 'here';
      const map: MapView = {
        kind: 'map',
        label: 'counts: value, how often inside',
        entries: [...counts],
      };
      return [
        { kind: 'row' as const, label: 'nums', values: nums, tones },
        map,
        { kind: 'vars' as const, items: [['total', total]] as [string, number][] },
      ];
    };
    for (const [right, n] of nums.entries()) {
      counts.set(n, (counts.get(n) ?? 0) + 1);
      while (counts.size > k) {
        const leaving = nums[left] as number;
        const size = counts.size;
        const remaining = (counts.get(leaving) as number) - 1;
        if (remaining === 0) counts.delete(leaving);
        else counts.set(leaving, remaining);
        left++;
        yield {
          at: 'shrink',
          say: `${n} makes ${size} different values. Let a ${leaving} leave.`,
          view: view(right),
        };
      }
      const add = right - left + 1;
      total += add;
      const windows = Array.from(
        { length: add },
        (_, i) => `[${nums.slice(left + i, right + 1).join(', ')}]`,
      );
      yield {
        at: 'count',
        say: `${add} ${add === 1 ? 'window ends' : 'windows end'} at this ${n}${add ? `: ${windows.join(', ')}` : ''}. The total is ${total}.`,
        view: view(right),
        row: { 'Ends at position': right, Value: n, left, 'Windows added': add, Total: total },
      };
    }
    yield {
      at: 'end',
      say: `${total} windows have at most ${k} different values.`,
      view: view(nums.length),
    };
    return total;
  },
});
