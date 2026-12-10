import { defineAlgorithm, type Step } from '../define';
import type { TreeItem } from '../views';

export const fibonacciCalls = defineAlgorithm<{ n: number }>({
  title: 'Every call that fib makes',
  python: `
def fib(n: int) -> int:
    if n <= 1:  # @base
        return n  # @base
    left = fib(n - 1)  # @left
    right = fib(n - 2)  # @right
    return left + right  # @combine
`,
  typescript: `
function fib(n: number): number {
  if (n <= 1) return n; // @base
  const left = fib(n - 1); // @left
  const right = fib(n - 2); // @right
  return left + right; // @combine
}
`,
  call: { python: 'fib(n)', typescript: 'fib(n)' },
  input: { n: 4 },
  alsoCheck: [{ n: 0 }, { n: 1 }, { n: 6 }],
  refuse: ({ n }) =>
    Number.isInteger(n) && n >= 0 && n <= 6 ? undefined : 'Use a whole number from 0 to 6.',
  legend: { here: 'Running now', waiting: 'Waiting for a call below it', lit: 'Finished' },
  *run({ n }) {
    const nodes = plan(n);
    let calls = 0;
    let deepest = 0;
    const open: TreeItem[] = [];
    const view = () => [
      { kind: 'tree' as const, label: 'calls', nodes },
      {
        kind: 'vars' as const,
        items: [
          ['calls so far', calls],
          ['open now', open.length],
          ['most open at once', deepest],
        ] as [string, number][],
      },
    ];

    function* call(id: string, value: number): Generator<Step, number> {
      const node = nodes.find((item) => item.id === id) as TreeItem;
      const caller = open.at(-1);
      if (caller) caller.tone = 'waiting';
      open.push(node);
      calls++;
      deepest = Math.max(deepest, open.length);
      node.hidden = false;
      node.tone = 'here';

      let answer = value;
      if (value > 1) {
        yield {
          at: 'left',
          say: `fib(${value}) needs fib(${value - 1}) and fib(${value - 2}). It asks for fib(${value - 1}) first.`,
          view: view(),
        };
        const left = yield* call(`${id}l`, value - 1);
        yield {
          at: 'right',
          say: `fib(${value - 1}) was ${left}. Now fib(${value}) asks for fib(${value - 2}).`,
          view: view(),
        };
        const right = yield* call(`${id}r`, value - 2);
        answer = left + right;
        node.note = `= ${answer}`;
        yield {
          at: 'combine',
          say: `fib(${value}) has both answers: ${left} + ${right} = ${answer}.`,
          view: view(),
        };
      } else {
        node.note = `= ${answer}`;
        yield { at: 'base', say: `fib(${value}) is ${value}. It calls nothing.`, view: view() };
      }
      node.tone = 'lit';
      open.pop();
      if (caller) caller.tone = 'here';
      return answer;
    }

    return yield* call('root', n);
  },
});

/** Every call in the order it will happen, hidden until it does. */
function plan(n: number, id = 'root', parent?: string): TreeItem[] {
  const node: TreeItem = { id, value: n, parent, hidden: true };
  if (n <= 1) return [node];
  return [node, ...plan(n - 1, `${id}l`, id), ...plan(n - 2, `${id}r`, id)];
}
