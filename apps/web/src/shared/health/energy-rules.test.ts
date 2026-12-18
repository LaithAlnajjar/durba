import { DEFAULT_SETTINGS, EMPTY_LOG, type HealthLog, type Phase } from '@lt/shared';
import { expect, it } from 'vitest';
import { currentPhase, restingEnergy, targets } from './energy-rules';

const body = { sex: 'male', birthYear: 2004, heightCm: 180, activity: 1.375 } as const;
const phase = (start: string, change: Partial<Phase> = {}): Phase => ({
  id: start,
  goal: 'lose',
  start,
  end: null,
  targetKg: null,
  ratePerWeek: -0.5,
  proteinPerKg: 2,
  note: '',
  ...change,
});
const log = (change: Partial<HealthLog> = {}): HealthLog => ({
  ...EMPTY_LOG,
  weighIns: [{ date: '2027-01-01', kg: 85 }],
  settings: { ...DEFAULT_SETTINGS, body },
  ...change,
});

it('works out resting energy the Mifflin–St Jeor way', () => {
  // 850 + 1125 − 115 + 5
  expect(restingEnergy(body, 85, 2027)).toBe(1865);
  expect(restingEnergy({ ...body, sex: 'female' }, 85, 2027)).toBe(1699);
});

it('finds the phase you are in', () => {
  const phases = [phase('2027-01-01'), phase('2027-03-01', { end: '2027-04-01' })];
  expect(currentPhase(phases, '2026-12-31')).toBeUndefined();
  expect(currentPhase(phases, '2027-02-01')?.start).toBe('2027-01-01');
  expect(currentPhase(phases, '2027-03-15')?.start).toBe('2027-03-01');
  expect(currentPhase(phases, '2027-04-02')).toBeUndefined();
});

it('starts from the formula, with the goal’s weekly change', () => {
  // Maintenance 1865 × 1.375 = 2564; losing 0.5% of 85 kg a week takes 467 a day off.
  expect(targets(log({ phases: [phase('2027-01-01')] }), '2027-01-05')).toEqual({
    kcal: 2100,
    protein: 170,
    kcalFrom: 'formula',
  });
  // Without a phase, it maintains.
  expect(targets(log(), '2027-01-05')).toMatchObject({ kcal: 2560, protein: 136 });
});

it('lets your own numbers win', () => {
  const settings = { ...DEFAULT_SETTINGS, body, kcal: 2400, protein: 180 };
  expect(targets(log({ settings }), '2027-01-05')).toEqual({
    kcal: 2400,
    protein: 180,
    kcalFrom: 'yours',
  });
});

it('says nothing it can’t work out', () => {
  expect(targets(EMPTY_LOG, '2027-01-05')).toEqual({ kcal: null, protein: null, kcalFrom: null });
  expect(targets(log({ settings: DEFAULT_SETTINGS }), '2027-01-05')).toMatchObject({
    kcal: null,
    protein: 136,
  });
});

it('never goes below resting energy', () => {
  const sitting = { ...DEFAULT_SETTINGS, body: { ...body, activity: 1.1 } };
  const fast = phase('2027-01-01', { ratePerWeek: -1 });
  expect(targets(log({ settings: sitting, phases: [fast] }), '2027-01-05').kcal).toBe(1870);
});
