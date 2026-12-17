import type { Plan } from '@lt/shared';
import { expect, it } from 'vitest';
import { dayOf } from '@/shared/progress/schedule';
import { dateOfDay, dayOfDate, weekStart } from './days';
import { nextWorkout, thisWeek } from './plan-rules';

const plan = (ids: string[], perWeek: number | null = null): Plan => ({
  perWeek,
  workouts: ids.map((id) => ({ id, name: id, exercises: [] })),
});
const did = (...ids: (string | null)[]) => ids.map((planWorkoutId) => ({ planWorkoutId }));

it('picks the workout you did longest ago', () => {
  const rotation = plan(['upper A', 'lower A', 'upper B']);
  expect(nextWorkout(rotation, did('lower A', 'upper A', 'upper B'))?.id).toBe('upper B');
  // Newest first: upper A was repeated, and something outside the plan was done too.
  expect(nextWorkout(rotation, did('upper A', null, 'upper B', 'lower A', 'upper A'))?.id).toBe(
    'lower A',
  );
});

it('starts with what you have never done, in the order of the plan', () => {
  const rotation = plan(['upper A', 'lower A', 'upper B']);
  expect(nextWorkout(rotation, [])?.id).toBe('upper A');
  expect(nextWorkout(rotation, did('upper A'))?.id).toBe('lower A');
  expect(nextWorkout(plan([]), did('upper A'))).toBeUndefined();
});

it('counts the workouts of this week, from Sunday', () => {
  const at = (date: string) => ({ startedAt: `${date}T18:00:00` });
  // 3 January 2027 is a Sunday.
  const workouts = ['2027-01-05', '2027-01-03', '2027-01-02'].map(at);
  const today = dayOfDate('2027-01-06');
  expect(thisWeek(plan(['a', 'b', 'c']), workouts, today)).toEqual({ done: 2, planned: 3 });
  expect(thisWeek(plan(['a', 'b', 'c'], 4), workouts, today).planned).toBe(4);
  expect(thisWeek(plan(['a']), workouts, dayOfDate('2027-01-02')).done).toBe(1);
});

it('names days the same way for a date and a moment', () => {
  expect(dayOfDate('2027-01-03')).toBe(dayOf('2027-01-03T00:30:00'));
  expect(dayOfDate('2027-01-03')).toBe(dayOf('2027-01-03T23:30:00'));
  expect(dateOfDay(dayOfDate('2028-02-29'))).toBe('2028-02-29');
  expect(dateOfDay(weekStart(dayOfDate('2027-01-09')))).toBe('2027-01-03');
  expect(dateOfDay(weekStart(dayOfDate('2027-01-03')))).toBe('2027-01-03');
});
