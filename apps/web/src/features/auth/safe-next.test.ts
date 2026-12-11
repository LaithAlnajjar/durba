import { expect, it } from 'vitest';
import { safeNext } from './safe-next';

it('keeps paths on this site', () => {
  expect(safeNext('/learn/hashing?x=1#top')).toBe('/learn/hashing?x=1#top');
});

it.each([
  undefined,
  ['/learn', 'https://evil.test'],
  '',
  'https://evil.test',
  '//evil.test',
  '/\\evil.test',
  '/\t/evil.test',
  'javascript:alert(1)',
])('sends %j home', (next) => {
  expect(safeNext(next)).toBe('/');
});
