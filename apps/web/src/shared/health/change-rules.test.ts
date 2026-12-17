import type { ExerciseInput, HealthLog, WorkoutInput } from '@lt/shared';
import { expect, it } from 'vitest';
import { addChange, applyChange, type Change, requestOf } from './change-rules';

const EMPTY: HealthLog = {
  exercises: [],
  plan: { perWeek: null, workouts: [] },
  workouts: [],
  weighIns: [],
};
const exercise = (id: string, name: string): Change => ({
  kind: 'exercise',
  id,
  value: { name } as ExerciseInput,
});
const workout = (id: string, startedAt: string): Change => ({
  kind: 'workout',
  id,
  value: { name: id, startedAt } as WorkoutInput,
});

it('makes each change in the log, in the order the API would return it', () => {
  const log = [
    exercise('2', 'Row'),
    exercise('1', 'Bench'),
    workout('old', '2027-01-01T10:00:00Z'),
    workout('new', '2027-01-03T10:00:00Z'),
    { kind: 'weigh-in', date: '2027-01-02', kg: 84 } as const,
    { kind: 'weigh-in', date: '2027-01-01', kg: 85 } as const,
    { kind: 'weigh-in', date: '2027-01-02', kg: 83 } as const,
  ].reduce(applyChange, EMPTY);
  expect(log.exercises.map((e) => e.name)).toEqual(['Bench', 'Row']);
  expect(log.workouts.map((w) => w.id)).toEqual(['new', 'old']);
  expect(log.weighIns).toEqual([
    { date: '2027-01-01', kg: 85 },
    { date: '2027-01-02', kg: 83 },
  ]);
  const without = [
    { kind: 'workout', id: 'new', value: null } as const,
    { kind: 'weigh-in', date: '2027-01-01', kg: null } as const,
    exercise('2', 'Cable row'),
  ].reduce(applyChange, log);
  expect(without.workouts.map((w) => w.id)).toEqual(['old']);
  expect(without.weighIns).toHaveLength(1);
  expect(without.exercises.map((e) => e.name)).toEqual(['Bench', 'Cable row']);
});

it('sends only the latest change to a thing, and exercises before what uses them', () => {
  const waiting = [
    workout('a', '2027-01-01T10:00:00Z'),
    { kind: 'plan', value: EMPTY.plan } as const,
    exercise('1', 'Bench'),
    { kind: 'workout', id: 'a', value: null } as const,
    exercise('1', 'Bench press'),
  ].reduce(addChange, []);
  expect(waiting.map(requestOf)).toEqual([
    { method: 'PUT', path: '/health/exercises/1', body: { name: 'Bench press' } },
    { method: 'PUT', path: '/health/plan', body: EMPTY.plan },
    { method: 'DELETE', path: '/health/workouts/a' },
  ]);
});
