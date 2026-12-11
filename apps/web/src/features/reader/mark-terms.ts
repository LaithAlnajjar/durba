import type { Term } from '@lt/content/glossary';
import type { PhrasingContent, Root, RootContent } from 'mdast';

/**
 * Turns the first use of each glossary word into a `<Term>`. Only running text counts: not headings,
 * links, code or bold words, because a bold word is being explained right there.
 */
export function markTerms(glossary: Term[]) {
  return () => (tree: Root) => {
    const left = new Map(
      glossary.flatMap((t) => [t.word, ...(t.also ?? [])].map((w) => [w.toLowerCase(), t])),
    );
    if (left.size === 0) return;
    const words = [...left.keys()].sort((a, b) => b.length - a.length);
    const pattern = new RegExp(`\\b(${words.join('|')})\\b`, 'gi');

    const split = (text: string): PhrasingContent[] => {
      const parts: PhrasingContent[] = [];
      let from = 0;
      for (const match of text.matchAll(pattern)) {
        const term = left.get(match[0].toLowerCase());
        if (!term) continue;
        for (const word of [term.word, ...(term.also ?? [])]) left.delete(word.toLowerCase());
        parts.push(
          { type: 'text', value: text.slice(from, match.index) },
          termNode(term, match[0]),
        );
        from = match.index + match[0].length;
      }
      return [...parts, { type: 'text', value: text.slice(from) }];
    };

    const walk = (node: RootContent) => {
      if (node.type === 'paragraph') {
        node.children = node.children.flatMap((c) => (c.type === 'text' ? split(c.value) : [c]));
      } else if (node.type === 'list' || node.type === 'listItem') {
        node.children.forEach(walk);
      }
    };
    tree.children.forEach(walk);
  };
}

const termNode = (term: Term, text: string): PhrasingContent => ({
  type: 'mdxJsxTextElement',
  name: 'Term',
  attributes: [
    { type: 'mdxJsxAttribute', name: 'meaning', value: term.meaning },
    { type: 'mdxJsxAttribute', name: 'href', value: term.href },
  ],
  children: [{ type: 'text', value: text }],
});
