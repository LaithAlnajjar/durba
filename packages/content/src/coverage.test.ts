import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allChapters } from './chapters';
import { type Concept, coverage, type Importance } from './coverage';
import { topics } from './curriculum';

const chapters = allChapters(join(import.meta.dirname, '../guides'));
const report = join(import.meta.dirname, '../../../docs/interview-prep/COVERAGE.md');
const START = '<!-- coverage:start -->';
const END = '<!-- coverage:end -->';

const plain = (text: string) => text.replace(/[*`$]/g, '').trim();

function headings(body: string): string[] {
  const prose = body.replace(/^```[\s\S]*?^```/gm, '');
  return [...prose.matchAll(/^#{2,6}\s+(.+?)\s*$/gm)].map(([, title = '']) => plain(title));
}

/** Why `at` points nowhere, if it does. */
function problemWith(topic: string, at: string): string | undefined {
  const [path = '', heading] = at.split('#');
  const [chapterTopic, slug] = path.includes('/') ? path.split('/') : [topic, path];
  const chapter = chapters.find((c) => c.topic === chapterTopic && c.slug === slug);
  if (!chapter) return `no chapter ${chapterTopic}/${slug}`;
  if (heading && !headings(chapter.body).includes(plain(heading))) {
    return `no heading "${heading}" in ${chapterTopic}/${slug}`;
  }
  return undefined;
}

describe('coverage', () => {
  it('has a concept list for every topic, and for nothing else', () => {
    expect(Object.keys(coverage).toSorted()).toEqual(topics.map((t) => t.slug).toSorted());
  });

  it('points every concept at a chapter and heading that exist', () => {
    const wrong = Object.entries(coverage).flatMap(([topic, concepts]) =>
      concepts.flatMap((c) => {
        if (c.gap?.kind === 'missing')
          return c.at ? [`${topic}: ${c.name} is missing but has at`] : [];
        if (!c.at) return [`${topic}: ${c.name} has no at`];
        const problem = problemWith(topic, c.at);
        return problem ? [`${topic}: ${c.name}: ${problem}`] : [];
      }),
    );
    expect(wrong).toEqual([]);
  });

  it('names each concept once per topic', () => {
    for (const [topic, concepts] of Object.entries(coverage)) {
      const names = concepts.map((c) => c.name);
      expect(new Set(names).size, topic).toBe(names.length);
    }
  });

  it('matches docs/interview-prep/COVERAGE.md (UPDATE_COVERAGE=1 rewrites it)', () => {
    const current = existsSync(report) ? readFileSync(report, 'utf8') : '';
    const start = current.indexOf(START);
    const end = current.indexOf(END);
    expect(start, `${report} needs ${START} and ${END}`).toBeGreaterThanOrEqual(0);
    const wanted = `${current.slice(0, start)}${START}\n\n${generated()}\n${current.slice(end)}`;
    if (process.env.UPDATE_COVERAGE) writeFileSync(report, wanted);
    else expect(current).toBe(wanted);
  });
});

const RANK: Record<Importance, number> = { core: 0, common: 1, rare: 2 };

/** A Markdown table with padded columns, as Biome formats it. */
function table(rows: (string | number)[][]): string[] {
  const cells = rows.map((row) => row.map(String));
  const widths = (cells[0] ?? []).map((_, i) =>
    Math.max(...cells.map((row) => row[i]?.length ?? 0)),
  );
  const line = (row: string[]) =>
    `| ${row.map((cell, i) => cell.padEnd(widths[i] ?? 0)).join(' | ')} |`;
  const [header = [], ...body] = cells;
  return [line(header), line(widths.map((w) => '-'.repeat(w))), ...body.map(line)];
}

/** The part of COVERAGE.md that is made from the concept lists. */
function generated(): string {
  const order = topics.map((t) => t.slug);
  const title = (slug: string) => topics.find((t) => t.slug === slug)?.title ?? slug;
  const count = (concepts: Concept[], kind?: 'missing' | 'thin') =>
    concepts.filter((c) => c.gap?.kind === kind).length;

  const summary = order.map((slug) => {
    const concepts = coverage[slug] ?? [];
    return [title(slug), count(concepts), count(concepts, 'thin'), count(concepts, 'missing')];
  });

  const gaps = Object.entries(coverage)
    .flatMap(([topic, concepts]) => concepts.filter((c) => c.gap).map((c) => ({ topic, ...c })))
    .toSorted(
      (a, b) =>
        RANK[a.importance] - RANK[b.importance] ||
        Number(a.gap?.kind === 'thin') - Number(b.gap?.kind === 'thin') ||
        order.indexOf(a.topic) - order.indexOf(b.topic),
    )
    .map((c) => {
      const where = c.at ? ` (${c.at.replace('#', ' › ')})` : '';
      return [
        c.importance,
        title(c.topic),
        `${c.name}${where}`,
        c.gap?.kind ?? '',
        c.gap?.note ?? '',
      ];
    });

  const total = Object.values(coverage).flat();
  return [
    `${total.length} concepts in ${order.length} topics: ${count(total)} taught, ${count(total, 'thin')} thin, ${count(total, 'missing')} missing.`,
    '',
    '### Gaps, most important first',
    '',
    ...table([['Importance', 'Topic', 'Concept', 'Gap', 'What is missing'], ...gaps]),
    '',
    '### Every topic',
    '',
    ...table([['Topic', 'Taught', 'Thin', 'Missing'], ...summary]),
    '',
  ].join('\n');
}
