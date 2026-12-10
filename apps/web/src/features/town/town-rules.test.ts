import { describe, expect, it } from 'vitest';
import type { WrittenChapter } from '@/shared/progress/chapters';
import { doorsToKnockOn, litWindows } from './town-rules';

const chapter = (topic: string, slug: string): WrittenChapter => ({
  topic,
  slug,
  title: slug,
  href: `/learn/${topic}/${slug}`,
  sections: ['start', 'cost', 'wrap-up'],
});
const chapters = [chapter('arrays', 'one'), chapter('arrays', 'two'), chapter('hashing', 'three')];
const problems = [{ slug: 'two-sum', title: 'Two Sum', topic: 'arrays' }];
const reading = (entries: Record<string, [sections: string[], day: number]>) =>
  new Map(
    Object.entries(entries).map(([key, [sections, day]]) => [
      key,
      { sections, lastReadAt: `2026-12-0${day}` },
    ]),
  );

describe('lit windows', () => {
  const lit = (sections: string[]) =>
    litWindows(6, 2, chapters.slice(0, 2), reading({ 'arrays/one': [sections, 1] }));

  it('lights one for a first section and never all before the topic is finished', () => {
    expect(lit([])).toBe(0);
    expect(lit(['start'])).toBe(1);
    expect(lit(['start', 'cost', 'wrap-up'])).toBe(3);
  });

  it('is full only when every planned chapter is read', () => {
    const all = ['start', 'cost', 'wrap-up'];
    const read = reading({ 'arrays/one': [all, 1], 'arrays/two': [all, 2] });
    expect(litWindows(6, 2, chapters.slice(0, 2), read)).toBe(6);
    expect(litWindows(6, 9, chapters.slice(0, 2), read)).toBe(1);
  });
});

describe('doors to knock on', () => {
  const titles = (read: ReturnType<typeof reading>, tried = new Map()) =>
    doorsToKnockOn(chapters, problems, read, tried).map((d) => d.title);

  it('starts at the beginning', () => {
    expect(titles(new Map())).toEqual(['one', 'Two Sum']);
  });

  it('finishes the open chapter before offering the next one', () => {
    expect(titles(reading({ 'arrays/one': [['start'], 1] }))).toEqual(['one', 'two', 'Two Sum']);
  });

  it('skips what is finished or solved, and wraps around to chapters left behind', () => {
    const read = reading({ 'hashing/three': [['start', 'cost', 'wrap-up'], 3] });
    expect(titles(read)).toEqual(['one']);
    expect(titles(new Map(), new Map([['two-sum', { status: 'solved' }]]))).toEqual(['one']);
  });

  it('puts reviews first and never shows more than three', () => {
    const read = reading({ 'arrays/one': [['start'], 1] });
    const doors = doorsToKnockOn(chapters, problems, read, new Map(), '2 questions');
    expect(doors.map((d) => d.title)).toEqual(['Review', 'one', 'two']);
  });

  it('ignores sections that no longer exist', () => {
    const read = reading({ 'arrays/one': [['renamed'], 1] });
    expect(doorsToKnockOn(chapters, [], read, new Map())[0]?.why).toBe('3 parts still dark.');
  });
});
