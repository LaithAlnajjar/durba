import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const fewestJumps = defineAlgorithm<{ nums: number[] }>({
  title: 'Count the waves, not the jumps',
  python: `
def fewest_jumps(nums: list[int]) -> int:
    jumps = 0
    end = furthest = 0  # @start
    for i in range(len(nums) - 1):
        furthest = max(furthest, i + nums[i])  # @look
        if i == end:
            jumps += 1  # @jump
            end = furthest  # @jump
    return jumps  # @end
`,
  typescript: `
function fewestJumps(nums: number[]): number {
  let jumps = 0;
  let end = 0, furthest = 0; // @start
  for (let i = 0; i < nums.length - 1; i++) {
    furthest = Math.max(furthest, i + nums[i]); // @look
    if (i === end) {
      jumps++; // @jump
      end = furthest; // @jump
    }
  }
  return jumps; // @end
}
`,
  call: { python: 'fewest_jumps(nums)', typescript: 'fewestJumps(nums)' },
  input: { nums: [2, 3, 1, 2, 4, 1, 1, 0] },
  alsoCheck: [{ nums: [0] }, { nums: [1, 1, 1] }, { nums: [5, 1, 1, 1] }],
  refuse: ({ nums }) => {
    if (nums.length < 1 || nums.length > 12) return 'Use 1 to 12 places.';
    if (nums.some((v) => !Number.isInteger(v) || v < 0)) return 'Jump widths are 0 or more.';
    let furthest = 0;
    for (const [i, v] of nums.entries()) {
      if (i > furthest) return `Nobody can get to place ${i}. Choose wider jumps before it.`;
      furthest = Math.max(furthest, i + v);
    }
    return undefined;
  },
  legend: { here: 'Here', lit: 'Reached with the jumps so far', waiting: 'In reach with one more' },
  *run({ nums }) {
    let [jumps, end, furthest] = [0, 0, 0];
    const view = (i = -1) => {
      const tones: Record<number, Tone> = {};
      for (let j = 0; j < nums.length; j++) {
        if (j <= end) tones[j] = 'lit';
        else if (j <= furthest) tones[j] = 'waiting';
      }
      if (i >= 0) tones[i] = 'here';
      const last = nums.length - 1;
      return [
        {
          kind: 'row' as const,
          label: 'how far you can jump from each place',
          values: nums,
          tones,
          pointers: [
            { name: 'end', at: Math.min(end, last) },
            { name: 'furthest', at: Math.min(furthest, last) },
          ],
        },
        {
          kind: 'vars' as const,
          items: [
            ['jumps', jumps],
            ['end', end],
            ['furthest', furthest],
          ] as [string, number][],
        },
      ];
    };
    yield { at: 'start', say: 'With 0 jumps you only reach place 0.', view: view() };
    for (let i = 0; i < nums.length - 1; i++) {
      const reach = i + (nums[i] as number);
      const better = reach > furthest;
      furthest = Math.max(furthest, reach);
      yield {
        at: 'look',
        say: better
          ? `From ${i} you get as far as ${reach}. That's further than before.`
          : `From ${i} you only get to ${reach}. The furthest stays ${furthest}.`,
        view: view(i),
      };
      if (i === end) {
        jumps++;
        end = furthest;
        yield {
          at: 'jump',
          say: `That was the last place of this wave. One more jump, and everything up to ${end} is in reach.`,
          view: view(i),
        };
      }
    }
    yield {
      at: 'end',
      say: `The last place is reached after ${jumps} jump${jumps === 1 ? '' : 's'}.`,
      view: view(),
    };
    return jumps;
  },
});
