import { describe, expect, it } from 'vitest';
import { curriculum } from './curriculum';

const topics = curriculum.flatMap((part) => part.topics);

describe('curriculum', () => {
  it('only builds on topics that come earlier, so nothing can depend on itself', () => {
    const seen = new Set<string>();
    for (const topic of topics) {
      expect(
        topic.needs.filter((slug) => !seen.has(slug)),
        topic.slug,
      ).toEqual([]);
      seen.add(topic.slug);
    }
  });

  it('connects every topic except the first', () => {
    expect(topics.filter((t) => t.needs.length === 0).map((t) => t.slug)).toEqual([
      'solving-problems',
    ]);
  });
});
