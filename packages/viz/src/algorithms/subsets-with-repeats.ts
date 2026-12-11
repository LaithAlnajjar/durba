import { listOf, refuseNumbers, withChoices } from '../choices';
import { defineAlgorithm, type Step } from '../define';

export const subsetsWithRepeats = defineAlgorithm<{ nums: number[] }>({
  title: 'Start with each value only once',
  python: `
def unique_subsets(nums: list[int]) -> list[list[int]]:
    nums = sorted(nums)
    result = []
    chosen = []

    def extend(start: int) -> None:
        result.append(chosen.copy())  # @add
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue  # @skip
            chosen.append(nums[i])  # @add
            extend(i + 1)
            chosen.pop()

    extend(0)
    return result
`,
  typescript: `
function uniqueSubsets(nums: number[]): number[][] {
  nums = nums.toSorted((a, b) => a - b);
  const result: number[][] = [];
  const chosen: number[] = [];

  function extend(start: number): void {
    result.push([...chosen]); // @add
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue; // @skip
      chosen.push(nums[i]); // @add
      extend(i + 1);
      chosen.pop();
    }
  }

  extend(0);
  return result;
}
`,
  call: { python: 'unique_subsets(nums)', typescript: 'uniqueSubsets(nums)' },
  input: { nums: [2, 1, 2] },
  alsoCheck: [{ nums: [] }, { nums: [3, 3, 3] }, { nums: [1, 2, 3] }, { nums: [2, 1, 2, 1] }],
  refuse: ({ nums }) => refuseNumbers(nums, 4),
  legend: {
    here: 'Here',
    waiting: 'On the way',
    lit: 'Finished',
    out: 'Skipped: same value, same parent',
  },
  *run({ nums: given }) {
    const nums = given.toSorted((a, b) => a - b);
    return yield* withChoices<number[][]>(function* (choices) {
      const result: number[][] = [];
      const chosen: number[] = [];
      const view = (i: number) => [
        {
          kind: 'row' as const,
          label: 'nums, sorted',
          values: nums,
          tones: i >= 0 ? { [i]: 'here' as const } : {},
        },
        { kind: 'tree' as const, label: 'number added', nodes: choices.nodes },
        {
          kind: 'vars' as const,
          items: [['result', result.map(listOf).join(' ')]] as [string, string][],
        },
      ];

      function* extend(id: string, start: number): Generator<Step> {
        for (let i = start; i < nums.length; i++) {
          const number = nums[i] as number;
          const child = `${id}-${i}`;
          if (i > start && number === nums[i - 1]) {
            choices.open({ id: child, parent: id, value: number, tone: 'out' });
            yield {
              at: 'skip',
              say: `After ${listOf(chosen)} we already went on with a ${number}. This one would give the same subsets, so skip it.`,
              view: view(i),
            };
            continue;
          }
          chosen.push(number);
          result.push([...chosen]);
          choices.tone(id, 'waiting');
          choices.open({ id: child, parent: id, value: number, tone: 'here' });
          yield {
            at: 'add',
            say: `Add ${number}. That gives ${listOf(chosen)}, which is new.`,
            view: view(i),
          };
          yield* extend(child, i + 1);
          chosen.pop();
          choices.tone(id, 'here');
        }
        choices.tone(id, 'lit');
      }

      choices.open({ id: 'root', value: 'start', tone: 'here' });
      result.push([]);
      yield {
        at: 'add',
        say: 'The empty subset counts too. Write it down.',
        view: view(-1),
      };
      yield* extend('root', 0);
      return result;
    });
  },
});
