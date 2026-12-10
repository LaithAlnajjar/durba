import { defineAlgorithm } from '../define';
import { refuseWords, Trie } from '../trie';
import type { Tone } from '../views';

export const trieInsert = defineAlgorithm<{ words: string[] }>({
  title: 'Words share the path of their common start',
  python: `
class Node:
    def __init__(self):
        self.children = {}
        self.is_word = False

def build(words: list[str]) -> Node:
    root = Node()
    for word in words:
        node = root  # @start
        for letter in word:
            if letter not in node.children:
                node.children[letter] = Node()  # @new
            node = node.children[letter]  # @new, follow
        node.is_word = True  # @end
    return root
`,
  typescript: `
class Node {
  children = new Map<string, Node>();
  isWord = false;
}

function build(words: string[]): Node {
  const root = new Node();
  for (const word of words) {
    let node = root; // @start
    for (const letter of word) {
      if (!node.children.has(letter)) node.children.set(letter, new Node()); // @new
      node = node.children.get(letter)!; // @new, follow
    }
    node.isWord = true; // @end
  }
  return root;
}
`,
  call: {
    python:
      '(lambda count: count(count, build(words)))(lambda f, n: 1 + sum(f(f, c) for c in n.children.values()))',
    typescript:
      '(function count(n: Node): number { return 1 + [...n.children.values()].reduce((sum, c) => sum + count(c), 0); })(build(words))',
  },
  input: { words: ['car', 'cat', 'care', 'do'] },
  alsoCheck: [{ words: [] }, { words: ['a'] }, { words: ['tea', 'ten', 'tea'] }],
  refuse: ({ words }) => refuseWords(words),
  legend: { here: 'Here', lit: 'Walked just now', found: 'Newly built' },
  *run({ words }) {
    const all = new Trie(words);
    const built = new Trie();
    const view = (word: string, at: number, tones: Record<string, Tone>) => [
      {
        kind: 'row' as const,
        label: 'word',
        values: [...word],
        tones: at >= 0 && at < word.length ? { [at]: 'here' as const } : {},
        noIndex: true,
      },
      {
        kind: 'tree' as const,
        label: 'trie',
        nodes: all
          .draw(tones, (path) => !built.has(path))
          .map((node) => ({
            ...node,
            note: built.words.has(node.id.slice(1)) ? 'word' : undefined,
          })),
      },
    ];
    for (const word of words) {
      const tones: Record<string, Tone> = { '': 'here' };
      yield { at: 'start', say: `Add "${word}". Start at the root.`, view: view(word, -1, tones) };
      for (const [i, letter] of [...word].entries()) {
        const path = word.slice(0, i + 1);
        const isNew = !built.has(path);
        if (isNew) built.paths.push(path);
        tones[word.slice(0, i)] = 'lit';
        tones[path] = isNew ? 'found' : 'here';
        yield {
          at: isNew ? 'new' : 'follow',
          say: isNew
            ? `There's no ${letter} here yet. Build a node for it.`
            : `An earlier word already went to ${letter}. Follow it.`,
          view: view(word, i, tones),
        };
      }
      built.words.add(word);
      yield {
        at: 'end',
        say: `"${word}" ends here, so mark this node as a word.`,
        view: view(word, word.length, tones),
        row: { Word: word, 'Nodes so far': built.paths.length },
      };
    }
    return built.paths.length;
  },
});
