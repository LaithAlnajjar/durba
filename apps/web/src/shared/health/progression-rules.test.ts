import type { Exercise, Workout, WorkoutExercise, WorkoutSet } from '@lt/shared';
import { expect, it } from 'vitest';
import { advice, improved, improvements, startingSets } from './progression-rules';
import { exerciseHistory, oneRepMax, record } from './records-rules';

const row: Exercise = {
  id: 'row',
  name: 'Row',
  otherNames: [],
  muscles: ['back'],
  equipment: 'machine',
  unit: 'lb',
  step: 10,
  repMin: 8,
  repMax: 12,
  hidden: false,
};

/** One time, as the notes write it: `done(90, 10, 8)` is 90 lb 10-8, and null is `~`. */
const done = (weight: number | null, ...reps: (number | null)[]): WorkoutExercise => ({
  exerciseId: 'row',
  unit: 'lb',
  sets: reps.map((r): WorkoutSet => ({ weight, reps: r })),
  note: '',
});

/** Newest first, one a day, like the log. */
const log = (...times: WorkoutExercise[]): Workout[] =>
  times.map((time, i) => ({
    id: String(i),
    planWorkoutId: null,
    name: 'Upper',
    startedAt: `2027-01-${20 - i}T18:00:00`,
    finishedAt: `2027-01-${20 - i}T19:00:00`,
    exercises: [time],
  }));

it('starts from what you did last time', () => {
  expect(startingSets(row, log(done(90, 10, 8), done(80, 12, 12)), 3)).toEqual([
    { weight: 90, reps: 10 },
    { weight: 90, reps: 8 },
    { weight: 90, reps: 8 },
  ]);
});

it('starts at the bottom of the range when there is nothing to go by', () => {
  expect(startingSets(row, [], 2)).toEqual([
    { weight: null, reps: 8 },
    { weight: null, reps: 8 },
  ]);
  // A day you didn't count says nothing, so it looks further back.
  expect(startingSets(row, log(done(100, null, null), done(90, 10)), 1)).toEqual([
    { weight: 90, reps: 10 },
  ]);
  expect(startingSets(row, log(done(90, 10, null)), 2)[1]).toEqual({ weight: 90, reps: 8 });
});

it('moves a weight to the unit the exercise has now, on a step it has', () => {
  const inKg = { ...row, unit: 'kg' as const, step: 2.5 };
  expect(startingSets(inKg, log(done(90, 10)), 1)[0]?.weight).toBe(40);
  expect(advice(inKg, log(done(90, 12)), 1)).toEqual({ kind: 'heavier', weight: 42.5 });
});

it('suggests more weight once every set reaches the top', () => {
  expect(advice(row, log(done(90, 12, 12)), 2)).toEqual({ kind: 'heavier', weight: 100 });
  expect(advice(row, log(done(90, 15, 13)), 2)).toEqual({ kind: 'heavier', weight: 100 });
});

it('keeps the weight when a set fell short, was skipped or was not counted', () => {
  expect(advice(row, log(done(90, 12, 11.5)), 2)).toBeUndefined();
  expect(advice(row, log(done(90, 12)), 2)).toBeUndefined();
  expect(advice(row, log(done(90, 12, null)), 2)).toBeUndefined();
  const twoWeights = { ...done(90, 12), sets: [...done(60, 15).sets, ...done(90, 12).sets] };
  expect(advice(row, log(twoWeights), 2)).toBeUndefined();
  expect(advice(row, log(done(null, 15, 15)), 2)).toBeUndefined();
  expect(advice(row, [], 2)).toBeUndefined();
});

it('suggests a lighter week after three times without progress', () => {
  const stuck = log(done(100, 9, 8), done(100, 8, 8), done(100, 9, 7), done(100, 9, 8));
  expect(advice(row, stuck, 2)).toEqual({ kind: 'lighter', weight: 90 });
  expect(advice(row, stuck.slice(0, 3), 2)).toBeUndefined();
  expect(advice({ ...row, step: 5 }, stuck, 2)?.weight).toBe(90);
  expect(advice({ ...row, step: 2.5 }, stuck, 2)?.weight).toBe(90);
});

it('does not call it stuck when something moved, or after a lighter week', () => {
  const moved = log(done(100, 9, 8), done(100, 10, 8), done(100, 9, 7), done(100, 9, 8));
  expect(advice(row, moved, 2)).toBeUndefined();
  const rested = log(done(100, 9, 8), done(90, 12, 10), done(100, 9, 8), done(100, 9, 8));
  expect(advice(row, rested, 2)).toBeUndefined();
  const tooLight = log(...Array.from({ length: 4 }, () => done(10, 9, 8)));
  expect(advice(row, tooLight, 2)).toBeUndefined();
});

it('counts more weight or more reps as better, but not just an extra set', () => {
  expect(improved(done(100, 6, 5), done(90, 12, 12))).toBe('weight');
  expect(improved(done(90, 10, 8), done(90, 9, 8))).toBe('reps');
  expect(improved(done(90, 10, 7.5), done(90, 10, 7))).toBe('reps');
  expect(improved(done(90, 9, 8, 8), done(90, 9, 8))).toBeUndefined();
  expect(improved(done(90, 10), done(90, 9, 8))).toBeUndefined();
  expect(improved(done(80, 12, 12), done(90, 9, 8))).toBeUndefined();
  expect(improved(done(null, 12), done(null, 10))).toBe('reps');
  expect(improved(done(90, null), done(90, 8))).toBeUndefined();
});

it('compares the hard sets, not the warm-up', () => {
  const warm = { ...done(90, 6), sets: [...done(60, 15).sets, ...done(90, 6).sets] };
  expect(improved(done(90, 8, 7), warm)).toBe('reps');
});

it('compares kilograms with pounds', () => {
  const kg = (weight: number, reps: number) => ({ ...done(weight, reps), unit: 'kg' as const });
  expect(improved(kg(50, 8), done(100, 8))).toBe('weight');
  expect(improved(done(110.2, 8), kg(50, 8))).toBeUndefined();
});

it('says what went up in a workout, against the last time you counted', () => {
  const [today, ...earlier] = log(done(90, 10, 8), done(90, null), done(90, 9, 8));
  expect(today && improvements(today, earlier)).toEqual([
    { now: done(90, 10, 8), before: done(90, 9, 8), by: 'reps' },
  ]);
  expect(today && improvements(today, [])).toEqual([]);
});

it('guesses a one-rep max, and stays careful with many reps', () => {
  expect(oneRepMax({ weight: 100, reps: 1 })).toBe(100);
  expect(oneRepMax({ weight: 90, reps: 10 })).toBeCloseTo(120);
  expect(oneRepMax({ weight: 90, reps: 20 })).toBe(oneRepMax({ weight: 90, reps: 12 }));
  expect(oneRepMax({ weight: null, reps: 10 })).toBeUndefined();
  expect(oneRepMax({ weight: 90, reps: null })).toBeUndefined();
});

it('lists an exercise from the first time on, and finds the record', () => {
  const workouts = log(done(90, 10, 8), done(90, null), done(100, 7, 9), done(90, 12, 12));
  const history = exerciseHistory(row, workouts);
  expect(history.map((h) => h.best)).toEqual([
    { weight: 90, reps: 12 },
    { weight: 100, reps: 9 },
    { weight: 90, reps: 10 },
  ]);
  expect(record(history)?.best).toEqual({ weight: 100, reps: 9 });
  expect(record(exerciseHistory(row, log(done(null, 9), done(null, 12))))?.best.reps).toBe(12);
  expect(record([])).toBeUndefined();
});
