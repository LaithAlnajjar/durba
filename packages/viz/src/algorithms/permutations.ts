import { listOf, refuseNumbers, withChoices } from '../choices';
import { defineAlgorithm, type Step } from '../define';
import type { Tone } from '../views';

export const permutations = defineAlgorithm<{ nums: number[] }>({
  title: 'For each place, try everyone who is still free',
  python: `
def permutations(nums: list[int]) -> list[list[int]]:
    result = []
    chosen = []
    used = [False] * len(nums)

    def fill_next() -> None:
        if len(chosen) == len(nums):
            result.append(chosen.copy())  # @done
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True  # @choose
            chosen.append(nums[i])  # @choose
            fill_next()
            chosen.pop()  # @undo
            used[i] = False  # @undo

    fill_next()
    return result
`,
  typescript: `
function permutations(nums: number[]): number[][] {
  const result: number[][] = [];
  const chosen: number[] = [];
  const used = nums.map(() => false);

  function fillNext(): void {
    if (chosen.length === nums.length) {
      result.push([...chosen]); // @done
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true; // @choose
      chosen.push(nums[i]); // @choose
      fillNext();
      chosen.pop(); // @undo
      used[i] = false; // @undo
    }
  }

  fillNext();
  return result;
}
`,
  call: { python: 'permutations(nums)', typescript: 'permutations(nums)' },
  input: { nums: [1, 2, 3] },
  alsoCheck: [{ nums: [5] }, { nums: [8, 3] }],
  refuse: ({ nums }) => refuseNumbers(nums, 3),
  legend: { here: 'Here', waiting: 'In use', found: 'New order', lit: 'Finished' },
  *run({ nums }) {
    return yield* withChoices<number[][]>(function* (choices) {
      const result: number[][] = [];
      const path: number[] = [];
      const chosen = () => path.map((i) => nums[i] as number);
      const view = () => [
        {
          kind: 'row' as const,
          label: 'nums',
          values: nums,
          tones: Object.fromEntries(path.map((i) => [i, 'waiting'])) as Record<number, Tone>,
        },
        { kind: 'tree' as const, label: 'who comes next', nodes: choices.nodes },
        {
          kind: 'vars' as const,
          items: [
            ['chosen', listOf(chosen())],
            ['orders so far', result.length],
          ] as [string, string | number][],
        },
      ];

      function* fillNext(id: string): Generator<Step> {
        if (path.length === nums.length) {
          result.push(chosen());
          choices.tone(id, 'found');
          yield {
            at: 'done',
            say: `Every place is filled. Write down a copy of ${listOf(chosen())}.`,
            view: view(),
          };
          choices.tone(id, 'lit');
          return;
        }
        for (const [i, number] of nums.entries()) {
          if (path.includes(i)) continue;
          const child = `${id}-${i}`;
          path.push(i);
          choices.tone(id, 'waiting');
          choices.open({ id: child, parent: id, value: number, tone: 'here' });
          yield {
            at: 'choose',
            say: `${number} is free. Put it in place ${path.length - 1}, and mark it as used.`,
            view: view(),
          };
          yield* fillNext(child);
          path.pop();
          choices.tone(id, 'here');
          yield {
            at: 'undo',
            say: `Back from ${number}. Take it out again, so that others can use it.`,
            view: view(),
          };
        }
        choices.tone(id, 'lit');
      }

      choices.open({ id: 'root', value: 'start', tone: 'here' });
      yield* fillNext('root');
      return result;
    });
  },
});
