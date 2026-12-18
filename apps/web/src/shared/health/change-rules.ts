import type {
  CheckInInput,
  DayInput,
  ExerciseInput,
  FoodEntryInput,
  FoodInput,
  HealthLog,
  HealthRunInput,
  HealthSettings,
  PhaseInput,
  Plan,
  WeighIn,
  WorkoutInput,
} from '@lt/shared';

/** Something you changed, as it waits on the phone to be sent. Each one can be sent twice safely. */
export type Change =
  | { kind: 'exercise'; id: string; value: ExerciseInput }
  | { kind: 'plan'; value: Plan }
  /** Null removes it. */
  | { kind: 'workout'; id: string; value: WorkoutInput | null }
  | { kind: 'weigh-in'; date: string; kg: number | null }
  | { kind: 'food'; id: string; value: FoodInput }
  | { kind: 'food-entry'; id: string; value: FoodEntryInput | null }
  | { kind: 'day'; date: string; value: DayInput }
  | { kind: 'phase'; id: string; value: PhaseInput | null }
  | { kind: 'settings'; value: HealthSettings }
  | { kind: 'check-in'; date: string; value: CheckInInput | null }
  | { kind: 'run'; id: string; value: HealthRunInput | null }
  | { kind: 'waist'; date: string; cm: number | null };

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
const byDate = (a: { date: string }, b: { date: string }) => a.date.localeCompare(b.date);

/** Puts `item` in place of the one with the same key, or takes it out when it's null. */
function put<T, K extends keyof T>(list: T[], key: K, value: T[K], item: T | null): T[] {
  const others = list.filter((x) => x[key] !== value);
  return item ? [...others, item] : others;
}

/** What the log looks like with the change made. */
export function applyChange(log: HealthLog, change: Change): HealthLog {
  switch (change.kind) {
    case 'exercise': {
      const exercises = put(log.exercises, 'id', change.id, { ...change.value, id: change.id });
      return { ...log, exercises: exercises.sort(byName) };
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
      return { ...log, weighIns: weighIns.sort(byDate) };
    }
    case 'food': {
      const foods = put(log.foods, 'id', change.id, { ...change.value, id: change.id });
      return { ...log, foods: foods.sort(byName) };
    }
    case 'food-entry': {
      const { id, value } = change;
      const foodEntries = put(log.foodEntries, 'id', id, value && { ...value, id });
      return {
        ...log,
        foodEntries: foodEntries.sort(
          (a, b) => byDate(a, b) || Date.parse(a.loggedAt) - Date.parse(b.loggedAt),
        ),
      };
    }
    case 'day': {
      const { date, value } = change;
      return { ...log, days: put(log.days, 'date', date, { ...value, date }).sort(byDate) };
    }
    case 'phase': {
      const { id, value } = change;
      const phases = put(log.phases, 'id', id, value && { ...value, id });
      return { ...log, phases: phases.sort((a, b) => a.start.localeCompare(b.start)) };
    }
    case 'settings':
      return { ...log, settings: change.value };
    case 'check-in': {
      const { date, value } = change;
      return {
        ...log,
        checkIns: put(log.checkIns, 'date', date, value && { ...value, date }).sort(byDate),
      };
    }
    case 'run': {
      const { id, value } = change;
      const runs = put(log.runs, 'id', id, value && { ...value, id });
      return {
        ...log,
        runs: runs.sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt)),
      };
    }
    case 'waist': {
      const { date, cm } = change;
      const waists = put(log.waists, 'date', date, cm === null ? null : { date, cm });
      return { ...log, waists: waists.sort(byDate) };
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
    case 'food':
      return { method: 'PUT', path: `/health/foods/${change.id}`, body: change.value };
    case 'food-entry':
      return putOrDelete(`/health/food-entries/${change.id}`, change.value);
    case 'day':
      return { method: 'PUT', path: `/health/days/${change.date}`, body: change.value };
    case 'phase':
      return putOrDelete(`/health/phases/${change.id}`, change.value);
    case 'settings':
      return { method: 'PUT', path: '/health/settings', body: change.value };
    case 'check-in':
      return putOrDelete(`/health/check-ins/${change.date}`, change.value);
    case 'run':
      return putOrDelete(`/health/runs/${change.id}`, change.value);
    case 'waist':
      return putOrDelete(
        `/health/waists/${change.date}`,
        change.cm === null ? null : { cm: change.cm },
      );
  }
}

const putOrDelete = (path: string, body: unknown) =>
  body === null ? { method: 'DELETE', path } : { method: 'PUT', path, body };
