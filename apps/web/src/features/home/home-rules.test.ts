import { describe, expect, it } from 'vitest';
import { type HomeChapter, nextChapter, problemToTry, shareRead } from './home-rules';

const chapter = (topic: string, slug: string): HomeChapter => ({
  topic,
  slug,
  title: slug,
  href: `/learn/${topic}/${slug}`,
  minutes: 20,
  sections: ['start', 'cost', 'wrap-up', 'more'],
  headings: ['', 'The cost', 'Wrap-up', 'More'],
});
const chapters = [chapter('arrays', 'one'), chapter('arrays', 'two'), chapter('hashing', 'three')];
const all = ['start', 'cost', 'wrap-up', 'more'];
const reading = (entries: Record<string, [sections: string[], day: number]>) =>
  new Map(
    Object.entries(entries).map(([key, [sections, day]]) => [
      key,
      { sections, lastReadAt: `2026-12-0${day}`, completedAt: null },
    ]),
  );

describe('the next chapter', () => {
  it('is the first one for a new account', () => {
    expect(nextChapter(chapters, new Map())).toMatchObject({
      chapter: { slug: 'one' },
      begun: false,
      href: '/learn/arrays/one',
      minutesLeft: 20,
    });
  });

  it('is the one you were in, at the part where you stopped', () => {
    const read = reading({ 'arrays/one': [['start'], 1], 'arrays/two': [['start', 'cost'], 2] });
    expect(nextChapter(chapters, read)).toMatchObject({
      chapter: { slug: 'two' },
      begun: true,
      href: '/learn/arrays/two#wrap-up',
      heading: 'Wrap-up',
      minutesLeft: 10,
    });
  });

  it('moves on once that one is finished, then comes back for what was left behind', () => {
    const next = (entries: Parameters<typeof reading>[0]) =>
      nextChapter(chapters, reading(entries))?.chapter.slug;
    expect(next({ 'arrays/one': [all, 1] })).toBe('two');
    expect(next({ 'hashing/three': [all, 1] })).toBe('one');
    expect(
      next({ 'arrays/one': [all, 1], 'arrays/two': [all, 2], 'hashing/three': [all, 3] }),
    ).toBeUndefined();
  });

  it('ignores parts that no longer exist', () => {
    expect(nextChapter(chapters, reading({ 'arrays/one': [['renamed'], 1] }))?.begun).toBe(false);
  });
});

it('offers the first problem of the topic that is not solved', () => {
  const problems = ['a', 'b'].map((slug) => ({ slug, title: slug, topic: 'arrays' }));
  expect(problemToTry(problems, 'arrays', new Map([['a', { status: 'solved' }]]))?.slug).toBe('b');
  expect(problemToTry(problems, 'arrays', new Map([['a', { status: 'helped' }]]))?.slug).toBe('a');
  expect(problemToTry(problems, 'hashing', new Map())).toBeUndefined();
});

it('counts a topic as read only when all its chapters are', () => {
  const arrays = chapters.slice(0, 2);
  expect(shareRead(arrays, reading({ 'arrays/one': [all, 1] }))).toBe(0.5);
  expect(shareRead(arrays, reading({ 'arrays/one': [all, 1], 'arrays/two': [all, 1] }))).toBe(1);
  expect(shareRead([], new Map())).toBe(0);
});
