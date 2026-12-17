import type { ExerciseInput, HealthLog, Plan, WeighIn, WorkoutInput } from '@lt/shared';

/** Something you changed, as it waits on the phone to be sent. Each one can be sent twice safely. */
export type Change =
  | { kind: 'exercise'; id: string; value: ExerciseInput }
  | { kind: 'plan'; value: Plan }
  /** Null removes it. */
  | { kind: 'workout'; id: string; value: WorkoutInput | null }
  | { kind: 'weigh-in'; date: string; kg: number | null };

/** What the log looks like with the change made. */
export function applyChange(log: HealthLog, change: Change): HealthLog {
  switch (change.kind) {
    case 'exercise': {
      const others = log.exercises.filter((e) => e.id !== change.id);
      const exercises = [...others, { ...change.value, id: change.id }];
      return { ...log, exercises: exercises.sort((a, b) => a.name.localeCompare(b.name)) };
    }
    case 'plan':
      return { ...log, plan: change.value };
    case 'workout': {
      const workouts = log.workouts.filter((w) => w.id !== change.id);
      if (change.value) workouts.push({ ...change.value, id: change.id });
      return {
        ...log,
        workouts: workouts.sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt)),
      };
    }
    case 'weigh-in': {
      const { date, kg } = change;
      const weighIns: WeighIn[] = log.weighIns.filter((w) => w.date !== date);
      if (kg !== null) weighIns.push({ date, kg });
      return { ...log, weighIns: weighIns.sort((a, b) => a.date.localeCompare(b.date)) };
    }
  }
}

/**
 * Adds a change to the ones waiting. It replaces an older one to the same thing. Exercises go first,
 * because the API refuses a workout or plan with an exercise it doesn't know.
 */
export function addChange(waiting: Change[], change: Change): Change[] {
  const { path } = requestOf(change);
  const all = [...waiting.filter((c) => requestOf(c).path !== path), change];
  return [...all.filter((c) => c.kind === 'exercise'), ...all.filter((c) => c.kind !== 'exercise')];
}

export function requestOf(change: Change): { method: string; path: string; body?: unknown } {
  switch (change.kind) {
    case 'exercise':
      return { method: 'PUT', path: `/health/exercises/${change.id}`, body: change.value };
    case 'plan':
      return { method: 'PUT', path: '/health/plan', body: change.value };
    case 'workout': {
      const path = `/health/workouts/${change.id}`;
      return change.value
        ? { method: 'PUT', path, body: change.value }
        : { method: 'DELETE', path };
    }
    case 'weigh-in': {
      const path = `/health/weigh-ins/${change.date}`;
      return change.kg === null
        ? { method: 'DELETE', path }
        : { method: 'PUT', path, body: { kg: change.kg } };
    }
  }
}
