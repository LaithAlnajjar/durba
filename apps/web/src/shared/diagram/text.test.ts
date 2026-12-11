import { expect, it } from 'vitest';
import { wrap } from './text';

it('breaks between words, and keeps a long word whole', () => {
  expect(wrap('save the order and its event', 12)).toEqual(['save the', 'order and', 'its event']);
  expect(wrap('unbreakable', 4)).toEqual(['unbreakable']);
});
