import { join } from 'node:path';
import { expect, it } from 'vitest';
import { diagrams } from '../diagrams';
import { topics } from './curriculum';
import { allDesigns, splitStages } from './design';
import { phaseAt, phases, rubric, totalMinutes } from './design-interview';
import { mistakesIn } from './diagram';

const designs = allDesigns(join(import.meta.dirname, '../designs'));

it('cuts a worked design at its main headings only', () => {
  const body =
    'Lost.\n\n## One\n\nText.\n\n### Small\n\n```python\n## not a heading\n```\n\n## Two\n\nMore.';
  expect(splitStages(body)).toEqual([
    { title: 'One', body: 'Text.\n\n### Small\n\n```python\n## not a heading\n```' },
    { title: 'Two', body: 'More.' },
  ]);
});

it('has designs with a worked answer, built on topics that exist', () => {
  const slugs = topics.map((t) => t.slug);
  for (const { file, stages, uses } of designs) {
    expect(stages.length, file).toBeGreaterThan(2);
    expect(stages.filter((s) => !s.body)).toEqual([]);
    expect(
      uses.filter((slug) => !slugs.includes(slug)),
      file,
    ).toEqual([]);
  }
});

it('draws diagrams without loose ends', () => {
  const wrong = Object.entries(diagrams).flatMap(([id, d]) =>
    mistakesIn(d).map((mistake) => `${id}: ${mistake}`),
  );
  expect(wrong).toEqual([]);
});

it('plans 40 minutes for a system and 35 for classes', () => {
  expect(totalMinutes(phases['high-level'])).toBe(40);
  expect(totalMinutes(phases['low-level'])).toBe(35);
});

it('knows which phase you should be in', () => {
  const plan = phases['low-level'];
  expect(phaseAt(plan, 0)).toBe(0);
  expect(phaseAt(plan, 4.9)).toBe(0);
  expect(phaseAt(plan, 5)).toBe(1);
  expect(phaseAt(plan, 34.9)).toBe(5);
  expect(phaseAt(plan, 35)).toBe('over');
});

it('names each criterion once', () => {
  for (const criteria of Object.values(rubric)) {
    expect(new Set(criteria.map((c) => c.id)).size).toBe(criteria.length);
  }
});
