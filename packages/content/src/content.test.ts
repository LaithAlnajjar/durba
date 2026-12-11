import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  pythonSyntaxErrors,
  runPython,
  runTypeScript,
  typeScriptSyntaxErrors,
} from '@lt/code-check';
import { algorithms } from '@lt/viz/algorithms';
import GithubSlugger from 'github-slugger';
import { describe, expect, it } from 'vitest';
import { diagrams } from '../diagrams';
import { practice } from '../practice';
import { allChapters, allCheatSheets } from './chapters';
import { topics } from './curriculum';
import { allDesigns } from './design';
import { glossary } from './glossary';
import { codeUnits } from './guide-code';
import { loadProblems } from './problems';
import { questionId, selfTestsIn } from './questions';

const guidesDir = join(import.meta.dirname, '../guides');
const chapters = allChapters(guidesDir);
const pages = [...chapters, ...allCheatSheets(guidesDir)];
const designs = allDesigns(join(import.meta.dirname, '../designs'));
const texts = [
  ...pages.map((p) => ({ ...p, path: join(guidesDir, p.file) })),
  ...designs.map((d) => ({ ...d, path: join(import.meta.dirname, '../designs', d.file) })),
];
const slugs = loadProblems(join(import.meta.dirname, '../problems')).map((p) => p.slug);

it('has unique topic slugs', () => {
  expect(new Set(topics.map((t) => t.slug)).size).toBe(topics.length);
});

it('loads every guide, with unique links', () => {
  expect(chapters.length).toBeGreaterThan(0);
  expect(new Set(chapters.map((c) => c.href)).size).toBe(chapters.length);
});

describe('guide code', () => {
  const units = texts.flatMap((c) => codeUnits(c.file, readFileSync(c.path, 'utf8')));
  const pick = (language: string, fragment: boolean) =>
    units.filter((u) => u.language === language && u.fragment === fragment);

  it('runs in Python', () => {
    expect(runPython(pick('python', false))).toEqual([]);
    expect(pythonSyntaxErrors(pick('python', true))).toEqual([]);
  }, 120_000);

  it('type checks and runs in TypeScript', () => {
    expect(runTypeScript(pick('typescript', false))).toEqual([]);
    expect(typeScriptSyntaxErrors(pick('typescript', true))).toEqual([]);
  }, 240_000);
});

it('has self-test questions that can be told apart and answered', () => {
  for (const c of pages) {
    const questions = selfTestsIn(c.body);
    expect(questions.length, c.file).toBe(c.body.split('<SelfTest').length - 1);
    expect(new Set(questions.map((q) => questionId(q.question))).size).toBe(questions.length);
    expect(questions.filter((q) => !q.answer)).toEqual([]);
  }
  for (const { file, patterns } of allCheatSheets(guidesDir)) {
    expect(new Set(patterns.map((p) => questionId(p.clue))).size, file).toBe(patterns.length);
  }
});

it('only uses visualizers and diagrams that exist', () => {
  for (const c of texts) {
    for (const [, id = ''] of c.body.matchAll(/<Visualizer[^>]*?algo="([^"]*)"/g)) {
      expect(Object.keys(algorithms), `${c.file} uses ${id}`).toContain(id);
    }
    for (const [, id = ''] of c.body.matchAll(/<Diagram[^>]*?id="([^"]*)"/g)) {
      expect(Object.keys(diagrams), `${c.file} uses ${id}`).toContain(id);
    }
  }
});

it('has practice lists that point at real problems, chapters and walkthroughs', () => {
  const wrong = practice.flatMap(({ topic, stages }) => {
    const written = chapters.filter((c) => c.topic === topic).map((c) => c.slug);
    const problems = stages.flatMap((s) => s.problems);
    return problems.flatMap((p) => [
      ...(slugs.includes(p.slug) ? [] : [`${topic}: no problem called ${p.slug}`]),
      ...(!p.chapter || written.includes(p.chapter) ? [] : [`${p.slug}: no chapter ${p.chapter}`]),
      ...(!p.visualizer || p.visualizer in algorithms ? [] : [`${p.slug}: no ${p.visualizer}`]),
      ...(problems.filter((other) => other.slug === p.slug).length > 1
        ? [`${topic}: ${p.slug} is listed twice`]
        : []),
    ]);
  });
  expect(wrong).toEqual([]);
});

it('only links to guide pages and headings that exist', () => {
  const known = new Map<string, Set<string>>([
    ...topics.map((t) => [`/learn/${t.slug}`, new Set<string>()] as const),
    ...pages.map((c) => [c.href, headingIds(c.body)] as const),
    ...slugs.map((slug) => [`/problems/${slug}`, new Set<string>()] as const),
    ...['/design', ...designs.map((d) => d.href)].map((href) => [href, new Set<string>()] as const),
  ]);
  const broken = texts.flatMap((c) =>
    [...c.body.matchAll(/(?:\]\(|href=")((?:\/learn|\/problems\/|\/design|#)[^)"]*)/g)].flatMap(
      ([, link = '']) => {
        const [path = '', heading] = link.split('#');
        const ids = known.get(path || c.href);
        return ids && (!heading || ids.has(heading)) ? [] : [`${c.file}: ${link}`];
      },
    ),
  );
  expect(broken).toEqual([]);
});

function headingIds(body: string): Set<string> {
  const slugger = new GithubSlugger();
  const prose = body.replace(/^```[\s\S]*?^```/gm, '');
  return new Set(
    [...prose.matchAll(/^#{2,6}\s+(.+?)\s*$/gm)].map(([, title = '']) =>
      slugger.slug(title.replace(/[*`$]/g, '')),
    ),
  );
}

it('explains every word of the glossary in a guide, in alphabetical order', () => {
  for (const { word, also = [], href } of glossary) {
    const body = chapters.find((c) => c.href === href)?.body.toLowerCase() ?? '';
    const ways = [word, ...also].map((w) => w.toLowerCase());
    expect(
      ways.some((w) => body.includes(w)),
      `${word}: ${href}`,
    ).toBe(true);
  }
  const words = glossary.map((t) => t.word);
  expect(words).toEqual(words.toSorted((a, b) => a.localeCompare(b)));
});
