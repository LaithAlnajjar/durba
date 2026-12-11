import { listOf, refuseNumbers, withChoices } from '../choices';
import { defineAlgorithm, type Step } from '../define';

export const subsets = defineAlgorithm<{ nums: number[] }>({
  title: 'Take it or leave it',
  python: `
def subsets(nums: list[int]) -> list[list[int]]:
    result = []
    chosen = []

    def decide(i: int) -> None:
        if i == len(nums):
            result.append(chosen.copy())  # @done
            return
        chosen.append(nums[i])  # @take
        decide(i + 1)  # @take
        chosen.pop()  # @leave
        decide(i + 1)  # @leave

    decide(0)
    return result
`,
  typescript: `
function subsets(nums: number[]): number[][] {
  const result: number[][] = [];
  const chosen: number[] = [];

  function decide(i: number): void {
    if (i === nums.length) {
      result.push([...chosen]); // @done
      return;
    }
    chosen.push(nums[i]); // @take
    decide(i + 1); // @take
    chosen.pop(); // @leave
    decide(i + 1); // @leave
  }

  decide(0);
  return result;
}
`,
  call: { python: 'subsets(nums)', typescript: 'subsets(nums)' },
  input: { nums: [1, 2, 3] },
  alsoCheck: [{ nums: [] }, { nums: [7] }, { nums: [4, 9] }],
  refuse: ({ nums }) => refuseNumbers(nums, 3),
  legend: {
    here: 'Deciding here',
    waiting: 'On the way',
    found: 'New subset',
    lit: 'Finished',
  },
  *run({ nums }) {
    return yield* withChoices<number[][]>(function* (choices) {
      const result: number[][] = [];
      const chosen: number[] = [];
      const view = (i: number) => [
        {
          kind: 'row' as const,
          label: 'nums',
          values: nums,
          tones: i < nums.length ? { [i]: 'here' as const } : {},
        },
        { kind: 'tree' as const, label: 'taken, or left out (–)', nodes: choices.nodes },
        {
          kind: 'vars' as const,
          items: [
            ['chosen', listOf(chosen)],
            ['result', result.map(listOf).join(' ') || 'empty'],
          ] as [string, string][],
        },
      ];

      function* decide(i: number, id: string): Generator<Step> {
        if (i === nums.length) {
          result.push([...chosen]);
          choices.tone(id, 'found');
          yield {
            at: 'done',
            say: `Every number is decided. Write down a copy of ${listOf(chosen)}.`,
            view: view(i),
          };
          choices.tone(id, 'lit');
          return;
        }
        for (const take of [true, false]) {
          const child = id + (take ? 'l' : 'r');
          choices.tone(id, 'waiting');
          if (take) chosen.push(nums[i] as number);
          choices.open({
            id: child,
            parent: id,
            value: take ? (nums[i] as number) : null,
            tone: 'here',
          });
          yield {
            at: take ? 'take' : 'leave',
            say: take
              ? `Take ${nums[i]}, and decide about the rest.`
              : `Back again: take ${nums[i]} out, and decide about the rest without it.`,
            view: view(i),
          };
          yield* decide(i + 1, child);
          if (take) chosen.pop();
        }
        choices.tone(id, 'lit');
      }

      choices.open({ id: 'root', value: 'start', tone: 'here' });
      yield* decide(0, 'root');
      return result;
    });
  },
});
