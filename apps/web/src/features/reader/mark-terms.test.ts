import type { Root } from 'mdast';
import { expect, it } from 'vitest';
import { markTerms } from './mark-terms';

const term = (word: string, also?: string[]) => ({ word, also, meaning: '', href: '/learn/x' });
const text = (value: string) => ({ type: 'text' as const, value });

/** The words that became terms in these paragraphs. */
function marked(...paragraphs: Root['children']) {
  const tree: Root = { type: 'root', children: paragraphs };
  markTerms([term('prefix sum', ['prefix sums']), term('DAG')])()(tree);
  return JSON.stringify(tree).match(/"name":"Term".*?"value":"([^"]*)"\}\]/g)?.length ?? 0;
}

it('marks the first use of a word, however it is written', () => {
  expect(marked({ type: 'paragraph', children: [text('Prefix sums and a prefix sum.')] })).toBe(1);
  expect(marked({ type: 'paragraph', children: [text('A DAG has prefix sums.')] })).toBe(2);
});

it('leaves headings, links, bold words and longer words alone', () => {
  expect(marked({ type: 'heading', depth: 2, children: [text('DAG')] })).toBe(0);
  expect(marked({ type: 'paragraph', children: [text('DAGGER')] })).toBe(0);
  expect(
    marked({
      type: 'paragraph',
      children: [
        { type: 'strong', children: [text('DAG')] },
        { type: 'link', url: '/learn', children: [text('prefix sum')] },
      ],
    }),
  ).toBe(0);
});
