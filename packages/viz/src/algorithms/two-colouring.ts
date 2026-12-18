import { defineAlgorithm } from '../define';
import { Graph, refuseGraph } from '../graph';
import type { Tone } from '../views';

export const twoColouring = defineAlgorithm<{ n: number; edges: [number, number][] }>({
  title: 'Every neighbour goes to the other team',
  python: `
from collections import deque

def two_teams(n: int, edges: list[list[int]]) -> bool:
    graph = [[] for _ in range(n)]
    for a, b in edges:
        graph[a].append(b)
        graph[b].append(a)

    team = [None] * n
    for start in range(n):
        if team[start] is not None:
            continue
        team[start] = 0  # @start
        queue = deque([start])  # @start
        while queue:
            node = queue.popleft()
            for other in graph[node]:
                if team[other] is None:
                    team[other] = 1 - team[node]  # @assign
                    queue.append(other)  # @assign
                elif team[other] == team[node]:
                    return False  # @clash
    return True  # @end
`,
  typescript: `
function twoTeams(n: number, edges: number[][]): boolean {
  const graph: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    graph[a].push(b);
    graph[b].push(a);
  }

  const team: (0 | 1 | null)[] = new Array(n).fill(null);
  for (let start = 0; start < n; start++) {
    if (team[start] !== null) continue;
    team[start] = 0; // @start
    const queue = [start]; // @start
    for (const node of queue) {
      for (const other of graph[node]) {
        if (team[other] === null) {
          team[other] = team[node] === 0 ? 1 : 0; // @assign
          queue.push(other); // @assign
        } else if (team[other] === team[node]) {
          return false; // @clash
        }
      }
    }
  }
  return true; // @end
}
`,
  call: { python: 'two_teams(n, edges)', typescript: 'twoTeams(n, edges)' },
  input: {
    n: 6,
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 3],
    ],
  },
  alsoCheck: [
    { n: 1, edges: [] },
    {
      n: 4,
      edges: [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 0],
      ],
    },
    {
      n: 5,
      edges: [
        [0, 1],
        [2, 3],
        [3, 4],
        [4, 2],
      ],
    },
  ],
  refuse: ({ n, edges }) => refuseGraph(n, edges),
  legend: { lit: 'Team 0', waiting: 'Team 1', found: 'Two in the same team' },
  *run({ n, edges }) {
    const graph = new Graph(n, edges, { label: 'who can’t be in the same team' });
    const team: (0 | 1 | null)[] = new Array(n).fill(null);
    const queue: number[] = [];
    const view = (here?: number, clash?: number[], edge?: number) => [
      graph.draw(
        Object.fromEntries(
          team.flatMap((t, i): [number, Tone][] => {
            if (clash?.includes(i)) return [[i, 'found']];
            return t === null ? [] : [[i, t === 0 ? 'lit' : 'waiting']];
          }),
        ),
        edge === undefined ? {} : { [edge]: clash ? 'found' : 'here' },
        Object.fromEntries(team.flatMap((t, i) => (t === null ? [] : [[i, `team ${t}`]]))),
      ),
      { kind: 'queue' as const, label: 'queue', items: [...queue] },
      {
        kind: 'vars' as const,
        items: [['looking from', here ?? '–']] as [string, string | number][],
      },
    ];

    for (let start = 0; start < n; start++) {
      if (team[start] !== null) continue;
      team[start] = 0;
      queue.push(start);
      yield {
        at: 'start',
        say: `${start} has no team yet. Put it in team 0. Which one doesn't matter.`,
        view: view(),
      };
      while (queue.length > 0) {
        const node = queue.shift() as number;
        for (const { to, edge } of graph.neighbours(node)) {
          if (team[to] === null) {
            team[to] = team[node] === 0 ? 1 : 0;
            queue.push(to);
            yield {
              at: 'assign',
              say: `${node} is in team ${team[node]}, so its neighbour ${to} has to go to team ${team[to]}.`,
              view: view(node, undefined, edge),
            };
          } else if (team[to] === team[node]) {
            yield {
              at: 'clash',
              say: `${node} and ${to} are neighbours, and both are in team ${team[node]}. Two teams aren't enough.`,
              view: view(node, [node, to], edge),
            };
            return false;
          }
        }
      }
    }
    yield {
      at: 'end',
      say: 'Every edge joins two different teams, so two teams are enough.',
      view: view(),
    };
    return true;
  },
});
