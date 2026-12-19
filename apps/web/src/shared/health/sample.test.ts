import {
  foodEntryInputSchema,
  phaseInputSchema,
  planSchema,
  weighInInputSchema,
  workoutInputSchema,
} from '@lt/shared';
import { describe, expect, it } from 'vitest';
import { dayOf } from '@/shared/progress/schedule';
import { checkInDue } from './check-in-rules';
import { targets } from './energy-rules';
import { localDate } from './fasting-rules';
import { dayTotal } from './food-rules';
import { nextWorkout } from './plan-rules';
import { sampleLog } from './sample';
import { weightTrend } from './weight-rules';

// Every day of a week, so the sample works whichever day a visitor comes.
const week = Array.from({ length: 7 }, (_, i) => new Date(2027, 2, 7 + i, 11, 30));

describe.each(week)('the sample on %s', (now) => {
  const log = sampleLog(now);
  const today = localDate(now);

  it('is what the API would accept', () => {
    expect(planSchema.safeParse(log.plan).success).toBe(true);
    for (const w of log.workouts) expect(workoutInputSchema.safeParse(w).success).toBe(true);
    for (const e of log.foodEntries) expect(foodEntryInputSchema.safeParse(e).success).toBe(true);
    for (const w of log.weighIns) expect(weighInInputSchema.safeParse(w).success).toBe(true);
    for (const p of log.phases) expect(phaseInputSchema.safeParse(p).success).toBe(true);
  });

  it('ends today and never runs ahead of it', () => {
    expect(log.weighIns.at(-1)?.date).toBe(today);
    expect(log.foodEntries.at(-1)?.date).toBe(today);
    expect(log.foodEntries.every((e) => e.date <= today)).toBe(true);
    expect(log.workouts.every((w) => dayOf(w.startedAt) < dayOf(now))).toBe(true);
  });

  it('fills Today: food left to eat, a workout plan, and weight going down', () => {
    const target = targets(log, today);
    const eaten = dayTotal(log.foodEntries, today);
    expect((target.kcal ?? 0) - eaten.kcal).toBeGreaterThan(500);
    expect((target.protein ?? 0) - eaten.protein).toBeGreaterThan(0);
    expect(nextWorkout(log.plan, log.workouts)).toBeDefined();
    const speed = weightTrend(log.weighIns).at(-1)?.kgPerWeek ?? 0;
    expect(speed).toBeLessThan(-0.2);
    expect(speed).toBeGreaterThan(-0.6);
    expect(checkInDue(log, today)).toBe(false);
  });
});
