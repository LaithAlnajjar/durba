import { defineAlgorithm } from '../define';
import type { StreetView, Tone } from '../views';

const DOORS = 8;

export const hasDuplicate = defineAlgorithm<{ nums: number[] }>({
  title: 'Have I seen this before?',
  python: `
def has_duplicate(nums: list[int]) -> bool:
    seen: set[int] = set()  # @start
    for n in nums:
        if n in seen:  # @look
            return True  # @found
        seen.add(n)  # @store
    return False  # @end
`,
  typescript: `
function hasDuplicate(nums: number[]): boolean {
  const seen = new Set<number>(); // @start
  for (const n of nums) {
    if (seen.has(n)) return true; // @look, found
    seen.add(n); // @store
  }
  return false; // @end
}
`,
  call: { python: 'has_duplicate(nums)', typescript: 'hasDuplicate(nums)' },
  input: { nums: [4, 7, 1, 7] },
  alsoCheck: [{ nums: [] }, { nums: [3, 11, 4] }, { nums: [5, 5] }],
  refuse: ({ nums }) =>
    nums.length > 10 || nums.some((n) => !Number.isInteger(n) || n < 0)
      ? 'Use up to ten whole numbers, none below zero.'
      : undefined,
  legend: { here: 'The number you are on', lit: 'Already stored' },
  *run({ nums }) {
    const buckets: number[][] = Array.from({ length: DOORS }, () => []);
    const stored = () => buckets.flat().length;
    const row = (at: number) => ({
      kind: 'row' as const,
      label: 'nums',
      values: nums,
      tones: Object.fromEntries(
        nums.slice(0, at + 1).map((_, i): [number, Tone] => [i, i === at ? 'here' : 'lit']),
      ),
    });
    const street = (visitor?: StreetView['visitor']): StreetView => ({
      kind: 'street',
      buckets,
      visitor,
    });

    yield {
      at: 'start',
      say: 'The street is dark. Nobody has been here yet.',
      view: [row(-1), street()],
    };
    for (const [i, n] of nums.entries()) {
      const door = n % DOORS;
      const bucket = buckets[door] ?? [];
      const before = nums.slice(0, i).join(', ') || 'empty';
      if (bucket.includes(n)) {
        yield {
          at: 'found',
          say: `${n} goes to door ${door}. It already lives there, so ${n} has been here before.`,
          view: [row(i), street({ value: n, door, found: true })],
          row: { Value: n, 'Seen before this step': before, Result: 'found, return true' },
        };
        return true;
      }
      yield {
        at: 'look',
        say:
          bucket.length === 0
            ? `${n} goes to door ${door} and knocks. The light is off, so ${n} is new.`
            : `${n} goes to door ${door}. ${bucket.join(', ').replace(/, (\d+)$/, ' and $1')} ${bucket.length === 1 ? 'lives' : 'live'} there, but ${n} does not, so ${n} is new.`,
        view: [row(i), street({ value: n, door })],
      };
      bucket.push(n);
      yield {
        at: 'store',
        say: `${n} moves in${bucket.length > 1 ? ` next to ${bucket.length === 2 ? 'it' : 'them'}` : ', and the light goes on'}.`,
        view: [row(i), street({ value: n, door })],
        row: { Value: n, 'Seen before this step': before, Result: `new, store ${n}` },
      };
    }
    yield {
      at: 'end',
      say: `All ${stored()} numbers were new, so there is no duplicate.`,
      view: [row(nums.length), street()],
    };
    return false;
  },
});
