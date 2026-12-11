import { curriculum } from '@lt/content';
import { describe, expect, it } from 'vitest';
import { COLUMNS, places, ROWS } from './places';

const topics = curriculum.flatMap((part) => part.topics);
const optional = ['range-trees', 'string-algorithms', 'advanced-graphs'];

describe('places on the map', () => {
  it('has every topic that isn’t optional', () => {
    const missing = topics.filter((t) => !places[t.slug]).map((t) => t.slug);
    expect(missing).toEqual(optional);
  });

  it('only leads down, or along a row', () => {
    for (const { slug, needs } of topics) {
      for (const need of needs) {
        const [from, to] = [places[need], places[slug]];
        if (from && to) expect(from[1] < to[1] || from[0] < to[0], `${need} → ${slug}`).toBe(true);
      }
    }
  });

  it('leaves room between neighbours', () => {
    const all = Object.entries(places);
    for (const [slug, [x, y]] of all) {
      expect(x >= 0.5 && x <= COLUMNS - 0.5 && y < ROWS, slug).toBe(true);
      const tooClose = all.filter(([s, p]) => s !== slug && p[1] === y && Math.abs(p[0] - x) < 1);
      expect(tooClose, slug).toEqual([]);
    }
  });
});
