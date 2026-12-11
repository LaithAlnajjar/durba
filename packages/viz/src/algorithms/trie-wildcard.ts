import { defineAlgorithm, type Step } from '../define';
import { refuseWords, Trie } from '../trie';
import type { Tone } from '../views';

export const trieWildcard = defineAlgorithm<{ words: string[]; pattern: string }>({
  title: 'A dot tries every branch',
  python: `
class Node:
    def __init__(self):
        self.children = {}
        self.is_word = False

def matches(words: list[str], pattern: str) -> bool:
    root = Node()
    for word in words:
        node = root
        for letter in word:
            node = node.children.setdefault(letter, Node())
        node.is_word = True

    def search(node: Node, i: int) -> bool:
        if i == len(pattern):
            return node.is_word  # @end
        if pattern[i] == ".":
            return any(search(child, i + 1) for child in node.children.values())  # @dot
        child = node.children.get(pattern[i])  # @letter, missing
        return child is not None and search(child, i + 1)  # @letter, missing

    return search(root, 0)
`,
  typescript: `
class Node {
  children = new Map<string, Node>();
  isWord = false;
}

function matches(words: string[], pattern: string): boolean {
  const root = new Node();
  for (const word of words) {
    let node = root;
    for (const letter of word) {
      if (!node.children.has(letter)) node.children.set(letter, new Node());
      node = node.children.get(letter)!;
    }
    node.isWord = true;
  }

  function search(node: Node, i: number): boolean {
    if (i === pattern.length) return node.isWord; // @end
    if (pattern[i] === '.') {
      return [...node.children.values()].some((child) => search(child, i + 1)); // @dot
    }
    const child = node.children.get(pattern[i]); // @letter, missing
    return child !== undefined && search(child, i + 1); // @letter, missing
  }

  return search(root, 0);
}
`,
  call: { python: 'matches(words, pattern)', typescript: 'matches(words, pattern)' },
  input: { words: ['bad', 'ban', 'dad', 'mad'], pattern: '.an' },
  alsoCheck: [
    { words: ['bad', 'dad', 'man'], pattern: '.an' },
    { words: ['a', 'ab'], pattern: '..' },
    { words: ['a', 'ab'], pattern: 'b' },
    { words: ['abc'], pattern: 'ab' },
    { words: ['tip', 'top'], pattern: 't..' },
  ],
  refuse: ({ words, pattern }) =>
    /^[a-z.]{0,7}$/.test(pattern)
      ? refuseWords(words)
      : 'The pattern may have up to 7 small letters and dots.',
  legend: { here: 'Here', waiting: 'On the way', out: 'Dead end', found: 'Match' },
  *run({ words, pattern }) {
    const trie = new Trie(words);
    const tones: Record<string, Tone> = {};
    const view = (i: number) => [
      {
        kind: 'row' as const,
        label: 'pattern',
        values: [...pattern],
        tones: i < pattern.length ? { [i]: 'here' as const } : {},
        noIndex: true,
      },
      { kind: 'tree' as const, label: 'trie', nodes: trie.draw(tones) },
    ];

    function* search(path: string, i: number): Generator<Step, boolean> {
      const place = path ? `"${path}"` : 'the root';
      tones[path] = 'here';
      if (i === pattern.length) {
        const ok = trie.words.has(path);
        tones[path] = ok ? 'found' : 'out';
        yield {
          at: 'end',
          say: ok
            ? `The pattern is used up, and "${path}" is a word. Match.`
            : `The pattern is used up, but ${place} isn't marked as a word.`,
          view: view(i),
        };
        return ok;
      }
      const letter = pattern[i] as string;
      if (letter === '.') {
        const children = trie
          .children(path)
          .toSorted((a, b) => trie.paths.indexOf(a) - trie.paths.indexOf(b));
        yield {
          at: 'dot',
          say: children.length
            ? `A dot at ${place}: try ${children.map((c) => c.at(-1)).join(', ')}, one after the other.`
            : `A dot at ${place}, but nothing follows.`,
          view: view(i),
        };
        tones[path] = 'waiting';
        for (const child of children) if (yield* search(child, i + 1)) return true;
        tones[path] = 'out';
        return false;
      }
      const child = path + letter;
      if (!trie.has(child)) {
        tones[path] = 'out';
        yield {
          at: 'missing',
          say: `${place === 'the root' ? 'The root' : place} has no child ${letter}. This way is a dead end.`,
          view: view(i),
        };
        return false;
      }
      yield { at: 'letter', say: `At ${place}, follow the letter ${letter}.`, view: view(i) };
      tones[path] = 'waiting';
      const ok = yield* search(child, i + 1);
      if (!ok) tones[path] = 'out';
      return ok;
    }

    return yield* search('', 0);
  },
});
