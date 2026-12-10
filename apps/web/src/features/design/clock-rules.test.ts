import { expect, it } from 'vitest';
import { clockText, elapsed, parseClock, pause, resume } from './clock-rules';

it('counts only while it runs', () => {
  const started = resume({ before: 0 }, 1_000);
  expect(elapsed(started, 61_000)).toBe(60_000);
  const paused = pause(started, 61_000);
  expect(elapsed(paused, 900_000)).toBe(60_000);
  expect(elapsed(resume(paused, 900_000), 905_000)).toBe(65_000);
});

it('does not start twice', () => {
  const started = resume({ before: 0 }, 1_000);
  expect(resume(started, 5_000)).toBe(started);
});

it('survives a reload, and ignores what it cannot read', () => {
  expect(parseClock(JSON.stringify({ since: 5, before: 10 }))).toEqual({ since: 5, before: 10 });
  expect(parseClock(null)).toBeUndefined();
  expect(parseClock('{broken')).toBeUndefined();
  expect(parseClock('"text"')).toBeUndefined();
});

it('shows minutes and seconds', () => {
  expect(clockText(75_999)).toBe('1:15');
  expect(clockText(3_600_000)).toBe('60:00');
});
