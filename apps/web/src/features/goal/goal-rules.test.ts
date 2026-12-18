import {
  DEFAULT_SETTINGS,
  EMPTY_LOG,
  type Exercise,
  type HealthLog,
  type Phase,
  type Workout,
} from '@lt/shared';
import { expect, it } from 'vitest';
import {
  fastingDays,
  heldSpans,
  kcalSource,
  newPhase,
  pastPhases,
  phaseEnd,
  startingEnergy,
  startPhase,
} from './goal-rules';

const body = { sex: 'male', birthYear: 2004, heightCm: 180, activity: 1.375 } as const;
const phase = (id: string, start: string, change: Partial<Phase> = {}): Phase => ({
  id,
  ...newPhase('lose', start),
  ...change,
});
const log = (change: Partial<HealthLog> = {}): HealthLog => ({
  ...EMPTY_LOG,
  weighIns: [{ date: '2027-01-01', kg: 85 }],
  settings: { ...DEFAULT_SETTINGS, body },
  ...change,
});

it('starts a phase with the goal’s numbers', () => {
  expect(newPhase('build', '2027-01-01')).toMatchObject({ ratePerWeek: 0.2, proteinPerKg: 1.8 });
  expect(newPhase('maintain', '2027-01-01')).toMatchObject({ ratePerWeek: 0, proteinPerKg: 1.6 });
});

it('ends the phase you were in the day before a new one', () => {
  const phases = [phase('a', '2027-01-01')];
  const next = newPhase('build', '2027-03-01');
  expect(startPhase(phases, next, () => 'b')).toEqual([
    { id: 'a', value: { ...newPhase('lose', '2027-01-01'), end: '2027-02-28' } },
    { id: 'b', value: next },
  ]);
  expect(startPhase([], next, () => 'b')).toEqual([{ id: 'b', value: next }]);
  // One that has already ended is left alone.
  const ended = [phase('a', '2027-01-01', { end: '2027-02-01' })];
  expect(startPhase(ended, next, () => 'b')).toEqual([{ id: 'b', value: next }]);
});

it('replaces a phase that started the same day', () => {
  const next = newPhase('build', '2027-01-01');
  expect(startPhase([phase('a', '2027-01-01')], next, () => 'b')).toEqual([
    { id: 'a', value: next },
  ]);
});

it('finds when a phase ended', () => {
  const phases = [
    phase('a', '2027-01-01'),
    phase('b', '2027-02-01', { end: '2027-02-10' }),
    phase('c', '2027-03-01'),
  ];
  const [a, b, c] = phases as [Phase, Phase, Phase];
  expect(phaseEnd(phases, a, '2027-04-01')).toBe('2027-01-31');
  expect(phaseEnd(phases, b, '2027-04-01')).toBe('2027-02-10');
  expect(phaseEnd(phases, c, '2027-04-01')).toBe('2027-04-01');
});

const bench: Exercise = {
  id: 'bench',
  name: 'Bench press',
  otherNames: [],
  muscles: ['chest'],
  equipment: 'barbell',
  unit: 'kg',
  step: 2.5,
  repMin: 8,
  repMax: 12,
  hidden: false,
};
const curl: Exercise = { ...bench, id: 'curl', name: 'Curl' };
const workout = (date: string, benchKg: number): Workout => ({
  id: date,
  planWorkoutId: null,
  name: 'Upper',
  startedAt: `${date}T12:00:00`,
  finishedAt: `${date}T13:00:00`,
  exercises: [
    { exerciseId: 'bench', unit: 'kg', sets: [{ weight: benchKg, reps: 10 }], note: '' },
    { exerciseId: 'curl', unit: 'kg', sets: [{ weight: 10, reps: 10 }], note: '' },
  ],
});

