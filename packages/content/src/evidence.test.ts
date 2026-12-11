import { expect, it } from 'vitest';
import { evidenceFor, type Report } from './evidence';

const report = (company: string, date: string, ...slugs: string[]): Report => ({
  company,
  url: `https://example.com/${company}/${date}`,
  date,
  role: 'Engineer',
  asked: slugs.map((slug) => ({ slug })),
  reviewed: false,
});

const reports = [
  report('Meta', '2025-02', 'two-sum'),
  report('Google', '2026-10', 'two-sum', 'lru-cache'),
  report('Meta', '2026-01', 'two-sum'),
  report('Amazon', '2024-12', 'two-sum'),
];

it('puts the latest report first and names each company once', () => {
  const evidence = evidenceFor('two-sum', reports, '2026-12-10');
  expect(evidence?.companies).toEqual(['Google', 'Meta', 'Amazon']);
  expect(evidence?.reports).toHaveLength(4);
  expect(evidence?.last).toBe('2026-10');
});

it('forgets reports older than two years', () => {
  expect(evidenceFor('two-sum', reports, '2027-01-10')?.reports).toHaveLength(3);
  expect(evidenceFor('two-sum', reports, '2029-01-01')).toBeUndefined();
});

it('knows nothing about a problem nobody reported', () => {
  expect(evidenceFor('3sum', reports, '2026-12-10')).toBeUndefined();
});
