import { defineAlgorithm } from '../define';
import type { MapView } from '../views';

export const groupAnagrams = defineAlgorithm<{ words: string[] }>({
  title: 'Give every word a key its group shares',
  python: `
def group_anagrams(words: list[str]) -> list[list[str]]:
    groups: dict[str, list[str]] = {}
    for word in words:
        key = "".join(sorted(word))  # @key
        groups.setdefault(key, []).append(word)  # @store
    return list(groups.values())  # @end
`,
  typescript: `
function groupAnagrams(words: string[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const word of words) {
    const key = [...word].sort().join(''); // @key
    const group = groups.get(key); // @store
    if (group) group.push(word); // @store
    else groups.set(key, [word]); // @store
  }
  return [...groups.values()]; // @end
}
`,
  call: { python: 'group_anagrams(words)', typescript: 'groupAnagrams(words)' },
  input: { words: ['tea', 'pot', 'eat', 'top', 'ant', 'ate'] },
  alsoCheck: [{ words: [] }, { words: ['a'] }, { words: ['ab', 'ba', 'abb'] }],
  refuse: ({ words }) =>
    words.length > 8 || words.some((w) => w.length > 6)
      ? 'Use up to eight words of at most six letters.'
      : undefined,
  legend: { here: 'In hand', lit: 'Already in a group' },
  *run({ words }) {
    const groups = new Map<string, string[]>();
    const view = (i: number, key?: string) => {
      const map: MapView = {
        kind: 'map',
        label: 'groups: key, words',
        entries: [...groups].map(([k, group]): [string, string] => [k, group.join(', ')]),
      };
      if (key !== undefined) map.here = key;
      return [
        {
          kind: 'row' as const,
          label: 'words',
          values: words,
          tones: Object.fromEntries(
            words
              .slice(0, i + 1)
              .map((_, k) => [k, k === i ? ('here' as const) : ('lit' as const)]),
          ),
        },
        map,
      ];
    };
    for (const [i, word] of words.entries()) {
      const key = [...word].sort().join('');
      yield {
        at: 'key',
        say: `Sort the letters of "${word}" to get its key, "${key}".`,
        view: view(i),
      };
      const isNew = !groups.has(key);
      groups.set(key, [...(groups.get(key) ?? []), word]);
      yield {
        at: 'store',
        say: isNew
          ? `No group has the key "${key}" yet, so "${word}" starts one.`
          : `"${key}" is already there, so "${word}" joins ${groups.get(key)?.slice(0, -1).join(' and ')}.`,
        view: view(i, key),
        row: { Word: word, Key: key, 'Group after': groups.get(key)?.join(', ') ?? '' },
      };
    }
    yield {
      at: 'end',
      say: `${groups.size} different keys, so ${groups.size} groups.`,
      view: view(words.length),
    };
    return [...groups.values()];
  },
});
