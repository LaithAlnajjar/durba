import { randomUUID } from 'node:crypto';
import {
  DEFAULT_SETTINGS,
  type ExerciseInput,
  type HealthLog,
  type Plan,
  type WorkoutInput,
} from '@lt/shared';
import { expect, it } from 'vitest';
import { signedIn, useApi, type Visitor } from '../../../test/api';

useApi();

const logOf = (visitor: Visitor) => visitor.json<HealthLog>('GET', '/health/log');
const NOTHING: HealthLog = {
  exercises: [],
  plan: { perWeek: null, workouts: [] },
  workouts: [],
  weighIns: [],
  foods: [],
  foodEntries: [],
  days: [],
  phases: [],
  settings: DEFAULT_SETTINGS,
  checkIns: [],
  runs: [],
  waists: [],
};

const bench: ExerciseInput = {
  name: 'Bench press',
  otherNames: ['Bench'],
  muscles: ['chest', 'triceps'],
  equipment: 'barbell',
  unit: 'kg',
  step: 2.5,
  repMin: 8,
  repMax: 12,
  hidden: false,
};

const workoutWith = (exerciseId: string, change: Partial<WorkoutInput> = {}): WorkoutInput => ({
  planWorkoutId: null,
  name: 'Upper A',
  startedAt: '2027-01-01T15:00:00.000Z',
  finishedAt: '2027-01-01T16:05:00.000Z',
  exercises: [
    {
      exerciseId,
      unit: 'kg',
      sets: [
        { weight: 42.5, reps: 10 },
        { weight: 42.5, reps: 7.5 },
        { weight: null, reps: null },
      ],
      note: '',
    },
  ],
  ...change,
});

const planWith = (exerciseId: string, name: string): Plan => ({
  perWeek: 4,
  workouts: [{ id: randomUUID(), name, exercises: [{ exerciseId, sets: 2 }] }],
});

async function save(visitor: Visitor, path: string, body: unknown): Promise<number> {
  return (await visitor.send('PUT', `/health/${path}`, body)).status;
}

/** Saves one of everything. The ids can be passed in, as someone else could who knows them. */
async function train(
  visitor: Visitor,
  name: string,
  ids = { exercise: randomUUID(), workout: randomUUID() },
) {
  const plan = planWith(ids.exercise, name);
  const workout = workoutWith(ids.exercise, { name, planWorkoutId: plan.workouts[0]?.id });
  expect(await save(visitor, `exercises/${ids.exercise}`, { ...bench, name })).toBe(204);
  expect(await save(visitor, 'plan', plan)).toBe(204);
  expect(await save(visitor, `workouts/${ids.workout}`, workout)).toBe(204);
  expect(await save(visitor, 'weigh-ins/2027-01-01', { kg: 84.25 })).toBe(204);
  return { ids, plan, workout };
}

it('saves everything you log, and returns it unchanged', async () => {
  const visitor = await signedIn();
  expect(await logOf(visitor)).toEqual(NOTHING);
  const { ids, plan, workout } = await train(visitor, 'mine');
  expect(await logOf(visitor)).toEqual({
    ...NOTHING,
    exercises: [{ id: ids.exercise, ...bench, name: 'mine' }],
    plan,
    workouts: [{ id: ids.workout, ...workout }],
    weighIns: [{ date: '2027-01-01', kg: 84.25 }],
  });
});

it('saves the same thing once, however often it is sent', async () => {
  const visitor = await signedIn();
  const { ids } = await train(visitor, 'mine');
  const before = await logOf(visitor);
  const { plan } = before;
  const { id: _, ...workout } = before.workouts[0] ?? expect.unreachable();
  await Promise.all(
    Array.from({ length: 5 }, () => save(visitor, `workouts/${ids.workout}`, workout)),
  );
  await save(visitor, 'plan', plan);
  await save(visitor, 'weigh-ins/2027-01-01', { kg: 84.25 });
  expect(await logOf(visitor)).toEqual(before);
});

