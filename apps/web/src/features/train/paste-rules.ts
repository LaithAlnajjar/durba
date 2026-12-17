import type { Exercise, Plan, WorkoutInput } from '@lt/shared';
import type { Change } from '@/shared/health/change-rules';
import { newExercise, starterExercises, unknownExercise } from '@/shared/health/exercises';
import { findExercise, type ReadWorkout } from '@/shared/health/read-rules';

type PlanWorkout = Plan['workouts'][number];

export interface PastedWorkout {
  date: string | undefined;
  /** Which workout of the plan it was. */
  planWorkoutId: string;
  exercises: WorkoutInput['exercises'];
}

/** What pasted workouts come to. Nothing is saved until you've seen it. */
export interface Pasted {
  /** The ones you don't have yet. */
  newExercises: Exercise[];
  workouts: PastedWorkout[];
  /** The workouts that repeat. Those that are already in your plan are left out. */
  planWorkouts: PlanWorkout[];
}

/** Workouts that share more than half of the shorter one are the same one, done on another day. */
const SAME = 0.5;

export function sortPasted(
  read: ReadWorkout[],
  known: Exercise[],
  plan: Plan,
  newId: () => string,
): Pasted {
  const newExercises: Exercise[] = [];
  const planWorkouts: PlanWorkout[] = [];

  const lines = read.flatMap((w) => w.lines);
  /** The first time it's written with a weight says which unit it has. */
  const unitOf = (name: string) =>
    lines.find((l) => l.unit && findExercise(name, [{ name: l.name, otherNames: [] }]))?.unit;

  const exerciseNamed = (name: string) => {
    const found = findExercise(name, known) ?? findExercise(name, newExercises);
    if (found) return found;
    const starter = findExercise(name, starterExercises) ?? unknownExercise(name);
    const exercise = { id: newId(), ...newExercise(starter, unitOf(name) ?? 'kg') };
    newExercises.push(exercise);
    return exercise;
  };

  const workouts = read.flatMap(({ date, lines }): PastedWorkout[] => {
    if (lines.length === 0) return [];
    const exercises = lines.map(({ name, unit, sets, note }) => {
      const exercise = exerciseNamed(name);
      return { exerciseId: exercise.id, unit: unit ?? exercise.unit, sets, note };
    });
    const planned = exercises.map(({ exerciseId, sets }) => ({ exerciseId, sets: sets.length }));
    const same = [...plan.workouts, ...planWorkouts].find((w) => isSame(w.exercises, planned));
    if (!same) {
      const added = { id: newId(), name: nameOf(plan, planWorkouts), exercises: planned };
      planWorkouts.push(added);
      return [{ date, planWorkoutId: added.id, exercises }];
    }
    if (planWorkouts.includes(same) && planned.length >= same.exercises.length) {
      // The latest time you did all of it says which exercises it has. A day you stopped early
      // doesn't make it fewer sets.
      const before = new Map(same.exercises.map((e) => [e.exerciseId, e.sets]));
      same.exercises = planned.map((e) => ({
        ...e,
        sets: Math.max(e.sets, before.get(e.exerciseId) ?? 0),
      }));
    }
    return [{ date, planWorkoutId: same.id, exercises }];
  });
  return { newExercises, workouts, planWorkouts };
}

type Planned = PlanWorkout['exercises'];

function isSame(a: Planned, b: Planned): boolean {
  const ids = new Set(a.map((e) => e.exerciseId));
  const shared = b.filter((e) => ids.has(e.exerciseId)).length;
  return shared > Math.min(a.length, b.length) * SAME;
}

/** "Workout A", "Workout B" and so on, until you name it. */
const nameOf = (plan: Plan, added: PlanWorkout[]) =>
  `Workout ${String.fromCharCode(65 + plan.workouts.length + added.length)}`;

const HOUR = 3_600_000;

/** Everything to save. A workout without a date, or of today, is taken to have just ended. */
export function changesOf(
  { newExercises, workouts, planWorkouts }: Pasted,
  plan: Plan,
  newId: () => string,
  now: Date,
): Change[] {
  const all = [...plan.workouts, ...planWorkouts];
  return [
    ...newExercises.map(({ id, ...value }): Change => ({ kind: 'exercise', id, value })),
    ...(planWorkouts.length > 0
      ? [{ kind: 'plan', value: { ...plan, workouts: all } } satisfies Change]
      : []),
    ...workouts.map(({ date, planWorkoutId, exercises }): Change => {
      // The notes don't say when it was, so it's noon.
      const noon = date ? new Date(`${date}T12:00:00`) : now;
      const end = noon < now ? noon : now;
      return {
        kind: 'workout',
        id: newId(),
        value: {
          planWorkoutId,
          name: all.find((w) => w.id === planWorkoutId)?.name ?? 'Workout',
          startedAt: new Date(end.getTime() - HOUR).toISOString(),
          finishedAt: end.toISOString(),
          exercises,
        },
      };
    }),
  ];
}
