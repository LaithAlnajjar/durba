import { defineAlgorithm } from '../define';
import { forest, wayUp } from '../forest';
import type { Tone } from '../views';

export const joinGroups = defineAlgorithm<{ n: number; pairs: [number, number][] }>({
  title: 'One root per group',
  python: `
def join_all(n: int, pairs: list[list[int]]) -> list[int]:
    parent = list(range(n))  # @start

    def find(x: int) -> int:
        while parent[x] != x:
            x = parent[x]  # @find
        return x

    for a, b in pairs:
        root_a, root_b = find(a), find(b)  # @find
        if root_a != root_b:
            parent[root_b] = root_a  # @join
    return parent
`,
  typescript: `
function joinAll(n: number, pairs: number[][]): number[] {
  const parent = Array.from({ length: n }, (_, i) => i); // @start

  function find(x: number): number {
    while (parent[x] !== x) x = parent[x]; // @find
    return x;
  }

  for (const [a, b] of pairs) {
    const rootA = find(a), rootB = find(b); // @find
    if (rootA !== rootB) parent[rootB] = rootA; // @join
  }
  return parent;
}
`,
  call: { python: 'join_all(n, pairs)', typescript: 'joinAll(n, pairs)' },
  input: {
    n: 7,
    pairs: [
      [0, 1],
      [2, 3],
      [4, 5],
      [1, 3],
      [2, 0],
      [6, 4],
    ],
  },
  alsoCheck: [
    { n: 1, pairs: [] },
    {
      n: 4,
      pairs: [
        [3, 2],
        [2, 1],
        [1, 0],
      ],
    },
  ],
  refuse: ({ n, pairs }) => {
    if (!Number.isInteger(n) || n < 1 || n > 8) return 'Use 1 to 8 people.';
    if (pairs.length > 12) return 'Use up to 12 pairs.';
    const inside = (x: unknown) => Number.isInteger(x) && Number(x) >= 0 && Number(x) < n;
    return pairs.some(([a, b]) => !inside(a) || !inside(b))
      ? `Each pair is two numbers from 0 to ${n - 1}.`
      : undefined;
  },
  legend: { here: 'The pair', waiting: 'The way up', found: 'Root' },
  *run({ n, pairs }) {
    const parent = Array.from({ length: n }, (_, i) => i);
    const view = (tones: Record<number, Tone> = {}) => [
      forest(parent, tones),
      { kind: 'row' as const, label: 'parent', values: [...parent], tones },
      {
        kind: 'vars' as const,
        items: [['groups', parent.filter((p, i) => p === i).length]] as [string, number][],
      },
    ];
    yield {
      at: 'start',
      say: 'Everyone is alone, so everyone is their own root.',
      view: view(),
    };
    for (const [a, b] of pairs) {
      const ways = [wayUp(parent, a), wayUp(parent, b)] as const;
      const rootA = ways[0].at(-1) as number;
      const rootB = ways[1].at(-1) as number;
      const tones: Record<number, Tone> = {};
      for (const node of ways.flat()) tones[node] = 'waiting';
      tones[a] = 'here';
      tones[b] = 'here';
      tones[rootA] = 'found';
      tones[rootB] = 'found';
      const climb = (node: number, root: number) =>
        node === root ? `${node} is a root` : `${node} leads up to ${root}`;
      yield {
        at: 'find',
        say:
          rootA === rootB
            ? `${a} and ${b}: both have the root ${rootA}, so they already belong together.`
            : `${a} and ${b}: ${climb(a, rootA)}, and ${climb(b, rootB)}. Two groups.`,
        view: view(tones),
      };
      if (rootA === rootB) continue;
      parent[rootB] = rootA;
      yield {
        at: 'join',
        say: `Let root ${rootB} point at root ${rootA}. Everyone below ${rootB} comes along.`,
        view: view({ [rootA]: 'found', [rootB]: 'here' }),
      };
    }
    return parent;
  },
});
