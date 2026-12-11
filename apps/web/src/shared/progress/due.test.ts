import { expect, it } from 'vitest';
import type { WrittenChapter } from './chapters';
import { dueProblems, dueQuestions, dueText } from './due';
import { dayOf } from './schedule';

const at = (day: number) => `2026-12-0${day}T12:00:00`;
const today = dayOf(at(8));

it('asks for the longest overdue problem first, and leaves out what can wait', () => {
  const tries = (day: number) => ({
    attempts: [{ id: '1', at: at(day), result: 'solved' as const, confidence: 3 }],
  });
  const tried = new Map([
    ['today', tries(4)],
    ['late', tries(1)],
    ['waiting', tries(6)],
  ]);
  const problems = ['never', 'today', 'late', 'waiting'].map((slug) => ({ slug }));
  expect(dueProblems(problems, tried, today).map((p) => p.slug)).toEqual(['late', 'today']);
});

it('asks new questions only from chapters you have read', () => {
  const chapter = (slug: string): WrittenChapter => ({
    topic: 'hashing',
    slug,
    title: slug,
    href: '',
    sections: ['start'],
  });
  const question = (name: string) => ({
    key: `hashing/${name}`,
    topic: 'hashing',
    chapter: name.split('/')[0] ?? '',
  });
  const questions = ['one/a', 'one/b', 'two/c', 'cheat-sheet/d'].map(question);
  const chapters = [chapter('one'), chapter('two')];
  const answers = new Map([
    ['hashing/one/b', { question: 'hashing/one/b', answers: [{ knew: false, at: at(7) }] }],
  ]);
  const ask = (...read: string[]) =>
    dueQuestions(
      questions,
      answers,
      chapters,
      new Map(
        read.map((c) => [
          `hashing/${c}`,
          { sections: ['start'], lastReadAt: at(1), completedAt: null },
        ]),
      ),
      today,
    ).map((q) => q.key.replace('hashing/', ''));

  expect(ask()).toEqual(['one/b']);
  expect(ask('one')).toEqual(['one/b', 'one/a']);
  expect(ask('one', 'two')).toEqual(['one/b', 'one/a', 'two/c', 'cheat-sheet/d']);
});

it('counts in words', () => {
  expect(dueText(1, 2)).toBe('1 question and 2 problems');
  expect(dueText(0, 1)).toBe('1 problem');
  expect(dueText(0, 0)).toBe('');
});
