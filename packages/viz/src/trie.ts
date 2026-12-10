import type { Tone, TreeItem } from './views';

/** A trie for the walkthroughs. A node is named by the letters that lead to it. */
export class Trie {
  readonly paths: string[] = [''];
  readonly words = new Set<string>();

  constructor(words: string[] = []) {
    for (const word of words) this.add(word);
  }

  add(word: string): void {
    for (let end = 1; end <= word.length; end++) {
      const path = word.slice(0, end);
      if (!this.paths.includes(path)) this.paths.push(path);
    }
    this.words.add(word);
  }

  has(path: string): boolean {
    return this.paths.includes(path);
  }

  children(path: string): string[] {
    return this.paths.filter((p) => p.length === path.length + 1 && p.startsWith(path));
  }

  draw(
    tones: Record<string, Tone> = {},
    hidden: (path: string) => boolean = () => false,
  ): TreeItem[] {
    return this.paths.toSorted().map((path) => ({
      id: `t${path}`,
      value: path.at(-1) ?? 'root',
      parent: path ? `t${path.slice(0, -1)}` : undefined,
      tone: tones[path],
      note: this.words.has(path) && !hidden(path) ? 'word' : undefined,
      hidden: hidden(path),
    }));
  }
}

export const refuseWords = (words: string[]) =>
  words.length > 6 || words.some((w) => !/^[a-z]{1,7}$/.test(w))
    ? 'Use up to 6 words, in small letters from a to z, with up to 7 letters each.'
    : undefined;
