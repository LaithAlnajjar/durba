import { expect, it } from 'vitest';
import { isRead, litSections } from './chapters';

const chapter = { topic: 'hashing', slug: 'counting', sections: ['start', 'one', 'two'] };
const reading = (sections: string[], completedAt: string | null) =>
  new Map([['hashing/counting', { sections, lastReadAt: '2026-12-01', completedAt }]]);

it('counts the parts you read, and only those the chapter still has', () => {
  expect(litSections(chapter, reading(['two', 'removed'], null))).toEqual(['two']);
  expect(isRead(chapter, reading(['start', 'one', 'two'], null))).toBe(true);
  expect(isRead(chapter, new Map())).toBe(false);
});

it('counts every part once you mark the chapter as completed', () => {
  expect(litSections(chapter, reading(['one'], '2026-12-01'))).toEqual(chapter.sections);
});
