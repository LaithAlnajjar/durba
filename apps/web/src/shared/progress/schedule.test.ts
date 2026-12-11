import { describe, expect, it } from 'vitest';
import { dayOf, dueDay, problemDue } from './schedule';

type History = Parameters<typeof dueDay>[0];
const knew = (day: number, sureness = 3) => ({ day, outcome: 'knew' as const, sureness });
const wait = (history: History) => (dueDay(history) ?? 0) - Math.max(...history.map((h) => h.day));

describe('when something comes back', () => {
  it('never comes back if you never tried it', () => {
    expect(dueDay([])).toBeUndefined();
  });

  it('waits longer the surer you were', () => {
    expect([1, 2, 3, 4, 5].map((sure) => wait([knew(0, sure)]))).toEqual([1, 2, 4, 7, 10]);
  });

  it('waits longer each time you still know it', () => {
    expect(wait([knew(0), knew(4)])).toBe(8);
    expect(wait([knew(0), knew(4), knew(12)])).toBe(16);
    expect(wait([knew(0, 5), knew(100, 5)])).toBe(180);
  });

  it('does not reward solving it again on the same day', () => {
    expect(wait([knew(0), knew(0), knew(0)])).toBe(4);
  });

  it('keeps a long wait when you come back early', () => {
    expect(wait([knew(0, 5), knew(10, 5), knew(11, 5)])).toBe(30);
  });

  it('starts again after a failure, help or a shaky solve', () => {
    const before = [knew(0, 5), knew(10, 5)];
    expect(wait([...before, { day: 40, outcome: 'failed', sureness: 3 }])).toBe(1);
    expect(wait([...before, { day: 40, outcome: 'helped', sureness: 5 }])).toBe(3);
    expect(wait([...before, knew(40, 2)])).toBe(2);
  });
});

it('reads attempts newest first, also within a day', () => {
  const at = (time: string) => `2026-12-05T${time}:00`;
  const due = problemDue([
    { at: at('12:00'), result: 'solved', confidence: 4 },
    { at: at('10:00'), result: 'attempted' },
  ]);
  expect(due).toBe(dayOf(at('12:00')) + 7);
});

it('counts days in your own time zone', () => {
  expect(dayOf('2026-12-06T00:10:00') - dayOf('2026-12-05T23:50:00')).toBe(1);
  expect(dayOf('2026-12-05T23:50:00') - dayOf('2026-12-05T00:10:00')).toBe(0);
});
