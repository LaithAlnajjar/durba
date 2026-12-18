import { EMPTY_LOG, type Exercise, type HealthLog } from '@lt/shared';
import { expect, it } from 'vitest';
import {
  addExercise,
  addSet,
  changeReps,
  changeWeight,
  currentSet,
  doLater,
  finishSession,
  fixSet,
  logSet,
  logUncounted,
  openExercise,
  removeExercise,
  removeSet,
  reopen,
  type Session,
  startSession,
  swapExercise,
} from './session-rules';

const exercise = (id: string): Exercise => ({
  id,
  name: id,
  otherNames: [],
  muscles: [],
  equipment: 'machine',
  unit: 'lb',
  step: 10,
  repMin: 8,
  repMax: 12,
  hidden: false,
});
const log: HealthLog = {
  ...EMPTY_LOG,
  exercises: [exercise('row'), exercise('curl'), exercise('dip')],
  plan: { perWeek: null, workouts: [] },
  workouts: [
    {
      id: 'last',
      planWorkoutId: 'upper',
      name: 'Upper',
      startedAt: '2027-01-01T10:00:00Z',
      finishedAt: '2027-01-01T11:00:00Z',
      exercises: [
        { exerciseId: 'row', unit: 'lb', note: '', sets: sets([90, 11], [90, 9]) },
        { exerciseId: 'dip', unit: 'lb', note: '', sets: sets([20, 8]) },
      ],
    },
  ],
  weighIns: [],
};
function sets(...pairs: [number | null, number | null][]) {
  return pairs.map(([weight, reps]) => ({ weight, reps }));
}

const now = new Date('2027-01-04T10:00:00Z');
const later = new Date('2027-01-04T10:30:00Z');
const start = () =>
  startSession(
    {
      id: 'upper',
      name: 'Upper',
      exercises: [
        { exerciseId: 'row', sets: 2 },
        { exerciseId: 'curl', sets: 1 },
        { exerciseId: 'deleted', sets: 3 },
      ],
    },
    log,
    'today',
    now,
  );
/** Weights and reps of an exercise as `90x11`, with a star once it's done. */
const show = (session: Session, i = 0) =>
  session.exercises[i]?.sets
    .map((s) => `${s.weight ?? '-'}x${s.reps ?? '~'}${s.done ? '*' : ''}`)
    .join(' ');

it('starts with last time filled in, on the first exercise', () => {
  const session = start();
  expect(show(session)).toBe('90x11 90x9');
  expect(show(session, 1)).toBe('-x8');
  expect(session.exercises).toHaveLength(2);
  expect([session.open, currentSet(session)]).toEqual([0, 0]);
});

it('logs a set with one tap each, then moves on, and ends with nothing open', () => {
  let session = logSet(start(), now);
  expect(show(session)).toBe('90x11* 90x9');
  expect([session.open, currentSet(session)]).toEqual([0, 1]);
  session = logSet(session, now);
  expect(session.open).toBe(1);
  session = logSet(session, now);
  expect([session.open, currentSet(session)]).toEqual([null, -1]);
  expect(logSet(session, now)).toBe(session);
});

it('goes back for an exercise you jumped over', () => {
  const session = logSet(openExercise(start(), 1), now);
  expect(session.open).toBe(0);
});

it('changes the weight of this set and the next ones, never of one you did', () => {
  let session = changeWeight(start(), 100, 8);
  expect(show(session)).toBe('100x8 100x8');
  expect(show(changeWeight(session, 90, 8))).toBe('90x11 90x9');
  expect(show(changeWeight(session, 80, 8))).toBe('80x11 80x9');
  session = logSet(changeReps(session, 7), now);
  expect(show(session)).toBe('100x7* 100x7');
  expect(show(changeWeight(session, 90, 8))).toBe('100x7* 90x7');
});

it('fixes one set without touching the others, and stays on the exercise', () => {
  let session = fixSet(logSet(start(), now), 0);
  expect(currentSet(session)).toBe(0);
  session = logSet(changeWeight(changeReps(session, 12), 95, 8), now);
  expect(show(session)).toBe('95x12* 90x9');
  expect([session.open, currentSet(session)]).toEqual([0, 1]);
});

