import { defineAlgorithm } from '../define';
import { forest, wayUp } from '../forest';
import type { Tone } from '../views';

export const shortenTheWay = defineAlgorithm<{ parent: number[]; asks: number[] }>({
  title: 'Nobody walks the long way twice',
  python: `
def ask_all(parent: list[int], asks: list[int]) -> list[int]:
    steps = []
    for x in asks:
        root, count = x, 0
        while parent[root] != root:
            root = parent[root]  # @climb
            count += 1  # @climb
        steps.append(count)
        while parent[x] != root:
            parent[x], x = root, parent[x]  # @point
    return steps
`,
  typescript: `
function askAll(parent: number[], asks: number[]): number[] {
  const steps: number[] = [];
  for (let x of asks) {
    let root = x, count = 0;
    while (parent[root] !== root) {
      root = parent[root]; // @climb
      count++; // @climb
    }
    steps.push(count);
    while (parent[x] !== root) {
      const next = parent[x]; // @point
      parent[x] = root; // @point
      x = next; // @point
    }
  }
  return steps;
}
`,
  call: { python: 'ask_all(parent, asks)', typescript: 'askAll(parent, asks)' },
  input: { parent: [0, 0, 1, 2, 3, 2], asks: [4, 4, 5] },
  alsoCheck: [
    { parent: [0], asks: [0] },
    { parent: [1, 2, 3, 3], asks: [0, 1, 0] },
  ],
  refuse: ({ parent, asks }) => {
    const n = parent.length;
    const inside = (x: number) => Number.isInteger(x) && x >= 0 && x < n;
    if (n < 1 || n > 8 || !parent.every(inside)) {
      return 'Use 1 to 8 parents, each the number of a place in the list.';
    }
    for (let node = 0; node < n; node++) {
      let at = node;
      for (let i = 0; i < n; i++) at = parent[at] as number;
      if (parent[at] !== at) return 'Following the parents has to end at a root.';
    }
    return asks.length < 1 || asks.length > 6 || !asks.every(inside)
      ? `Ask 1 to 6 times, for numbers from 0 to ${n - 1}.`
      : undefined;
  },
  legend: {
    here: 'We ask for this one',
    waiting: 'On the way up',
    found: 'Root',
    lit: 'Now points at the root',
  },
  *run({ parent: given, asks }) {
    const parent = [...given];
    const steps: number[] = [];
    const view = (tones: Record<number, Tone>) => [
      forest(parent, tones),
      { kind: 'row' as const, label: 'parent', values: [...parent], tones },
      { kind: 'row' as const, label: 'steps for each question', values: [...steps], noIndex: true },
    ];
    for (const x of asks) {
      const way = wayUp(parent, x);
      const root = way.at(-1) as number;
      steps.push(way.length - 1);
      const tones: Record<number, Tone> = {};
      for (const node of way) tones[node] = 'waiting';
      tones[x] = 'here';
      tones[root] = 'found';
      const count = way.length - 1;
      yield {
        at: 'climb',
        say:
          count === 0
            ? `Ask for the root of ${x}. It's a root itself.`
            : `Ask for the root of ${x}. It takes ${count} step${count > 1 ? 's' : ''} up to ${root}.`,
        view: view(tones),
      };
      const moved = way.slice(0, -2);
      if (moved.length === 0) continue;
      for (const node of moved) {
        parent[node] = root;
        tones[node] = 'lit';
      }
      yield {
        at: 'point',
        say: `We know the root now. So let ${moved.join(', ').replace(/, (\d+)$/, ' and $1')} point straight at ${root}.`,
        view: view(tones),
      };
    }
    return steps;
  },
});
