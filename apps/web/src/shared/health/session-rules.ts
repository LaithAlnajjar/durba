import type {
  Exercise,
  HealthLog,
  Plan,
  WeightUnit,
  Workout,
  WorkoutInput,
  WorkoutSet,
} from '@lt/shared';
import { startingSets, timesDone } from './progression-rules';

/** A set of a workout in progress. Until it's done, its numbers are only a suggestion. */
export interface SessionSet extends WorkoutSet {
  done: boolean;
}

export interface SessionExercise {
  exerciseId: string;
  unit: WeightUnit;
  /** What the sets started from, to suggest reps when the weight changes. */
  from: WorkoutSet[];
  sets: SessionSet[];
}

/** A workout in progress. Every function here returns the next one, so the last can be undone. */
export interface Session {
  id: string;
  planWorkoutId: string | null;
  name: string;
  startedAt: string;
  /** When you last finished a set. That is when the workout ended, however late you close it. */
  lastSetAt: string | null;
  exercises: SessionExercise[];
  /** Which exercise is open, or null when all of them are done. */
  open: number | null;
  /** Which set of the open exercise is being fixed after it was done. */
  fixing: number | null;
  /** A workout from an earlier day, opened to fix it. It keeps the time it ended. */
  past?: boolean;
}

/** Sets to plan for an exercise you have never done. */
const SETS = 3;

export function startSession(
  workout: Pick<Plan['workouts'][number], 'name' | 'exercises'> & { id: string | null },
  log: HealthLog,
  id: string,
  now: Date,
): Session {
  const exercises = workout.exercises.flatMap(({ exerciseId, sets }) => {
    const exercise = log.exercises.find((e) => e.id === exerciseId);
    return exercise ? [sessionExercise(exercise, log, sets)] : [];
  });
  return {
    id,
    planWorkoutId: workout.id,
    name: workout.name,
    startedAt: now.toISOString(),
    lastSetAt: null,
    exercises,
    open: exercises.length > 0 ? 0 : null,
    fixing: null,
  };
}

function sessionExercise(exercise: Exercise, log: HealthLog, sets: number): SessionExercise {
  const from = startingSets(exercise, log.workouts, sets);
  return {
    exerciseId: exercise.id,
    unit: exercise.unit,
    from,
    sets: from.map((set) => ({ ...set, done: false })),
  };
}

/** Adds an exercise to today's workout, with as many sets as last time, and opens it. */
export function addExercise(session: Session, exercise: Exercise, log: HealthLog): Session {
  const sets = timesDone(exercise.id, log.workouts)[0]?.sets.length ?? SETS;
  return {
    ...session,
    exercises: [...session.exercises, sessionExercise(exercise, log, sets)],
    open: session.exercises.length,
    fixing: null,
  };
}

/** Changes an exercise for another one, for today only, as when a machine is taken. */
export function swapExercise(
  session: Session,
  index: number,
  exercise: Exercise,
  log: HealthLog,
): Session {
  const sets = session.exercises[index]?.sets.length ?? SETS;
  const exercises = session.exercises.map((e, i) =>
    i === index ? sessionExercise(exercise, log, sets) : e,
  );
  return { ...session, exercises, open: index, fixing: null };
}

/** Moves an exercise after the others still to do, and opens the next one. */
export function doLater(session: Session, index: number): Session {
  const later = session.exercises[index];
  if (!later) return session;
  const others = session.exercises.filter((_, i) => i !== index);
  const lastToDo = others.findLastIndex((e) => !isDone(e));
  const exercises = others.toSpliced(lastToDo + 1, 0, later);
  return { ...session, exercises, open: firstToDo(exercises, index), fixing: null };
}

/** A saved workout, opened again to fix it. */
export function reopen(workout: Workout): Session {
  return {
    id: workout.id,
    planWorkoutId: workout.planWorkoutId,
    name: workout.name,
    startedAt: workout.startedAt,
    lastSetAt: workout.finishedAt,
    exercises: workout.exercises.map(({ exerciseId, unit, sets }) => ({
      exerciseId,
      unit,
      from: sets,
      sets: sets.map((set) => ({ ...set, done: true })),
    })),
    open: null,
    fixing: null,
    past: true,
  };
}

export function removeExercise(session: Session, index: number): Session {
  const exercises = session.exercises.filter((_, i) => i !== index);
  return { ...session, exercises, open: firstToDo(exercises, index), fixing: null };
}

export const isDone = ({ sets }: SessionExercise): boolean => sets.every((s) => s.done);

/** The set the buttons change: the one being fixed, or the first that isn't done. -1 without one. */
export const currentSet = ({ exercises, open, fixing }: Session): number =>
  open === null ? -1 : (fixing ?? exercises[open]?.sets.findIndex((s) => !s.done) ?? -1);

