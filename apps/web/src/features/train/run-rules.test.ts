import type { HealthRun, Workout } from '@lt/shared';
import { expect, it } from 'vitest';
import { history, paceText, readTime, timeText } from './run-rules';

it('reads a time typed as minutes, minutes and seconds, or hours too', () => {
  expect(readTime('28')).toBe(28 * 60);
  expect(readTime('28:40')).toBe(28 * 60 + 40);
  expect(readTime(' 1:02:03 ')).toBe(3723);
  expect(readTime('0:45')).toBe(45);
});

it('reads nothing it would have to guess at', () => {
  for (const text of ['', '0', '0:00', '28:75', '1:60:00', 'half an hour', '28.5', '1:2:3:4']) {
    expect(readTime(text)).toBeNull();
  }
});

it('writes a time and a pace', () => {
  expect(timeText(1720)).toBe('28:40');
  expect(timeText(3723)).toBe('1:02:03');
  expect(timeText(59.6)).toBe('1:00');
  expect(paceText(5, 1650)).toBe('5:30 /km');
  expect(paceText(10, 3723)).toBe('6:12 /km');
});

it('puts workouts and runs in one history, newest first', () => {
  const workout = (id: string, startedAt: string) =>
    ({
      id,
      startedAt,
      finishedAt: startedAt,
      name: id,
      planWorkoutId: null,
      exercises: [],
    }) as Workout;
  const run = (id: string, startedAt: string): HealthRun => ({
    id,
    startedAt,
    km: 5,
    seconds: 1800,
    feel: 3,
    note: '',
  });
  const mixed = history(
    [workout('w2', '2027-01-05T17:00:00Z'), workout('w1', '2027-01-02T17:00:00Z')],
    [run('r2', '2027-01-06T07:00:00Z'), run('r1', '2027-01-03T07:00:00Z')],
  );
  expect(mixed.map((d) => (d.kind === 'run' ? d.run.id : d.workout.id))).toEqual([
    'r2',
    'w2',
    'r1',
    'w1',
  ]);
});
