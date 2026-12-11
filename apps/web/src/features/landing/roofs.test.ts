import { algorithms } from '@lt/viz/algorithms';
import { expect, it } from 'vitest';
import { questionDue } from '@/shared/progress/schedule';
import { HEIGHTS, VISITS, WAITS, waterAfter } from './roofs';

it('shows the same walk as the guide', () => {
  const steps = [...(algorithms['trap-rain']?.run({ heights: HEIGHTS }) ?? [])];
  const rows = steps.flatMap(({ row }) => (row ? [{ house: row.Roof, holds: row.Added }] : []));
  expect(VISITS.map(({ house, holds }) => ({ house, holds }))).toEqual(rows);
  expect(waterAfter(VISITS.length)).toBe(7);
});

it('promises the waits that reviews really have', () => {
  const day = (n: number) => new Date(2026, 0, 1 + n, 12).toISOString();
  const answers = [{ at: day(0), knew: true }];
  let passed = 0;
  for (const wait of WAITS) {
    const before = questionDue([{ at: day(0), knew: true }]) ?? 0;
    passed += wait;
    expect(questionDue(answers)).toBe(before - (WAITS[0] ?? 0) + passed);
    answers.unshift({ at: day(passed), knew: true });
  }
});