export const openExercise = (session: Session, index: number): Session => ({
  ...session,
  open: index,
  fixing: null,
});

export const fixSet = (session: Session, set: number): Session => ({ ...session, fixing: set });

export function changeReps(session: Session, reps: number): Session {
  const current = currentSet(session);
  return changeSets(session, (sets) =>
    sets.map((set, i) => (i === current ? { ...set, reps } : set)),
  );
}

/**
 * Changes the weight of the current set and the ones after it, never of a set you already did. When
 * it's more than last time, the reps start again at the bottom of the range.
 */
export function changeWeight(session: Session, weight: number, repMin: number): Session {
  const current = currentSet(session);
  const { fixing } = session;
  return changeSets(session, (sets, { from }) => {
    const begun = sets.some((s) => s.done);
    return sets.map((set, i) => {
      if (fixing !== null) return i === fixing ? { ...set, weight } : set;
      if (i < current || set.done) return set;
      if (begun) return { ...set, weight };
      const start = from[i] ?? from.at(-1);
      const heavier = start?.weight != null && weight > start.weight;
      return { ...set, weight, reps: heavier ? repMin : (start?.reps ?? set.reps) };
    });
  });
}

/** Marks the current set as done, and opens the next exercise after the last one. */
export function logSet(session: Session, now: Date): Session {
  const current = currentSet(session);
  if (session.open === null || current === -1) return session;
  const { fixing } = session;
  const next = changeSets(session, (sets, { from }) => {
    const done = sets[current];
    // At another weight, the set you just did says more about the next one than last time does.
    const newWeight = fixing === null && done?.weight !== from[current]?.weight;
    return sets.map((set, i) => {
      if (i === current) return { ...set, done: true };
      return newWeight && !set.done && done?.reps != null ? { ...set, reps: done.reps } : set;
    });
  });
  return openNext({ ...next, fixing: null, lastSetAt: endOf(session, now) }, session.open);
}

/** You did the rest of the exercise, but didn't count. */
export function logUncounted(session: Session, now: Date): Session {
  if (session.open === null) return session;
  const next = changeSets(session, (sets) =>
    sets.map((set) => (set.done ? set : { ...set, reps: null, done: true })),
  );
  return openNext({ ...next, fixing: null, lastSetAt: endOf(session, now) }, session.open);
}

/** A workout from another day keeps its end, and so does fixing a set. */
const endOf = ({ past, fixing, lastSetAt }: Session, now: Date) =>
  past || (fixing !== null && lastSetAt) ? lastSetAt : now.toISOString();

export function addSet(session: Session): Session {
  const next = changeSets(session, (sets) => {
    const last = sets.at(-1);
    return last ? [...sets, { ...last, done: false }] : sets;
  });
  return { ...next, fixing: null };
}

/** Takes a set away. The last one of an exercise stays: remove the exercise instead. */
export function removeSet(session: Session, index: number): Session {
  const { open } = session;
  if (open === null || (session.exercises[open]?.sets.length ?? 0) < 2) return session;
  const next = changeSets(session, (sets) => sets.filter((_, i) => i !== index));
  return openNext({ ...next, fixing: null }, open);
}

function changeSets(
  session: Session,
  change: (sets: SessionSet[], exercise: SessionExercise) => SessionSet[],
): Session {
  return {
    ...session,
    exercises: session.exercises.map((e, i) =>
      i === session.open ? { ...e, sets: change(e.sets, e) } : e,
    ),
  };
}

/** Stays on an exercise until it's done, then goes to the next one that isn't. */
function openNext(session: Session, from: number): Session {
  const current = session.exercises[from];
  const open = current && !isDone(current) ? from : firstToDo(session.exercises, from + 1);
  return { ...session, open, fixing: null };
}

/** The first exercise that isn't done, from `start` on and then around to the beginning. */
function firstToDo(exercises: SessionExercise[], start: number): number | null {
  const order = exercises.map((_, i) => (start + i) % exercises.length);
  return order.find((i) => exercises[i] && !isDone(exercises[i])) ?? null;
}

/** What to save: only the sets you did. Undefined when there are none. */
export function finishSession(session: Session): WorkoutInput | undefined {
  const exercises = session.exercises.flatMap(({ exerciseId, unit, sets }) => {
    const done = sets.filter((s) => s.done).map(({ weight, reps }) => ({ weight, reps }));
    return done.length > 0 ? [{ exerciseId, unit, sets: done, note: '' }] : [];
  });
  if (exercises.length === 0 || session.lastSetAt === null) return undefined;
  const { planWorkoutId, name, startedAt, lastSetAt } = session;
  return { planWorkoutId, name, startedAt, finishedAt: lastSetAt, exercises };
}
