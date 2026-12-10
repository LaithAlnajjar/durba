import { listOf, withChoices } from '../choices';
import { defineAlgorithm, type Step } from '../define';

export const combinationSum = defineAlgorithm<{ numbers: number[]; target: number }>({
  title: 'Never look back, and stop when it gets too large',
  python: `
def combinations(numbers: list[int], target: int) -> list[list[int]]:
    numbers = sorted(numbers)
    result = []
    chosen = []

    def extend(start: int, left: int) -> None:
        if left == 0:
            result.append(chosen.copy())  # @found
            return
        for i in range(start, len(numbers)):
            if numbers[i] > left:
                break  # @stop
            chosen.append(numbers[i])  # @add
            extend(i, left - numbers[i])  # @add
            chosen.pop()  # @undo

    extend(0, target)
    return result
`,
  typescript: `
function combinations(numbers: number[], target: number): number[][] {
  numbers = numbers.toSorted((a, b) => a - b);
  const result: number[][] = [];
  const chosen: number[] = [];

  function extend(start: number, left: number): void {
    if (left === 0) {
      result.push([...chosen]); // @found
      return;
    }
    for (let i = start; i < numbers.length; i++) {
      if (numbers[i] > left) break; // @stop
      chosen.push(numbers[i]); // @add
      extend(i, left - numbers[i]); // @add
      chosen.pop(); // @undo
    }
  }

  extend(0, target);
  return result;
}
`,
  call: { python: 'combinations(numbers, target)', typescript: 'combinations(numbers, target)' },
  input: { numbers: [2, 3, 5], target: 7 },
  alsoCheck: [
    { numbers: [2], target: 3 },
    { numbers: [4, 2], target: 8 },
    { numbers: [5, 3, 4], target: 8 },
  ],
  refuse: ({ numbers, target }) =>
    numbers.length < 1 ||
    numbers.length > 4 ||
    new Set(numbers).size !== numbers.length ||
    numbers.some((n) => !Number.isInteger(n) || n < 2) ||
    !(Number.isInteger(target) && target >= 1 && target <= 9)
      ? 'Use up to 4 different whole numbers from 2 up, and a target from 1 to 9.'
      : undefined,
  legend: {
    here: 'Here',
    waiting: 'On the way',
    found: 'Reaches the target',
    lit: 'Finished',
    out: 'Dead end',
  },
  *run({ numbers: given, target }) {
    const numbers = given.toSorted((a, b) => a - b);
    return yield* withChoices<number[][]>(function* (choices) {
      const result: number[][] = [];
      const chosen: number[] = [];
      const view = (start: number) => [
        {
          kind: 'row' as const,
          label: 'numbers',
          values: numbers,
          range: { from: start, to: numbers.length - 1, label: 'allowed' },
        },
        { kind: 'tree' as const, label: 'number added, and what is left', nodes: choices.nodes },
        {
          kind: 'vars' as const,
          items: [
            ['chosen', listOf(chosen)],
            ['result', result.map(listOf).join(' ') || 'empty'],
          ] as [string, string][],
        },
      ];

      /** Says whether anything was found at or below this node. */
      function* extend(id: string, start: number, left: number): Generator<Step, boolean> {
        if (left === 0) {
          result.push([...chosen]);
          choices.tone(id, 'found');
          yield {
            at: 'found',
            say: `Nothing is left, so ${listOf(chosen)} adds up to ${target}. Write it down.`,
            view: view(start),
          };
          return true;
        }
        let any = false;
        for (let i = start; i < numbers.length; i++) {
          const number = numbers[i] as number;
          if (number > left) {
            choices.tone(id, 'here');
            yield {
              at: 'stop',
              say: `${number} is more than the ${left} that ${left === 1 ? 'is' : 'are'} left${i === numbers.length - 1 ? '' : ', and all later ones are larger still'}. Stop here.`,
              view: view(start),
            };
            break;
          }
          const child = `${id}-${i}`;
          chosen.push(number);
          choices.tone(id, 'waiting');
          choices.open({
            id: child,
            parent: id,
            value: number,
            note: `${left - number} left`,
            tone: 'here',
          });
          yield {
            at: 'add',
            say: `Add ${number}. ${left} - ${number} = ${left - number} left. From here on, nothing before ${number} may be used.`,
            view: view(i),
          };
          any = (yield* extend(child, i, left - number)) || any;
          chosen.pop();
        }
        choices.tone(id, any ? 'lit' : 'out');
        return any;
      }

      choices.open({ id: 'root', value: 'start', note: `${target} left`, tone: 'here' });
      yield* extend('root', 0, target);
      return result;
    });
  },
});
