import { describe, expect, it } from 'vitest';
import { currentHeading, parseRead, START, sectionState } from './reading-rules';

describe('currentHeading', () => {
  const headings = [
    { id: 'model', top: -400 },
    { id: 'cost', top: 80 },
    { id: 'wrap-up', top: 600 },
  ];

  it('is the last heading past the line', () => {
    expect(currentHeading(headings, 120, false)).toBe('cost');
  });

  it('is the start before any heading is reached', () => {
    expect(currentHeading([{ id: 'model', top: 900 }], 120, false)).toBe(START);
  });

  it('is the last heading at the end of the page, even if it never reaches the line', () => {
    expect(currentHeading(headings, 120, true)).toBe('wrap-up');
  });
});

it('shows where you are even when that section is already read', () => {
  const read = new Set(['model', 'cost']);
  expect(sectionState('cost', 'cost', read)).toBe('here');
  expect(sectionState('model', 'cost', read)).toBe('read');
  expect(sectionState('wrap-up', 'cost', read)).toBe('ahead');
});

it('ignores saved sections that are broken or no longer exist', () => {
  expect([...parseRead('["model","renamed"]', ['start', 'model'])]).toEqual(['model']);
  expect(parseRead('not json', ['model']).size).toBe(0);
  expect(parseRead('{"a":1}', ['model']).size).toBe(0);
  expect(parseRead(null, ['model']).size).toBe(0);
});
