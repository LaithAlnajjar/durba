import type { HealthLog, Plan } from '@lt/shared';
import { nextWorkout, thisWeek } from '@/shared/health/plan-rules';
import { type Day, dayOf } from '@/shared/progress/schedule';

/** What today holds for training. */
export type TrainingDay =
  /** Nothing to suggest yet: there is no plan. */
  | { kind: 'setup' }
  | { kind: 'next'; workout: Plan['workouts'][number]; done: number; planned: number }
  /** Start steps back: you trained today, or the week's plan is done. */
  | { kind: 'rest'; why: 'trained' | 'week'; done: number; planned: number };

export function trainingDay({ plan, workouts }: HealthLog, today: Day): TrainingDay {
  const workout = nextWorkout(plan, workouts);
  if (!workout) return { kind: 'setup' };
  const week = thisWeek(plan, workouts, today);
  if (workouts.some((w) => dayOf(w.startedAt) === today))
    return { kind: 'rest', why: 'trained', ...week };
  if (week.done >= week.planned) return { kind: 'rest', why: 'week', ...week };
  return { kind: 'next', workout, ...week };
}

/** `−0.4 kg a week`, with a real minus sign, or `Steady` when it hardly moves. */
export function speedText(kgPerWeek: number): string {
  const rounded = Math.round(kgPerWeek * 10) / 10;
  if (rounded === 0) return 'Steady';
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded).toFixed(1)} kg a week`;
}
