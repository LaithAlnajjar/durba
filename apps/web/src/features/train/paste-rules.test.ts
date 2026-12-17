import { workoutInputSchema } from '@lt/shared';
import { expect, it } from 'vitest';
import { dayOfDate } from '@/shared/health/days';
import { starterExercises } from '@/shared/health/exercises';
import { findExercise, readWorkouts } from '@/shared/health/read-rules';
import { changesOf, sortPasted } from './paste-rules';

const EMPTY = { perWeek: null, workouts: [] };
/** Ids that can be told apart: 1, 2, 3... in the shape of a UUID. */
const ids = () => {
  let n = 0;
  return () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
};
const paste = (notes: string) =>
  sortPasted(readWorkouts(notes, dayOfDate('2027-01-20')), [], EMPTY, ids());

const NOTES = `Sunday 3/1
Bench Press 60kg 8-8
Lat Pulldown 50kg 10-8
Incline DB Press 50lbs 10-8
Biceps Curl 30lbs 9-8
Monday 4/1
Leg Press 90kg 12-10
RDL 60kg 8-8
Tuesday 5/1
Seated Row 50kg 10-10
Machine Shoulder Press 40kg 10-8
Bicep Curls 30lbs 10
Sunday 10/1
Bench Press 60kg 9-8
Lat Pulldown 50kg 10-9
Incline DB Press 50lbs 12-10
Bicep Curls 30lbs 10
Wall walk ~`;

it('finds the workouts that repeat, and what is in them now', () => {
  const { workouts, planWorkouts, newExercises } = paste(NOTES);
  expect(planWorkouts.map((w) => w.name)).toEqual(['Workout A', 'Workout B', 'Workout C']);
  const [a, b, c] = planWorkouts.map((w) => w.id);
  expect(workouts.map((w) => w.planWorkoutId)).toEqual([a, b, c, a]);

  const nameOf = (id: string) => newExercises.find((e) => e.id === id)?.name;
  expect(planWorkouts[0]?.exercises.map((e) => [nameOf(e.exerciseId), e.sets])).toEqual([
    ['Bench press', 2],
    ['Lat pulldown', 2],
    ['Incline dumbbell press', 2],
    ['Bicep curl', 2],
    ['Wall walk', 1],
  ]);
});

it('adds each exercise once, with what is known about it', () => {
  const { newExercises } = paste(NOTES);
  expect(newExercises).toHaveLength(9);
  expect(newExercises.find((e) => e.name === 'Incline dumbbell press')).toMatchObject({
    muscles: ['chest', 'shoulders'],
    equipment: 'dumbbell',
    unit: 'lb',
    step: 10,
  });
  expect(newExercises.find((e) => e.name === 'Wall walk')).toMatchObject({ muscles: [] });
});

it('takes the unit from the first day that has one', () => {
  const { newExercises } = paste('3/1\nPressdown ~\n4/1\nPressdowns 40lbs 10');
  expect(newExercises).toMatchObject([{ name: 'Triceps pressdown', unit: 'lb', step: 5 }]);
});

it('uses the exercises and the plan you already have', () => {
  const first = paste('Bench Press 60kg 8-8\nRow machine 40kg 8');
  const plan = { perWeek: 4, workouts: first.planWorkouts };
  const read = readWorkouts('bench 62.5 8-8\nRow machine 40 9', 0);
  const again = sortPasted(read, first.newExercises, plan, ids());
  expect(again.newExercises).toEqual([]);
  expect(again.planWorkouts).toEqual([]);
  expect(again.workouts[0]).toMatchObject({
    planWorkoutId: first.planWorkouts[0]?.id,
    exercises: [{ unit: 'kg', sets: [{ weight: 62.5 }, { weight: 62.5 }] }, {}],
  });
});

it('turns it into changes the API accepts', () => {
  const now = new Date('2027-01-10T09:00:00');
  const changes = changesOf(paste(NOTES), EMPTY, ids(), now);
  expect(changes.map((c) => c.kind)).toEqual([
    ...Array(9).fill('exercise'),
    'plan',
    ...Array(4).fill('workout'),
  ]);
  const workouts = changes.flatMap((c) => (c.kind === 'workout' ? [c.value] : []));
  for (const workout of workouts) expect(workoutInputSchema.parse(workout)).toEqual(workout);
  expect(workouts[0]?.finishedAt).toBe(new Date('2027-01-03T12:00:00').toISOString());
  // It's still morning, so noon hasn't come yet.
  expect(workouts[3]?.finishedAt).toBe(now.toISOString());
});

it('has no two exercises with the same name in the list to start from', () => {
  for (const exercise of starterExercises) {
    for (const name of [exercise.name, ...exercise.otherNames]) {
      expect(findExercise(name, starterExercises)?.name, name).toBe(exercise.name);
    }
  }
});
