import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { companies } from '../evidence/companies';
import { otherProblems } from '../evidence/other-problems';
import { reports } from '../evidence/reports';
import { updated } from '../problems/durba';
import { askedProblems, companySlug, type Report, recentReports } from './evidence';
import { loadProblems } from './problems';

const report = (company: string, date: string, ...slugs: string[]): Report => ({
  company,
  url: `https://example.com/${company}/${date}`,
  date,
  role: 'Engineer',
  asked: slugs.map((slug) => ({ slug })),
  reviewed: false,
});

const some = [
  report('Meta', '2025-02', 'two-sum'),
  report('Google', '2026-10', 'two-sum', 'lru-cache'),
  report('Meta', '2026-01', 'two-sum'),
  report('Amazon', '2024-12', 'two-sum'),
];

it('puts the latest report first and names each company once', () => {
  const twoSum = askedProblems(some, '2026-12-10').find((p) => p.slug === 'two-sum');
  expect(twoSum?.companies).toEqual(['Google', 'Meta', 'Amazon']);
  expect(twoSum?.reports).toHaveLength(4);
  expect(twoSum?.last).toBe('2026-10');
});

it('puts what is asked often and lately first', () => {
  const order = (...found: Report[]) => askedProblems(found, '2026-12-10').map((p) => p.slug);
  expect(order(report('Meta', '2025-01', 'old'), report('Meta', '2026-11', 'new'))).toEqual([
    'new',
    'old',
  ]);
  expect(
    order(
      report('Meta', '2026-11', 'once'),
      report('Meta', '2026-05', 'twice'),
      report('Google', '2026-04', 'twice'),
    ),
  ).toEqual(['twice', 'once']);
});

it('counts a problem once for each report, also when two rounds asked it', () => {
  expect(askedProblems([report('Meta', '2026-11', '3sum', '3sum')], '2026-12-10')).toMatchObject([
    { slug: '3sum', reports: [{ company: 'Meta' }] },
  ]);
});

it('forgets reports older than two years', () => {
  expect(recentReports(some, '2026-12-10')).toHaveLength(4);
  expect(recentReports(some, '2027-01-10')).toHaveLength(3);
  expect(recentReports(some, '2029-01-01')).toEqual([]);
});

describe('the evidence we collected', () => {
  it('is about companies we have a page for', () => {
    const names = companies.map((c) => c.name);
    expect(reports.filter((r) => !names.includes(r.company))).toEqual([]);
    expect(new Set(names.map(companySlug)).size).toBe(companies.length);
  });

  it('counts each source once', () => {
    const urls = reports.map((r) => r.url);
    expect(urls.filter((url, i) => urls.indexOf(url) !== i)).toEqual([]);
  });

  it('has real dates that are not in the future', () => {
    const dates = [...reports, ...companies.flatMap((c) => c.format)].map((e) => e.date);
    const wrong = dates.filter((d) => !/^20\d\d-(0[1-9]|1[0-2])$/.test(d) || d > updated);
    expect(wrong).toEqual([]);
  });

  it('knows the name of every problem, from the bank or from the list of others', () => {
    const bank = new Set(loadProblems(join(import.meta.dirname, '../problems')).map((p) => p.slug));
    const asked = new Set(reports.flatMap((r) => r.asked.map((a) => a.slug)));
    expect([...asked].filter((slug) => !bank.has(slug) && !otherProblems[slug])).toEqual([]);
    const others = Object.keys(otherProblems);
    expect(others.filter((slug) => bank.has(slug) || !asked.has(slug))).toEqual([]);
  });
});
