import { defineAlgorithm } from '../define';
import type { Tone } from '../views';

export const longestConsecutive = defineAlgorithm<{ nums: number[] }>({
  title: 'Only count from the start of a run',
  python: `
def longest_consecutive(nums: list[int]) -> int:
    present = set(nums)  # @start
    best = 0
    for n in present:
        if n - 1 in present:  # @skip
            continue  # @skip
        length = 1  # @begin
        while n + length in present:  # @extend
            length += 1  # @extend
        best = max(best, length)  # @finish
    return best  # @end
`,
  typescript: `
function longestConsecutive(nums: number[]): number {
  const present = new Set(nums); // @start
  let best = 0;
  for (const n of present) {
    if (present.has(n - 1)) continue; // @skip
    let length = 1; // @begin
    while (present.has(n + length)) length++; // @extend
    best = Math.max(best, length); // @finish
  }
  return best; // @end
}
`,
  call: { python: 'longest_consecutive(nums)', typescript: 'longestConsecutive(nums)' },
  input: { nums: [12, 4, 30, 3, 5, 13, 2] },
  alsoCheck: [{ nums: [] }, { nums: [1, 1, 1] }, { nums: [0, -1, 1] }],
  refuse: ({ nums }) => (nums.length > 10 ? 'Use up to ten numbers.' : undefined),
  legend: {
    here: 'The number you are on',
    lit: 'Part of the run being counted',
    out: 'Skipped: not a start',
  },
  *run({ nums }) {
    const present = new Set(nums);
    const values = [...present];
    let best = 0;
    const skipped = new Set<number>();
    const view = (here?: number, run: number[] = []) => {
      const tones: Record<number, Tone> = {};
      values.forEach((v, i) => {
        if (skipped.has(v)) tones[i] = 'out';
        if (run.includes(v)) tones[i] = 'lit';
        if (v === here) tones[i] = 'here';
      });
      return [
        { kind: 'row' as const, label: 'present', values, tones },
        {
          kind: 'vars' as const,
          items: [
            ['length', run.length],
            ['best', best],
          ] as [string, number][],
        },
      ];
    };
    yield {
      at: 'start',
      say: 'Put every number in a set, so we can ask for any of them directly.',
      view: view(),
    };
    for (const n of values) {
      if (present.has(n - 1)) {
        skipped.add(n);
        yield {
          at: 'skip',
          say: `${n - 1} is there too, so a run through ${n} starts earlier. Skip ${n}.`,
          view: view(n),
          row: { Number: n, 'Is it a start?': `no, ${n - 1} exists`, Run: '', Best: best },
        };
        continue;
      }
      const run = [n];
      yield {
        at: 'begin',
        say: `${n - 1} is not there, so ${n} starts a run.`,
        view: view(n, run),
      };
      while (present.has(n + run.length)) {
        run.push(n + run.length);
        yield {
          at: 'extend',
          say: `${run.at(-1)} is there. The run is ${run.length} long.`,
          view: view(run.at(-1), run),
        };
      }
      best = Math.max(best, run.length);
      yield {
        at: 'finish',
        say: `${n + run.length} is missing, so this run ends with length ${run.length}. The best is ${best}.`,
        view: view(undefined, run),
        row: { Number: n, 'Is it a start?': 'yes', Run: run.join(', '), Best: best },
      };
    }
    yield { at: 'end', say: `The longest run has ${best} numbers.`, view: view() };
    return best;
  },
});
