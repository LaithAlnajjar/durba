import { join } from 'node:path';
import { expect, it } from 'vitest';
import { allChapters } from './chapters';
import { topics } from './curriculum';

it('has unique topic slugs', () => {
  expect(new Set(topics.map((t) => t.slug)).size).toBe(topics.length);
});

it('loads every guide, with unique links', () => {
  const chapters = allChapters(join(import.meta.dirname, '../guides'));
  expect(chapters.length).toBeGreaterThan(0);
  expect(new Set(chapters.map((c) => c.href)).size).toBe(chapters.length);
});
