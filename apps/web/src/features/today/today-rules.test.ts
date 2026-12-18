import { EMPTY_LOG, type HealthLog, type Workout } from '@lt/shared';
import { expect, it } from 'vitest';
import { dayOfDate } from '@/shared/health/days';
import { speedText, trainingDay } from './today-rules';

const workout = (planWorkoutId: string, date: string) =>
  ({ id: date, planWorkoutId, startedAt: `${date}T18:00:00` }) as Workout;
const log = (workouts: Workout[], ids = ['upper', 'lower']): HealthLog => ({
  ...EMPTY_LOG,
  plan: { perWeek: null, workouts: ids.map((id) => ({ id, name: id, exercises: [] })) },
  workouts,
  weighIns: [],
});
// 3 January 2027 is a Sunday.
const wednesday = dayOfDate('2027-01-06');

it('asks for a plan on the first day', () => {
  expect(trainingDay(log([], []), wednesday)).toEqual({ kind: 'setup' });
});

it('suggests the next workout and counts the week', () => {
  const day = trainingDay(log([workout('upper', '2027-01-04')]), wednesday);
  expect(day).toMatchObject({ kind: 'next', done: 1, planned: 2 });
  expect(day.kind === 'next' && day.workout.id).toBe('lower');
});

it('steps back after a workout today', () => {
  const day = trainingDay(
    log([workout('upper', '2027-01-06')], ['upper', 'lower', 'legs']),
    wednesday,
  );
  expect(day).toEqual({ kind: 'rest', why: 'trained', name: 'upper', done: 1, planned: 3 });
});

it('rests once the week is done', () => {
  const week = [workout('lower', '2027-01-05'), workout('upper', '2027-01-03')];
  expect(trainingDay(log(week), wednesday)).toEqual({
    kind: 'rest',
    why: 'week',
    done: 2,
    planned: 2,
  });
  // Last week doesn't count.
  const last = [workout('lower', '2027-01-02'), workout('upper', '2027-01-01')];
  expect(trainingDay(log(last), wednesday).kind).toBe('next');
});

it('writes the speed of the trend', () => {
  expect(speedText(-0.43)).toBe('−0.4 kg a week');
  expect(speedText(0.25)).toBe('+0.3 kg a week');
  expect(speedText(0.04)).toBe('Steady');
  expect(speedText(-0.04)).toBe('Steady');
});
