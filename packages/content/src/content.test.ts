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
import { allChapters } from './chapters';
import { topics } from './curriculum';
import { codeUnits } from './guide-code';

const guidesDir = join(import.meta.dirname, '../guides');
const chapters = allChapters(guidesDir);

it('has unique topic slugs', () => {
  expect(new Set(topics.map((t) => t.slug)).size).toBe(topics.length);
});

it('loads every guide, with unique links', () => {
  expect(chapters.length).toBeGreaterThan(0);
  expect(new Set(chapters.map((c) => c.href)).size).toBe(chapters.length);
});

describe('guide code', () => {
  const units = chapters.flatMap((c) => {
    const source = readFileSync(join(guidesDir, c.file), 'utf8');
    return codeUnits(c.file, source);
  });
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

it('only uses visualizers that exist', () => {
  for (const c of chapters) {
    for (const [, id = ''] of c.body.matchAll(/<Visualizer[^>]*?algo="([^"]*)"/g)) {
      expect(Object.keys(algorithms), `${c.file} uses ${id}`).toContain(id);
    }
  }
});

it('only links to guide pages and headings that exist', () => {
  const pages = new Map<string, Set<string>>([
    ...topics.map((t) => [`/learn/${t.slug}`, new Set<string>()] as const),
    ...chapters.map((c) => [c.href, headingIds(c.body)] as const),
  ]);
  const broken = chapters.flatMap((c) =>
    [...c.body.matchAll(/(?:\]\(|href=")((?:\/learn|#)[^)"]*)/g)].flatMap(([, link = '']) => {
      const [path = '', heading] = link.split('#');
      const ids = pages.get(path || c.href);
      return ids && (!heading || ids.has(heading)) ? [] : [`${c.file}: ${link}`];
    }),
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
