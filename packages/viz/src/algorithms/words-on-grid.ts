import { defineAlgorithm, type Step } from '../define';
import { refuseWords, Trie } from '../trie';
import type { Tone } from '../views';

export const wordsOnGrid = defineAlgorithm<{ board: string[][]; words: string[] }>({
  title: 'Walk the board and the trie together',
  python: `
def find_words(board: list[list[str]], words: list[str]) -> list[str]:
    root = {}
    for word in words:
        node = root
        for letter in word:
            node = node.setdefault(letter, {})
        node["word"] = word

    found = []

    def walk(r: int, c: int, node: dict) -> None:
        if not (0 <= r < len(board) and 0 <= c < len(board[0])):
            return
        letter = board[r][c]
        if letter not in node:
            return
        child = node[letter]  # @step
        if "word" in child:  # @word
            found.append(child.pop("word"))  # @word
        board[r][c] = "#"  # @step
        for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            walk(r + dr, c + dc, child)
        board[r][c] = letter  # @back
        if not child:
            del node[letter]  # @prune

    for r in range(len(board)):
        for c in range(len(board[0])):
            walk(r, c, root)
    return found
`,
  typescript: `
interface Node {
  children: Map<string, Node>;
  word?: string;
}

function findWords(board: string[][], words: string[]): string[] {
  const root: Node = { children: new Map() };
  for (const word of words) {
    let node = root;
    for (const letter of word) {
      if (!node.children.has(letter)) node.children.set(letter, { children: new Map() });
      node = node.children.get(letter)!;
    }
    node.word = word;
  }

  const found: string[] = [];

  function walk(r: number, c: number, node: Node): void {
    const letter = board[r]?.[c];
    const child = node.children.get(letter); // @step
    if (!child) return;
    if (child.word !== undefined) { // @word
      found.push(child.word); // @word
      child.word = undefined; // @word
    }
    board[r][c] = '#'; // @step
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) walk(r + dr, c + dc, child);
    board[r][c] = letter; // @back
    if (child.children.size === 0 && child.word === undefined) node.children.delete(letter); // @prune
  }

  board.forEach((row, r) => row.forEach((_, c) => walk(r, c, root)));
  return found;
}
`,
  call: { python: 'find_words(board, words)', typescript: 'findWords(board, words)' },
  input: {
    board: [
      ['c', 'a', 't'],
      ['o', 'r', 's'],
      ['d', 'e', 'n'],
    ],
    words: ['cat', 'care', 'cod', 'cup'],
  },
  alsoCheck: [
    { board: [['a']], words: ['a', 'b'] },
    { board: [['a', 'b']], words: ['aba'] },
    { board: [['a', 'a']], words: ['aa', 'a'] },
  ],
  refuse: ({ board, words }) =>
    board.length < 1 ||
    board.length > 4 ||
    board.some(
      (r) => r.length !== board[0]?.length || r.length > 4 || r.some((v) => !/^[a-z]$/.test(v)),
    )
      ? 'Use a board of up to 4 by 4 small letters, with equally long rows.'
      : refuseWords(words),
  legend: { here: 'Here', waiting: 'On the path', found: 'A word ends here', out: 'Cut off' },
  *run({ board, words }) {
    const trie = new Trie(words);
    const gone = new Set<string>();
    const found: string[] = [];
    const path: [number, number][] = [];
    let prefix = '';
    const view = (end?: 'found') => {
      const cells: Record<string, Tone> = {};
      const tones: Record<string, Tone> = {};
      for (const p of gone) tones[p] = 'out';
      path.forEach(([r, c], i) => {
        const last = i === path.length - 1;
        cells[`${r},${c}`] = last ? (end ?? 'here') : 'waiting';
        tones[prefix.slice(0, i + 1)] = last ? (end ?? 'here') : 'waiting';
      });
      return [
        { kind: 'grid' as const, label: 'board', rows: board, tones: cells },
        { kind: 'tree' as const, label: 'trie', nodes: trie.draw(tones) },
        {
          kind: 'vars' as const,
          items: [['found', found.join(', ') || 'none']] as [string, string][],
        },
      ];
    };

    function* walk(r: number, c: number): Generator<Step> {
      const letter = board[r]?.[c];
      const next = prefix + letter;
      if (letter === undefined || !trie.has(next) || gone.has(next)) return;
      if (path.some(([a, b]) => a === r && b === c)) return;
      path.push([r, c]);
      prefix = next;
      if (trie.words.has(next)) {
        found.push(next);
        yield {
          at: 'word',
          say: `"${next}" is a word. Note it, and take the mark off so it isn't found twice.`,
          view: view('found'),
        };
        trie.words.delete(next);
      } else {
        yield {
          at: 'step',
          say: `The trie has "${next}", so step on ${letter} and look at its neighbours.`,
          view: view(),
        };
      }
      for (const [dr, dc] of [
        [0, 1],
        [1, 0],
        [0, -1],
        [-1, 0],
      ] as const) {
        yield* walk(r + dr, c + dc);
      }
      const useless =
        !trie.words.has(next) && trie.children(next).every((child) => gone.has(child));
      if (useless) {
        gone.add(next);
        path.pop();
        prefix = next.slice(0, -1);
        yield {
          at: 'prune',
          say: `Nothing is left to find below "${next}". Cut it off the trie, and step back.`,
          view: view(),
        };
        return;
      }
      path.pop();
      prefix = next.slice(0, -1);
      yield {
        at: 'back',
        say: `No way on from "${next}" here. Step back.`,
        view: view(),
      };
    }

    for (let r = 0; r < board.length; r++) {
      for (let c = 0; c < (board[0]?.length ?? 0); c++) yield* walk(r, c);
    }
    return found;
  },
});
