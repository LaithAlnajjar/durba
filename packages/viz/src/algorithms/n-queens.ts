import { defineAlgorithm, type Step } from '../define';
import type { Tone } from '../views';

export const nQueens = defineAlgorithm<{ n: number }>({
  title: 'One queen per row, and three sets to check',
  python: `
def first_board(n: int) -> list[int]:
    columns, falling, rising = set(), set(), set()
    queens = []  # queens[r] is the column of the queen in row r

    def place(r: int) -> bool:
        if r == n:
            return True  # @done
        for c in range(n):
            if c in columns or r - c in falling or r + c in rising:
                continue
            columns.add(c)  # @place
            falling.add(r - c)  # @place
            rising.add(r + c)  # @place
            queens.append(c)  # @place
            if place(r + 1):
                return True
            queens.pop()  # @undo
            columns.remove(c)  # @undo
            falling.remove(r - c)  # @undo
            rising.remove(r + c)  # @undo
        return False  # @stuck

    place(0)
    return queens
`,
  typescript: `
function firstBoard(n: number): number[] {
  const columns = new Set<number>();
  const falling = new Set<number>();
  const rising = new Set<number>();
  const queens: number[] = []; // queens[r] is the column of the queen in row r

  function place(r: number): boolean {
    if (r === n) return true; // @done
    for (let c = 0; c < n; c++) {
      if (columns.has(c) || falling.has(r - c) || rising.has(r + c)) continue;
      columns.add(c); // @place
      falling.add(r - c); // @place
      rising.add(r + c); // @place
      queens.push(c); // @place
      if (place(r + 1)) return true;
      queens.pop(); // @undo
      columns.delete(c); // @undo
      falling.delete(r - c); // @undo
      rising.delete(r + c); // @undo
    }
    return false; // @stuck
  }

  place(0);
  return queens;
}
`,
  call: { python: 'first_board(n)', typescript: 'firstBoard(n)' },
  input: { n: 4 },
  alsoCheck: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 5 }],
  refuse: ({ n }) =>
    Number.isInteger(n) && n >= 1 && n <= 5 ? undefined : 'Use a whole number from 1 to 5.',
  legend: { here: 'New queen', waiting: 'Queens so far', out: 'Attacked', found: 'A solution' },
  *run({ n }) {
    const queens: number[] = [];
    const attacked = (r: number, c: number) =>
      queens.some((at, row) => row !== r && (at === c || Math.abs(at - c) === Math.abs(row - r)));
    const view = (done = false) => {
      const tones: Record<string, Tone> = {};
      const rows = Array.from({ length: n }, (_, r) =>
        Array.from({ length: n }, (_, c) => {
          if (queens[r] === c) {
            tones[`${r},${c}`] = done ? 'found' : r === queens.length - 1 ? 'here' : 'waiting';
            return 'Q';
          }
          if (!done && r >= queens.length && attacked(r, c)) tones[`${r},${c}`] = 'out';
          return '';
        }),
      );
      const list = (values: number[]) => values.toSorted((a, b) => a - b).join(' ') || 'none';
      return [
        { kind: 'grid' as const, label: 'board', rows, tones },
        {
          kind: 'vars' as const,
          items: [
            ['columns', list(queens)],
            ['falling (r - c)', list(queens.map((c, r) => r - c))],
            ['rising (r + c)', list(queens.map((c, r) => r + c))],
          ] as [string, string][],
        },
      ];
    };

    function* place(r: number): Generator<Step, boolean> {
      if (r === n) {
        yield {
          at: 'done',
          say: `Every row has its queen, and nobody attacks anybody. That's a solution.`,
          view: view(true),
        };
        return true;
      }
      for (let c = 0; c < n; c++) {
        if (attacked(r, c)) continue;
        queens.push(c);
        yield {
          at: 'place',
          say: `Row ${r}: column ${c} is safe. Put a queen there, and note its column and both diagonals.`,
          view: view(),
        };
        if (yield* place(r + 1)) return true;
        queens.pop();
        yield {
          at: 'undo',
          say: `Take the queen in row ${r}, column ${c} off again, and try further right.`,
          view: view(),
        };
      }
      yield {
        at: 'stuck',
        say: `${r === 0 ? 'No column in row 0 leads to a solution. There is none.' : `No safe square is left in row ${r}. The queen above has to move.`}`,
        view: view(),
      };
      return false;
    }

    yield* place(0);
    return queens;
  },
});
