import { defineAlgorithm, type Step } from '../define';
import type { TreeItem } from '../views';

export const stairsWithMemo = defineAlgorithm<{ n: number }>({
  title: 'Ask each question once',
  python: `
def count_ways(n: int) -> int:
    known: dict[int, int] = {}

    def ways(left: int) -> int:
        if left < 0:
            return 0  # @past
        if left == 0:
            return 1  # @top
        if left in known:
            return known[left]  # @known
        known[left] = ways(left - 1) + ways(left - 3)  # @work
        return known[left]

    return ways(n)
`,
  typescript: `
function countWays(n: number): number {
  const known = new Map<number, number>();

  function ways(left: number): number {
    if (left < 0) return 0; // @past
    if (left === 0) return 1; // @top
    const before = known.get(left);
    if (before !== undefined) return before; // @known
    const answer = ways(left - 1) + ways(left - 3); // @work
    known.set(left, answer);
    return answer;
  }

  return ways(n);
}
`,
  call: { python: 'count_ways(n)', typescript: 'countWays(n)' },
  input: { n: 6 },
  alsoCheck: [{ n: 0 }, { n: 1 }, { n: 3 }, { n: 10 }],
  refuse: ({ n }) =>
    Number.isInteger(n) && n >= 0 && n <= 10 ? undefined : 'Use a whole number from 0 to 10.',
  legend: {
    here: 'Asked now',
    waiting: 'Waiting',
    lit: 'Worked out',
    found: 'Looked up in known',
  },
  *run({ n }) {
    const nodes = plan(n);
    const known: [number, number][] = [];
    const view = (here?: number) => [
      { kind: 'tree' as const, label: 'calls: steps left', nodes },
      { kind: 'map' as const, label: 'known', entries: [...known], here },
    ];

    function* ways(id: string, left: number): Generator<Step, number> {
      const steps = left === 1 ? '1 step' : `${left} steps`;
      const node = nodes.find((item) => item.id === id) as TreeItem;
      node.hidden = false;
      node.tone = 'here';
      if (left <= 0) {
        const answer = left === 0 ? 1 : 0;
        node.note = `= ${answer}`;
        yield {
          at: left === 0 ? 'top' : 'past',
          say:
            left === 0
              ? 'No steps left: you are at the top. That is 1 way.'
              : `${left} steps left: you would have jumped past the top. That is 0 ways.`,
          view: view(),
        };
        node.tone = 'lit';
        return answer;
      }
      const before = known.find(([key]) => key === left);
      if (before) {
        node.tone = 'found';
        node.note = `= ${before[1]}`;
        yield {
          at: 'known',
          say: `${steps} left was asked before. The answer is ${before[1]}, with no calls below.`,
          view: view(left),
        };
        return before[1];
      }
      yield {
        at: 'work',
        say: `${steps} left is new. Ask about ${left - 1}, then about ${left - 3}.`,
        view: view(),
      };
      node.tone = 'waiting';
      const one = yield* ways(`${id}a`, left - 1);
      const three = yield* ways(`${id}b`, left - 3);
      const answer = one + three;
      known.push([left, answer]);
      node.tone = 'lit';
      node.note = `= ${answer}`;
      yield {
        at: 'work',
        say: `${steps} left: ${one} + ${three} = ${answer} ${answer === 1 ? 'way' : 'ways'}. Write it down.`,
        view: view(left),
        row: { 'Steps left': left, 'After 1': one, 'After 3': three, Ways: answer },
      };
      return answer;
    }

    return yield* ways('root', n);
  },
});

/** The calls that will happen, in order: a number that was asked before has nothing below it. */
function plan(n: number): TreeItem[] {
  const nodes: TreeItem[] = [];
  const asked = new Set<number>();
  const visit = (left: number, id: string, parent?: string) => {
    nodes.push({ id, value: left, parent, hidden: true });
    if (left <= 0 || asked.has(left)) return;
    visit(left - 1, `${id}a`, id);
    visit(left - 3, `${id}b`, id);
    asked.add(left);
  };
  visit(n, 'root');
  return nodes;
}