it('adds and removes a set', () => {
  const added = addSet(start());
  expect(show(added)).toBe('90x11 90x9 90x9');
  expect(show(removeSet(added, 1))).toBe('90x11 90x9');
  expect(currentSet(removeSet(added, 2))).toBe(0);
  const one = removeSet(start(), 0);
  expect(show(one)).toBe('90x9');
  expect(removeSet(one, 0)).toBe(one);
});

it('moves on when the set you remove was the last one to do', () => {
  const extra = addSet(openExercise(logSet(logSet(start(), now), now), 0));
  expect([extra.open, currentSet(extra)]).toEqual([0, 2]);
  expect(removeSet(extra, 2).open).toBe(1);
});

it('marks the rest of an exercise as done but not counted', () => {
  const session = logUncounted(logSet(start(), now), now);
  expect(show(session)).toBe('90x11* 90x~*');
  expect(session.open).toBe(1);
});

it('adds an exercise with the sets of last time, and takes one away', () => {
  const dip = exercise('dip');
  const session = addExercise(start(), dip, log);
  expect([session.open, show(session, 2)]).toEqual([2, '20x8']);
  expect(removeExercise(session, 2).open).toBe(0);
  expect(removeExercise(session, 0).exercises.map((e) => e.exerciseId)).toEqual(['curl', 'dip']);
  const empty = startSession({ id: null, name: 'Workout', exercises: [] }, log, 'x', now);
  expect(empty.open).toBeNull();
  expect(show(addExercise(empty, exercise('new'), log))).toBe('-x8 -x8 -x8');
  expect(removeExercise(addExercise(empty, dip, log), 0).open).toBeNull();
});

it('saves only what you did, ending at the last set', () => {
  expect(finishSession(start())).toBeUndefined();
  const session = logUncounted(openExercise(logSet(start(), later), 1), later);
  expect(finishSession(session)).toEqual({
    planWorkoutId: 'upper',
    name: 'Upper',
    startedAt: now.toISOString(),
    finishedAt: later.toISOString(),
    exercises: [
      { exerciseId: 'row', unit: 'lb', sets: sets([90, 11]), note: '' },
      { exerciseId: 'curl', unit: 'lb', sets: sets([null, null]), note: '' },
    ],
  });
});

it('swaps an exercise for today, with as many sets', () => {
  const session = swapExercise(start(), 0, exercise('dip'), log);
  expect(session.exercises.map((e) => e.exerciseId)).toEqual(['dip', 'curl']);
  expect(show(session)).toBe('20x8 20x8');
  expect(session.open).toBe(0);
});

it('moves an exercise after the others still to do', () => {
  let session = startSession(
    {
      id: null,
      name: 'Any',
      exercises: ['row', 'curl', 'dip'].map((exerciseId) => ({ exerciseId, sets: 1 })),
    },
    log,
    'today',
    now,
  );
  session = logSet(openExercise(session, 2), now);
  session = doLater(openExercise(session, 0), 0);
  expect(session.exercises.map((e) => e.exerciseId)).toEqual(['curl', 'row', 'dip']);
  expect(session.open).toBe(0);
});

it('reopens a saved workout to fix it, and keeps when it ended', () => {
  const [saved] = log.workouts;
  if (!saved) throw new Error('no workout');
  let session = reopen(saved);
  expect(show(session)).toBe('90x11* 90x9*');
  session = changeReps(fixSet(openExercise(session, 0), 1), 10);
  session = addSet(openExercise(logSet(session, later), 0));
  session = logSet(session, later);
  expect(finishSession(session)).toEqual({
    planWorkoutId: 'upper',
    name: 'Upper',
    startedAt: saved.startedAt,
    finishedAt: saved.finishedAt,
    exercises: [
      { exerciseId: 'row', unit: 'lb', note: '', sets: sets([90, 11], [90, 10], [90, 10]) },
      { exerciseId: 'dip', unit: 'lb', note: '', sets: sets([20, 8]) },
    ],
  });
});

it('keeps the time of the last set when a set is fixed afterwards', () => {
  let session = logSet(start(), now);
  session = logSet(changeReps(fixSet(session, 0), 12), later);
  expect(session.lastSetAt).toBe(now.toISOString());
});
