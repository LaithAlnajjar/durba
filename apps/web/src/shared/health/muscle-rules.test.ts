import type { Exercise, Muscle, Workout } from '@lt/shared';
import { expect, it } from 'vitest';
import { dayOfDate } from './days';
import { leastTrained, muscleExercises, muscleSets, shade } from './muscle-rules';

const exercise = (id: string, ...muscles: Muscle[]): Exercise => ({
  id,
  name: id,
  otherNames: [],
  muscles,
  equipment: 'cable',
  unit: 'kg',
  step: 5,
  repMin: 8,
  repMax: 12,
  hidden: false,
});

const workout = (date: string, exerciseId: string, ...reps: (number | null)[]): Workout => ({
  id: date,
  planWorkoutId: null,
  name: 'Any',
  startedAt: `${date}T18:00:00`,
  finishedAt: `${date}T19:00:00`,
  exercises: [
    { exerciseId, unit: 'kg', sets: reps.map((r) => ({ weight: 40, reps: r })), note: '' },
  ],
});

it('counts a set for each main muscle, over the last 7 days', () => {
  const sets = muscleSets(
    [exercise('press', 'chest', 'triceps'), exercise('pressdown', 'triceps')],
    [
      workout('2027-01-11', 'press', 8),
      workout('2027-01-10', 'press', 10, 8),
      workout('2027-01-08', 'pressdown', 10, null),
      workout('2027-01-04', 'press', 10),
      workout('2027-01-03', 'press', 10, 10, 10),
      workout('2027-01-09', 'removed', 10),
    ],
    dayOfDate('2027-01-10'),
  );
  expect(sets).toMatchObject({ chest: 3, triceps: 4, back: 0, calves: 0 });
});

it('names the muscles that got the least', () => {
  const none = muscleSets([], [], 0);
  const sets = { ...none, chest: 8, back: 1, calves: 2 };
  const least = leastTrained(sets, 12);
  expect(least.slice(-3)).toEqual(['back', 'calves', 'chest']);
  expect(leastTrained(sets, 3)).toHaveLength(3);
});

it('has three shades', () => {
  expect([0, 1, 5, 6, 20].map(shade)).toEqual(['none', 'some', 'some', 'plenty', 'plenty']);
});

it('says which exercises trained a muscle, the most first', () => {
  const press = exercise('press', 'chest', 'triceps');
  const pressdown = exercise('pressdown', 'triceps');
  const found = muscleExercises(
    'triceps',
    [press, pressdown, exercise('row', 'back')],
    [
      workout('2027-01-10', 'press', 10),
      workout('2027-01-09', 'pressdown', 10, 9),
      workout('2027-01-08', 'pressdown', null),
      workout('2027-01-08', 'row', 10),
      workout('2027-01-01', 'press', 10, 10, 10),
    ],
    dayOfDate('2027-01-10'),
  );
  expect(found).toEqual([
    { exercise: pressdown, sets: 2 },
    { exercise: press, sets: 1 },
  ]);
});
