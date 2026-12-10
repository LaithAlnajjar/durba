import { defineAlgorithm, type Step } from '../define';
import type { Tone } from '../views';

export const wordSearch = defineAlgorithm<{ board: string[][]; word: string }>({
  title: 'Mark the way in, clear it on the way out',
  python: `
def exists(board: list[list[str]], word: str) -> bool:
    def follow(r: int, c: int, i: int) -> bool:
        if i == len(word):
            return True
        if not (0 <= r < len(board) and 0 <= c < len(board[0])):
            return False
        if board[r][c] != word[i]:
            return False
        board[r][c] = "#"  # @step
        found = any(
            follow(r + dr, c + dc, i + 1)
            for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0))
        )
        board[r][c] = word[i]  # @back
        return found

    return any(
        follow(r, c, 0)  # @start
        for r in range(len(board))
        for c in range(len(board[0]))
    )
`,
  typescript: `
function exists(board: string[][], word: string): boolean {
  function follow(r: number, c: number, i: number): boolean {
    if (i === word.length) return true;
    if (board[r]?.[c] !== word[i]) return false;
    board[r][c] = '#'; // @step
    const found =
      follow(r, c + 1, i + 1) ||
      follow(r + 1, c, i + 1) ||
      follow(r, c - 1, i + 1) ||
      follow(r - 1, c, i + 1);
    board[r][c] = word[i]; // @back
    return found;
  }

  return board.some((row, r) => row.some((_, c) => follow(r, c, 0))); // @start
}
`,
  call: { python: 'exists(board, word)', typescript: 'exists(board, word)' },
  input: {
    board: [
      ['d', 's', 's', 'a'],
      ['d', 'e', 'e', 's'],
      ['e', 'd', 's', 'd'],
    ],
    word: 'seeds',
  },
  alsoCheck: [
    { board: [['a']], word: 'a' },
    { board: [['a', 'b']], word: 'aba' },
    {
      board: [
        ['a', 'a'],
        ['a', 'b'],
      ],
      word: 'aaab',
    },
    {
      board: [
        ['a', 'b'],
        ['c', 'd'],
      ],
      word: 'abcd',
    },
  ],
  refuse: ({ board, word }) =>
    board.length < 1 ||
    board.length > 4 ||
    board.some(
      (row) =>
        row.length !== board[0]?.length || row.length > 4 || row.some((v) => !/^[a-z]$/.test(v)),
    )
      ? 'Use a board of up to 4 by 4 small letters, with equally long rows.'
      : /^[a-z]{1,7}$/.test(word)
        ? undefined
        : 'Use a word of 1 to 7 small letters.',
  legend: { here: 'Here', waiting: 'Marked as used', found: 'The word', out: 'Dead end' },
  *run({ board, word }) {
    const path: [number, number][] = [];
    const key = ([r, c]: [number, number]) => `${r},${c}`;
    const view = (tone: Tone, left?: [number, number]) => {
      const cells: Record<string, Tone> = {};
      for (const [i, cell] of path.entries()) {
        const last = i === path.length - 1;
        cells[key(cell)] = tone === 'found' ? 'found' : last ? 'here' : 'waiting';
      }
      if (left) cells[key(left)] = 'out';
      const letters: Record<number, Tone> = Object.fromEntries(path.map((_, i) => [i, 'lit']));
      if (path.length && tone !== 'found') letters[path.length - 1] = 'here';
      return [
        {
          kind: 'row' as const,
          label: 'word',
          values: [...word],
          tones: letters,
          noIndex: true,
        },
        { kind: 'grid' as const, label: 'board', rows: board, tones: cells },
      ];
    };

    function* follow(r: number, c: number, i: number): Generator<Step, boolean> {
      if (board[r]?.[c] !== word[i] || path.some(([a, b]) => a === r && b === c)) return false;
      path.push([r, c]);
      const done = i === word.length - 1;
      yield {
        at: i === 0 ? ['start', 'step'] : 'step',
        say: done
          ? `${word[i]} is the last letter. The word is on the board.`
          : i === 0
            ? `The word starts with ${word[0]}, so start here. Mark the square, and look for ${word[1]} next to it.`
            : `Here's the ${word[i]}. Mark it, and look for ${word[i + 1]} next to it.`,
        view: view(done ? 'found' : 'here'),
      };
      if (done) return true;
      for (const [dr, dc] of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ] as const) {
        if (yield* follow(r + dr, c + dc, i + 1)) return true;
      }
      path.pop();
      yield {
        at: 'back',
        say: `No unmarked ${word[i + 1]} next to this ${word[i]}${i === 0 ? ' leads on' : ''}. Clear the mark and step back.`,
        view: view('here', [r, c]),
      };
      return false;
    }

    for (let r = 0; r < board.length; r++) {
      for (let c = 0; c < (board[0]?.length ?? 0); c++) {
        if (yield* follow(r, c, 0)) return true;
      }
    }
    return false;
  },
});
