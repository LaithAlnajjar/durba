import { join } from 'node:path';
import {
  pythonSyntaxErrors,
  runPython,
  runTypeScript,
  typeScriptSyntaxErrors,
} from '@lt/code-check';
import { describe, expect, it } from 'vitest';
import { practice } from '../practice';
import { durbaList } from '../problems/durba';
import { curriculum, findTopic, topics } from './curriculum';
import { codeUnits } from './guide-code';
import { patternTopics, topicOfPattern } from './problem-topics';
import { loadArticle, loadHints, loadOwnProblems, loadProblems, parseArticle } from './problems';

const dir = join(import.meta.dirname, '../problems');
const problems = loadProblems(dir);
const own = loadOwnProblems(dir);

it('reads the parts of a write-up and ignores headings inside code', () => {
  const article = parseArticle(
    [
      '## Prerequisites',
      '- Arrays',
      '## 1. Brute Force',
      '### Intuition',
      'Try all.',
      '### Algorithm',
      '1. Loop.',
      '::tabs-start',
      '```python',
      '## not a heading',
      'pass',
      '```',
      '::tabs-end',
      '### Time & Space Complexity',
      '- Time: $O(n)$',
      '## Common Pitfalls',
      '### Off by one',
      'Careful.',
    ].join('\n'),
  );
  expect(article).toEqual({
    prerequisites: '- Arrays',
    approaches: [
      {
        title: 'Brute Force',
        intuition: 'Try all.',
        algorithm: '1. Loop.',
        code: [{ language: 'python', code: '## not a heading\npass' }],
        complexity: '- Time: $O(n)$',
      },
    ],
    pitfalls: '### Off by one\nCareful.',
  });
});

describe('problem bank', () => {
  it('has the whole of each list, with unique links', () => {
    const size = (list: string) => problems.filter((p) => p.lists.some((l) => l === list)).length;
    expect([size('blind75'), size('neetcode150'), size('neetcode250'), size('coreSkills')]).toEqual(
      [75, 150, 250, 20],
    );
    expect(new Set(problems.map((p) => p.slug)).size).toBe(problems.length);
  });

  it('has a topic for every problem, from our lists or from its pattern', () => {
    expect(Object.values(topicOfPattern).filter((slug) => !findTopic(slug))).toEqual([]);
    const listed = new Set([
      ...practice.flatMap((t) => t.stages.flatMap((s) => s.problems)).map((p) => p.slug),
      ...durbaList.map((e) => e.slug),
    ]);
    const lost = problems.filter((p) => !listed.has(p.slug) && !topicOfPattern[p.pattern]);
    expect(lost.map((p) => p.slug)).toEqual([]);
  });

  it('has hints for every NeetCode 150 problem', () => {
    const hints = loadHints(dir);
    const missing = problems.filter((p) => p.lists.includes('neetcode150') && !hints[p.slug]);
    expect(missing).toEqual([]);
  });

  it('has solutions that parse, in Python and TypeScript', () => {
    const units = problems.flatMap((p) => {
      const article = loadArticle(dir, p.slug);
      if (!article) return [];
      expect(article.approaches.length, p.slug).toBeGreaterThan(0);
      return article.approaches.flatMap((a) =>
        a.code.map(({ language, code }) => ({ name: `${p.slug}: ${a.title}`, language, code })),
      );
    });
    expect(pythonSyntaxErrors(units.filter((u) => u.language === 'python'))).toEqual([]);
    expect(typeScriptSyntaxErrors(units.filter((u) => u.language === 'typescript'))).toEqual([]);
  }, 60_000);
});

describe('problems we wrote ourselves', () => {
  it('have an explained solution with its cost, in both languages', () => {
    for (const { slug, body } of own) {
      const { approaches, pitfalls } = parseArticle(body);
      expect(approaches.length, slug).toBeGreaterThan(0);
      for (const a of approaches) {
        expect([a.intuition, a.algorithm, a.complexity].every(Boolean), `${slug}: ${a.title}`).toBe(
          true,
        );
      }
      const languages = new Set(approaches.flatMap((a) => a.code.map((c) => c.language)));
      expect([...languages].sort(), slug).toEqual(['python', 'typescript']);
      expect(pitfalls, slug).not.toBe('');
    }
  });

  const units = own.flatMap((p) => codeUnits(`${p.slug}.md`, p.body));

  it('run in Python', () => {
    expect(runPython(units.filter((u) => u.language === 'python'))).toEqual([]);
  }, 120_000);

  it('type check and run in TypeScript', () => {
    expect(runTypeScript(units.filter((u) => u.language === 'typescript'))).toEqual([]);
  }, 240_000);
});

it('asks "which pattern?" about every topic except these', () => {
  const all = curriculum.flatMap((part) => part.topics.map((t) => t.slug));
  expect(patternTopics.filter((slug) => !all.includes(slug))).toEqual([]);
  expect(all.filter((slug) => !patternTopics.includes(slug))).toEqual([
    'solving-problems',
    'complexity',
    'language-toolkit',
    'arrays-strings',
    'linked-lists',
    'recursion',
    'binary-trees',
    'binary-search-trees',
    'tries',
    'spanning-trees',
    'maths-geometry',
    'range-trees',
    'string-algorithms',
    'advanced-graphs',
  ]);
});

describe('our own list', () => {
  const lessons = new Set(
    practice.flatMap((t) => t.stages.flatMap((s) => s.problems)).map((p) => p.slug),
  );

  it('holds problems we have, once each, under topics that exist', () => {
    const known = new Set(problems.map((p) => p.slug));
    expect(durbaList.filter((e) => !known.has(e.slug))).toEqual([]);
    expect(new Set(durbaList.map((e) => e.slug)).size).toBe(durbaList.length);
    const slugs = topics.map((t) => t.slug);
    expect(durbaList.filter((e) => !slugs.includes(e.topic))).toEqual([]);
  });

  it('says what each problem teaches, in one place only', () => {
    expect(durbaList.filter((e) => Boolean(e.teaches) === lessons.has(e.slug))).toEqual([]);
  });

  it('contains every problem we took the trouble to write', () => {
    const listed = new Set(durbaList.map((e) => e.slug));
    expect(own.filter((p) => !listed.has(p.slug)).map((p) => p.slug)).toEqual([]);
  });
});
