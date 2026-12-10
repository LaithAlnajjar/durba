import { join } from 'node:path';
import { pythonSyntaxErrors, typeScriptSyntaxErrors } from '@lt/code-check';
import { describe, expect, it } from 'vitest';
import { loadArticle, loadHints, loadProblems, parseArticle } from './problems';

const dir = join(import.meta.dirname, '../problems');
const problems = loadProblems(dir);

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