it('sums up old phases: how long, how much weight, and the main lifts', () => {
  const past = pastPhases(
    log({
      phases: [phase('a', '2027-01-01'), phase('b', '2027-03-01', { goal: 'build' })],
      weighIns: [
        { date: '2027-01-01', kg: 90 },
        { date: '2027-01-15', kg: 89 },
        { date: '2027-02-28', kg: 86 },
        { date: '2027-03-05', kg: 86 },
      ],
      exercises: [bench, curl],
      // Newest first. The one on 2 March belongs to the next phase.
      workouts: [workout('2027-03-02', 90), workout('2027-02-20', 80), workout('2027-01-03', 60)],
    }),
    '2027-03-10',
  );
  expect(past).toHaveLength(1);
  const [a] = past;
  expect(a?.phase.id).toBe('a');
  expect(a?.end).toBe('2027-02-28');
  expect(a?.days).toBe(59);
  expect(a?.kgChange).toBeLessThan(-2);
  // Epley: 60 × (1 + 10/30) = 80, and 80 × (1 + 10/30).
  expect(a?.lifts.map((l) => [l.name, Math.round(l.from), Math.round(l.to)])).toEqual([
    ['Bench press', 80, 107],
    ['Curl', 13, 13],
  ]);
});

it('says nothing about weight with fewer than two weigh-ins', () => {
  const [a] = pastPhases(
    log({ phases: [phase('a', '2027-01-01', { end: '2027-01-20' })] }),
    '2027-02-01',
  );
  expect(a?.kgChange).toBeUndefined();
  expect(a?.lifts).toEqual([]);
});

it('shows what the formula starts from', () => {
  expect(startingEnergy(log().settings, 85, '2027-01-05')).toEqual({
    resting: 1865,
    maintenance: 2564,
  });
  expect(startingEnergy(DEFAULT_SETTINGS, 85, '2027-01-05')).toBeUndefined();
  expect(startingEnergy(log().settings, undefined, '2027-01-05')).toBeUndefined();
});

it('says where the calorie number comes from', () => {
  const today = '2027-01-05';
  // 0.5% of 85 kg is 0.425 kg a week, 467.5 kcal a day.
  expect(kcalSource(log({ phases: [phase('a', '2027-01-01')] }), today)).toBe(
    'It comes from the starting formula: your maintenance from body and activity, minus 468 kcal a day for your goal.',
  );
  expect(kcalSource(log(), today)).toBe(
    'It comes from the starting formula: your maintenance from body and activity, to keep your weight.',
  );
  expect(kcalSource(log({ settings: { ...DEFAULT_SETTINGS, kcal: 2200 } }), today)).toBe(
    'It’s your own number, and it stays until you change it or accept a check-in.',
  );
  expect(kcalSource(log({ settings: DEFAULT_SETTINGS }), today)).toBe(
    'Fill in your body below to get a starting number.',
  );
  expect(kcalSource({ ...EMPTY_LOG }, today)).toBe(
    'Weigh in once and fill in your body below to get a starting number.',
  );
  const fasting = { start: '2027-01-01', end: '2027-01-30', weighAt: 'before-suhoor' } as const;
  expect(kcalSource(log({ settings: { ...log().settings, kcal: 2200, fasting } }), today)).toMatch(
    /Fasting holds it for now\.$/,
  );
});

it('finds the days the target is held, and every day of the fast', () => {
  const fasting = { start: '2027-02-08', end: '2027-03-09', weighAt: 'before-suhoor' } as const;
  expect(heldSpans(fasting)).toEqual({
    during: ['2027-02-08', '2027-02-17'],
    after: ['2027-03-10', '2027-03-19'],
  });
  const days = fastingDays(fasting);
  expect(days).toHaveLength(30);
  expect([days[0], days.at(-1)]).toEqual(['2027-02-08', '2027-03-09']);
  // A fast shorter than ten days is held all through.
  expect(heldSpans({ ...fasting, end: '2027-02-10' }).during).toEqual(['2027-02-08', '2027-02-10']);
});
