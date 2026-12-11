import { expect, it } from 'vitest';
import { dayOf } from '@/shared/progress/schedule';
import { daysOfWeeks, practiceByDay, practiceLevel } from './activity-rules';

const at = (day: number) => new Date(2026, 11, day, 12).toISOString();

it('counts problems, questions and designs on the day you did them', () => {
  const days = practiceByDay({
    problems: [
      {
        attempts: [
          { id: '2', result: 'solved', at: at(2) },
          { id: '1', result: 'helped', at: at(1) },
        ],
      },
    ],
    questions: [{ answers: [{ knew: true, at: at(2) }] }],
    designs: [{ at: at(2) }],
  });
  expect([...days]).toEqual([
    [dayOf(at(2)), 3],
    [dayOf(at(1)), 1],
  ]);
});

it('shows whole weeks from Monday, up to today', () => {
  // 11 December 2026 is a Friday.
  const days = daysOfWeeks(2, dayOf(at(11)));
  expect(days[0]).toBe(dayOf(new Date(2026, 10, 30, 12)));
  expect(days).toHaveLength(12);
});

it('gets brighter with more practice', () => {
  expect([0, 1, 2, 3, 6, 50].map(practiceLevel)).toEqual([0, 1, 1, 2, 3, 4]);
});