it('changes and removes what you saved', async () => {
  const visitor = await signedIn();
  const { ids, workout } = await train(visitor, 'mine');
  await save(visitor, `exercises/${ids.exercise}`, { ...bench, hidden: true });
  await save(visitor, `workouts/${ids.workout}`, { ...workout, name: 'fixed' });
  await save(visitor, 'weigh-ins/2027-01-01', { kg: 83.9 });
  expect(await logOf(visitor)).toMatchObject({
    exercises: [{ name: 'Bench press', hidden: true }],
    workouts: [{ name: 'fixed' }],
    weighIns: [{ kg: 83.9 }],
  });

  await visitor.send('DELETE', `/health/workouts/${ids.workout}`);
  await visitor.send('DELETE', '/health/weigh-ins/2027-01-01');
  expect(await logOf(visitor)).toMatchObject({ workouts: [], weighIns: [] });
});

it('lists the newest workout first and the oldest weigh-in first', async () => {
  const visitor = await signedIn();
  const { ids } = await train(visitor, 'first');
  const later = workoutWith(ids.exercise, {
    name: 'second',
    startedAt: '2027-01-03T15:00:00.000Z',
    finishedAt: '2027-01-03T16:00:00.000Z',
  });
  await save(visitor, `workouts/${randomUUID()}`, later);
  await save(visitor, 'weigh-ins/2026-12-31', { kg: 85 });
  const log = await logOf(visitor);
  expect(log.workouts.map((w) => w.name)).toEqual(['second', 'first']);
  expect(log.weighIns.map((w) => w.date)).toEqual(['2026-12-31', '2027-01-01']);
});

it('never shows or changes what belongs to someone else', async () => {
  const [owner, other] = [await signedIn(), await signedIn()];
  const { ids, workout } = await train(owner, 'mine');
  const before = await logOf(owner);
  expect(await logOf(other)).toEqual(NOTHING);

  // Someone else's exercise counts as unknown, even when you know its id.
  expect(await save(other, 'plan', planWith(ids.exercise, 'theirs'))).toBe(400);
  expect(await save(other, `workouts/${ids.workout}`, workout)).toBe(400);

  await train(other, 'theirs', ids);
  await other.send('DELETE', `/health/workouts/${ids.workout}`);
  await other.send('DELETE', '/health/weigh-ins/2027-01-01');
  expect(await logOf(owner)).toEqual(before);
  expect(await logOf(other)).toMatchObject({
    exercises: [{ name: 'theirs' }],
    plan: { workouts: [{ name: 'theirs' }] },
    workouts: [],
    weighIns: [],
  });
});

it('refuses what it could not read back', async () => {
  const visitor = await signedIn();
  const { ids, workout } = await train(visitor, 'mine');
  const before = await logOf(visitor);
  const path = `workouts/${randomUUID()}`;
  const withSet = (set: unknown) => ({
    ...workout,
    exercises: [{ ...workout.exercises[0], sets: [set] }],
  });

  const refused: [string, unknown][] = [
    [path, workoutWith(randomUUID())],
    [path, { ...workout, exercises: [] }],
    [path, { ...workout, finishedAt: '2027-01-01T14:00:00.000Z' }],
    [path, withSet({ weight: 40, reps: 7.3 })],
    [path, withSet({ weight: -5, reps: 8 })],
    ['workouts/not-an-id', workout],
    [`exercises/${ids.exercise}`, { ...bench, repMin: 12, repMax: 8 }],
    [`exercises/${ids.exercise}`, { ...bench, muscles: ['wings'] }],
    ['weigh-ins/2027-02-30', { kg: 84 }],
    ['weigh-ins/2027-01-02', { kg: 8.4 }],
  ];
  for (const [to, body] of refused) {
    expect(await save(visitor, to, body), JSON.stringify([to, body])).toBe(400);
  }
  expect(await logOf(visitor)).toEqual(before);
});
