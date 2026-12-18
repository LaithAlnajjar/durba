import {
  EMPTY_LOG,
  type ExerciseInput,
  type FoodEntryInput,
  type FoodInput,
  type HealthLog,
  type WorkoutInput,
} from '@lt/shared';
import { expect, it } from 'vitest';
import { addChange, applyChange, type Change, requestOf } from './change-rules';

const EMPTY: HealthLog = EMPTY_LOG;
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

const entry = (id: string, date: string, loggedAt: string): Change => ({
  kind: 'food-entry',
  id,
  value: { name: id, date, loggedAt } as FoodEntryInput,
});

it('keeps food, days, goals and the rest in the order the API returns them', () => {
  const log = [
    { kind: 'food', id: 'b', value: { name: 'Rice' } as FoodInput } as const,
    { kind: 'food', id: 'a', value: { name: 'Bread' } as FoodInput } as const,
    entry('late', '2027-01-02', '2027-01-02T20:00:00Z'),
    entry('early', '2027-01-02', '2027-01-02T08:00:00Z'),
    entry('before', '2027-01-01', '2027-01-01T23:00:00Z'),
    { kind: 'day', date: '2027-01-02', value: { closed: 'partial', notFasting: false } } as const,
    { kind: 'day', date: '2027-01-02', value: { closed: 'complete', notFasting: false } } as const,
    { kind: 'waist', date: '2027-01-02', cm: 88 } as const,
  ].reduce(applyChange, EMPTY);
  expect(log.foods.map((f) => f.name)).toEqual(['Bread', 'Rice']);
  expect(log.foodEntries.map((e) => e.id)).toEqual(['before', 'early', 'late']);
  expect(log.days).toEqual([{ date: '2027-01-02', closed: 'complete', notFasting: false }]);

  const without = [
    { kind: 'food-entry', id: 'early', value: null } as const,
    { kind: 'waist', date: '2027-01-02', cm: null } as const,
  ].reduce(applyChange, log);
  expect(without.foodEntries.map((e) => e.id)).toEqual(['before', 'late']);
  expect(without.waists).toEqual([]);
});

it('sends a removal as DELETE, and everything else as PUT', () => {
  expect(requestOf({ kind: 'food-entry', id: 'x', value: null })).toEqual({
    method: 'DELETE',
    path: '/health/food-entries/x',
  });
  expect(requestOf({ kind: 'waist', date: '2027-01-02', cm: 88 })).toEqual({
    method: 'PUT',
    path: '/health/waists/2027-01-02',
    body: { cm: 88 },
  });
  expect(requestOf({ kind: 'settings', value: EMPTY.settings }).path).toBe('/health/settings');
});
