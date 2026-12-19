'use client';

import type { Exercise, HealthLog } from '@lt/shared';
import { ChevronRight, Pencil } from 'lucide-react';
import { useState } from 'react';
import { BarArt } from '@/shared/health/art';
import { Body } from '@/shared/health/body';
import { muscleNames } from '@/shared/health/exercises';
import { change } from '@/shared/health/health';
import { exerciseHistory, record } from '@/shared/health/records-rules';
import { repsText, weightText, whenText } from '@/shared/health/text';
import { dayOf } from '@/shared/progress/schedule';
import { ExerciseForm } from './exercise-form';
import { PickExercise } from './pick-exercise';
import { ProgressChart } from './progress-chart';
import { useTop } from './use-top';
import { back, go } from './use-view';

/** Your exercises, the latest done first. */
export function ExerciseList({ log }: { log: HealthLog }) {
  useTop();
  const [adding, setAdding] = useState(false);
  const today = dayOf(new Date());
  const lastOf = (e: Exercise) =>
    log.workouts.find((w) => w.exercises.some((x) => x.exerciseId === e.id));
  const order = (e: Exercise) => lastOf(e)?.startedAt ?? '';
  const shown = log.exercises
    .filter((e) => !e.hidden)
    .toSorted((a, b) => order(b).localeCompare(order(a)));
  const hidden = log.exercises.filter((e) => e.hidden);

  if (adding) {
    return (
      <PickExercise
        exercises={log.exercises}
        taken={[]}
        onPick={(e) => {
          setAdding(false);
          go({ show: 'exercise', id: e.id });
        }}
        onClose={() => setAdding(false)}
      />
    );
  }

  const row = (e: Exercise) => {
    const when = lastOf(e);
    const last = when?.exercises.find((x) => x.exerciseId === e.id);
    return (
      <button
        key={e.id}
        type="button"
        className="train-choice"
        onClick={() => go({ show: 'exercise', id: e.id })}
      >
        <span>
          <b>{e.name}</b>
          <span className="health-note">
            {last && when
              ? `${[weightText(Math.max(...last.sets.map((s) => s.weight ?? 0)) || null, last.unit), repsText(last.sets) === '~' ? 'not counted' : repsText(last.sets)].filter(Boolean).join(', ')}. ${whenText(when.startedAt, today)}`
              : 'Not done yet'}
          </span>
        </span>
        <ChevronRight size={18} aria-hidden className="text-muted" />
      </button>
    );
  };

  return (
    <main id="main" className="health-split">
      <div>
        <Top title="Exercises" />
        <button type="button" className="health-plain mb-3" onClick={() => setAdding(true)}>
          Add an exercise
        </button>
        {shown.map(row)}
        {hidden.length > 0 && (
          <details className="mt-4">
            <summary className="health-text flex cursor-pointer items-center text-muted">
              Hidden ({hidden.length})
            </summary>
            {hidden.map(row)}
          </details>
        )}
      </div>
      <aside className="health-aside">
        <BarArt />
        <h2>Your exercises</h2>
        <p>
          The ones you did lately come first. Tap one for its chart, its best set and every time you
          did it.
        </p>
      </aside>
    </main>
  );
}

/** Everything about one exercise: its chart, its best, and every time you did it. */
export function ExercisePage({ id, log }: { id?: string; log: HealthLog }) {
  useTop();
  const [editing, setEditing] = useState(false);
  const exercise = log.exercises.find((e) => e.id === id);
  if (!exercise) {
    return (
      <main id="main">
        <Top title="Exercise" parent={{ show: 'exercises' }} />
        <p>This exercise isn’t on this phone.</p>
      </main>
    );
  }
  if (editing) return <ExerciseForm exercise={exercise} onClose={() => setEditing(false)} />;

  const today = dayOf(new Date());
  const history = exerciseHistory(exercise, log.workouts);
  const best = record(history);
  const times = log.workouts.flatMap((w) =>
    w.exercises.filter((e) => e.exerciseId === exercise.id).map((done) => ({ workout: w, done })),
  );
  const { id: _, ...value } = exercise;

  return (
    <main id="main" className="health-split">
      <div className="flex flex-col gap-4">
        <Top title={exercise.name} parent={{ show: 'exercises' }} />
        <div className="-mt-3 flex items-start gap-3">
          <p className="health-note flex-1">
            {exercise.muscles.map((m) => muscleNames[m]).join(', ') || 'No muscles chosen'}. Steps
            of {exercise.step} {exercise.unit}, {exercise.repMin} to {exercise.repMax} reps.
            <button
              type="button"
              className="health-text ml-1 inline-flex items-center gap-1 text-ink"
              onClick={() => setEditing(true)}
            >
              <Pencil size={15} aria-hidden /> Change
            </button>
          </p>
          <Body muscles={exercise.muscles} className="h-20 flex-none" />
        </div>

        {history.length > 1 && (
          <section className="health-card">
            <ProgressChart points={history} unit={exercise.unit} />
          </section>
        )}
        {best && (
          <p>
            <b className="font-semibold">Best set: </b>
            {best.best.weight !== null && `${weightText(best.best.weight, exercise.unit)} × `}
            {best.best.reps} reps, {whenText(best.startedAt, today)}
          </p>
        )}

        <section>
          <h2 className="mb-2">{times.length === 0 ? 'Not done yet' : 'Every time'}</h2>
          {times.map(({ workout, done }) => (
            <button
              key={workout.id}
              type="button"
              className="train-choice"
              onClick={() => go({ show: 'workout', id: workout.id })}
            >
              <span>
                <b>{whenText(workout.startedAt, today)}</b>
                <span className="health-note">{workout.name}</span>
              </span>
              <span className="text-right tabular-nums">
                <span className="block font-semibold">{repsText(done.sets)}</span>
                <span className="health-note">{weightsText(done.sets, done.unit)}</span>
              </span>
            </button>
          ))}
        </section>

        <button
          type="button"
          className="health-text self-start text-muted"
          onClick={() =>
            change({
              kind: 'exercise',
              id: exercise.id,
              value: { ...value, hidden: !exercise.hidden },
            })
          }
        >
          {exercise.hidden ? 'Show it again' : 'Hide this exercise'}
        </button>
        {!exercise.hidden && (
          <p className="health-note -mt-3">
            Hidden exercises keep their history, and aren’t offered when you add one.
          </p>
        )}
      </div>
      <aside className="health-aside">
        <BarArt />
        <h2>What counts</h2>
        <p>
          Best sets and the chart use counted sets only. Sets done without counting reps still count
          as training that day.
        </p>
      </aside>
    </main>
  );
}

/** `95 lb`, or `95, 85 lb` when the sets were at different weights. */
export function weightsText(sets: { weight: number | null }[], unit: Exercise['unit']) {
  const weights = [...new Set(sets.map((s) => s.weight).filter((w) => w !== null))];
  return weights.length === 0 ? '' : `${weights.join(', ')} ${unit}`;
}

/** A page's title, with the way back. */
export function Top({ title, parent }: { title: string; parent?: Parameters<typeof back>[0] }) {
  return (
    <header className="health-top">
      <h1>{title}</h1>
      <button type="button" className="health-text" onClick={() => back(parent)}>
        Back
      </button>
    </header>
  );
}
