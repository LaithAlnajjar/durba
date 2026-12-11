import { expect, it } from 'vitest';
import { findQuote, quoteAt } from './quotes';

const text = 'A heap is a tree. A heap is not sorted.';

it('finds the same words again, even if they come up twice', () => {
  const second = text.lastIndexOf('heap');
  const quote = quoteAt(text, second, second + 4);
  expect(quote?.quote).toBe('heap');
  expect(quote && findQuote(text, quote)).toBe(second);
  expect(quote && findQuote(`New first line. ${text}`, quote)).toBe(second + 16);
});

it('leaves out space around the selection', () => {
  const quote = quoteAt(text, 1, 7);
  expect(quote).toEqual({ quote: 'heap', before: 'A ' });
  expect(quoteAt(text, 1, 2)).toBeUndefined();
});

it('falls back to the words alone, and says when they are gone', () => {
  expect(findQuote('The heap', { quote: 'heap', before: 'A ' })).toBe(4);
  expect(findQuote('A stack', { quote: 'heap', before: 'A ' })).toBe(-1);
});
