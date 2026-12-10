import { expect, it } from 'vitest';
import { splitSections } from './sections';

it('splits at headings, ignores code comments and numbers repeated ids', () => {
  const sections = splitSections(
    [
      'Intro',
      '## The `key`',
      'Text',
      '```python',
      '## not a heading',
      '```',
      '### Detail',
      '## Detail',
    ].join('\n'),
  );
  expect(sections.map((s) => [s.id, s.level])).toEqual([
    ['', 1],
    ['the-key', 2],
    ['detail', 3],
    ['detail-1', 2],
  ]);
  expect(sections[1]?.text).toContain('## not a heading');
});
