import type { Plan, Workout } from '@lt/shared';
import { type Day, dayOf } from '@/shared/progress/schedule';
import { weekStart } from './days';

type PlanWorkout = Plan['workouts'][number];

/**
 * The workout you did longest ago, so a missed day only moves the plan and never breaks it. One you
 * have never done comes first. `workouts` are newest first.
 */
export function nextWorkout(
  plan: Plan,
  workouts: Pick<Workout, 'planWorkoutId'>[],
): PlanWorkout | undefined {
  const timesSince = ({ id }: PlanWorkout) => {
    const at = workouts.findIndex((w) => w.planWorkoutId === id);
    return at === -1 ? Number.POSITIVE_INFINITY : at;
  };
  return plan.workouts.reduce<PlanWorkout | undefined>(
    (next, w) => (next === undefined || timesSince(w) > timesSince(next) ? w : next),
    undefined,
  );
}

/** How many workouts you did this week, and how many you planned. Any workout counts. */
export function thisWeek(
  plan: Plan,
  workouts: Pick<Workout, 'startedAt'>[],
  today: Day,
): { done: number; planned: number } {
  const start = weekStart(today);
  return {
    done: workouts.filter((w) => dayOf(w.startedAt) >= start && dayOf(w.startedAt) <= today).length,
    planned: plan.perWeek ?? plan.workouts.length,
  };
}
