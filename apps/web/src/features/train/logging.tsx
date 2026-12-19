'use client';

import type { Exercise, HealthLog, Muscle, Workout } from '@lt/shared';
import { Check, Pencil, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { shortDate } from '@/shared/dates';
import { BarArt, ChalkArt } from '@/shared/health/art';
import { Body, Figure } from '@/shared/health/body';
import { Empty } from '@/shared/health/empty';
import { muscleNames } from '@/shared/health/exercises';
import { finish, keepSession } from '@/shared/health/health';
import { advice, timesDone } from '@/shared/health/progression-rules';
import {
  addExercise,
  addSet,
  changeReps,
  changeWeight,
  currentSet,
  doLater,
  finishSession,
  fixSet,
  isDone,
  logSet,
  logUncounted,
  openExercise,
  removeExercise,
  removeSet,
  type Session,
  type SessionExercise,
  swapExercise,
} from '@/shared/health/session-rules';
import { repsText, weightText, whenText } from '@/shared/health/text';
import { dayOf } from '@/shared/progress/schedule';
import { ExerciseForm } from './exercise-form';
import { NumberField } from './number-field';
import { PickExercise } from './pick-exercise';
import { RestCount, RestSetting, startRest } from './rest';
import { Sending } from './sending';

/** A workout in progress: one list, with the exercise you're on open in place. */
export function Logging({
  session,
  log,
  onFinished,
}: {
  session: Session;
  log: HealthLog;
  onFinished: (workout: Workout) => void;
}) {
  const [past, setPast] = useState<Session[]>([]);
  const [view, setView] = useState<'list' | 'add' | 'swap' | 'edit' | 'leave'>('list');

  /** Makes a step that Undo takes back. */
  function step(next: Session) {
    setPast([...past.slice(-30), session]);
    keepSession(next);
  }
  function undo() {
    const last = past.at(-1);
    if (last) keepSession(last);
    setPast(past.slice(0, -1));
  }
  function end() {
    const value = finishSession(session);
    if (!value) return setView('leave');
    finish({ kind: 'workout', id: session.id, value });
    onFinished({ ...value, id: session.id });
  }

  const exerciseOf = (id: string) => log.exercises.find((e) => e.id === id);
  const open = session.open === null ? undefined : session.exercises[session.open];
  const openedExercise = open && exerciseOf(open.exerciseId);

  if (view === 'swap' && session.open !== null) {
    const index = session.open;
    return (
      <PickExercise
        exercises={log.exercises}
        taken={session.exercises.map((e) => e.exerciseId)}
        onPick={(exercise) => {
          step(swapExercise(session, index, exercise, log));
          setView('list');
        }}
        onClose={() => setView('list')}
      />
    );
  }
  if (view === 'add') {
    return (
      <PickExercise
        exercises={log.exercises}
        taken={session.exercises.map((e) => e.exerciseId)}
        onPick={(exercise) => {
          step(addExercise(session, exercise, log));
          setView('list');
        }}
        onClose={() => setView('list')}
      />
    );
  }
  if (view === 'edit' && openedExercise) {
    return <ExerciseForm exercise={openedExercise} onClose={() => setView('list')} />;
  }

  return (
    <main id="main" className="log">
      <div className="log-list">
        <header className="log-top">
          <div>
            <h1>{session.name}</h1>
            {past.length > 0 && (
              <button type="button" className="health-text" onClick={undo}>
                Undo
              </button>
            )}
            <button type="button" className="health-text" onClick={end}>
              Finish
            </button>
          </div>
          {session.past && <p className="health-note -mt-1">{shortDate(session.startedAt)}</p>}
          <ol
            className="log-marks"
            aria-label={`${session.exercises.filter(isDone).length} of ${session.exercises.length} exercises done`}
          >
            {session.exercises.map((e, i) => (
              <li
                key={e.exerciseId}
                data-state={isDone(e) ? 'done' : i === session.open ? 'open' : undefined}
              />
            ))}
          </ol>
          <RestCount session={session.id} />
        </header>

        {view === 'leave' && (
          <section className="health-card my-3">
            <h2>Nothing is logged yet</h2>
            <div className="mt-3 flex gap-2">
              <button type="button" className="health-plain" onClick={() => keepSession(null)}>
                Throw it away
              </button>
              <button type="button" className="health-plain" onClick={() => setView('list')}>
                Keep going
              </button>
            </div>
          </section>
        )}

        {session.exercises.length === 0 ? (
          <Empty
            art={<ChalkArt />}
            title="An empty workout"
            className="mt-2"
            action={
              <button type="button" className="health-main" onClick={() => setView('add')}>
                Add an exercise
              </button>
            }
          >
            Add exercises as you go. Next time they’re here, with today’s numbers to beat.
          </Empty>
        ) : (
          <div className="log-heads" aria-hidden="true">
            <span>Exercise</span>
            <span>Last</span>
            <span>Today</span>
          </div>
        )}
        {session.exercises.map((entry, i) => {
          const exercise = exerciseOf(entry.exerciseId);
          if (!exercise) return null;
          const [last] = timesDone(exercise.id, log.workouts);
          if (i === session.open) {
            return (
              <OpenExercise
                key={entry.exerciseId}
                exercise={exercise}
                entry={entry}
                session={session}
                log={log}
                step={step}
                onEdit={() => setView('edit')}
                onRemove={() => step(removeExercise(session, i))}
                onSwap={() => setView('swap')}
                onLater={
                  session.exercises.some((e, j) => j !== i && !isDone(e))
                    ? () => step(doLater(session, i))
                    : undefined
                }
              />
            );
          }
          const done = entry.sets.filter((s) => s.done);
          const weight = (done.at(-1) ?? entry.sets[0])?.weight ?? null;
          return (
            <button
              key={entry.exerciseId}
              type="button"
              className="log-row"
              onClick={() => keepSession(openExercise(session, i))}
            >
              <span>
                <b>{exercise.name}</b> <small>{weightText(weight, entry.unit)}</small>
              </span>
              <span className="log-last">{last && repsText(last.sets)}</span>
              <span className="log-today">{repsText(done)}</span>
            </button>
          );
        })}

        <div className="mt-1 flex flex-wrap justify-between gap-x-3 border-t border-line pt-1">
          {session.exercises.length > 0 && (
            <button type="button" className="health-text" onClick={() => setView('add')}>
              Add an exercise
            </button>
          )}
          <RestSetting log={log} />
        </div>
        {session.exercises.length > 0 && session.open === null && (
          <button type="button" className="health-main mt-3" onClick={end}>
            Finish workout
          </button>
        )}
        <Sending />
      </div>
      <Beside session={session} log={log} exercise={openedExercise} />
    </main>
  );
}

/**
 * On wider screens, beside the list: the exercise you're on, from both sides, and the last times you
 * did it. Worked out from what's already on the phone, so it never waits.
 */
function Beside({
  session,
  log,
  exercise,
}: {
  session: Session;
  log: HealthLog;
  exercise: Exercise | undefined;
}) {
  if (session.exercises.length === 0) {
    return (
      <aside className="log-aside" aria-label="How logging works">
        <BarArt />
        <h2>How it works</h2>
        <p className="health-note">
          The exercise you’re on opens in the list. Log a set with one tap when it went like last
          time, or change the reps and weight first. Any number can be typed.
        </p>
      </aside>
    );
  }
  const today = dayOf(new Date());
  const sets = session.exercises.reduce((sum, e) => sum + e.sets.filter((s) => s.done).length, 0);
  const done = session.exercises.filter(isDone).length;
  const summary = (
    <p className="health-note">
      {sets === 1 ? '1 set' : `${sets} sets`} logged, {done} of {session.exercises.length} exercises
      done.
    </p>
  );
  if (!exercise) {
    return (
      <aside className="log-aside" aria-label="This workout">
        <BarArt />
        <h2>{session.name}</h2>
        {summary}
      </aside>
    );
  }
  const times = log.workouts
    .flatMap((w) =>
      w.exercises.filter((e) => e.exerciseId === exercise.id).map((e) => ({ at: w.startedAt, e })),
    )
    .slice(0, 4);
  const lit = (m: Muscle) => (exercise.muscles.includes(m) ? 'var(--muscle-on)' : 'var(--muscle)');
  return (
    <aside className="log-aside" aria-label={`${exercise.name}, earlier`}>
      <span className="flex justify-center gap-3">
        <Figure side="front" fill={lit} className="h-40" />
        <Figure side="back" fill={lit} className="h-40" />
      </span>
      <h2>{exercise.name}</h2>
      {times.length === 0 ? (
        <p className="health-note">The first time. Whatever you log today is the number to beat.</p>
      ) : (
        <ul>
          {times.map(({ at, e }) => (
            <li key={at}>
              <span>{whenText(at, today)}</span>
              <span className="tabular-nums">
                <small>
                  {weightText(Math.max(...e.sets.map((s) => s.weight ?? 0)) || null, e.unit)}
                </small>{' '}
                <b>{repsText(e.sets)}</b>
              </span>
            </li>
          ))}
        </ul>
      )}
      {summary}
    </aside>
  );
}

function OpenExercise({
  exercise,
  entry,
  session,
  log,
  step,
  onEdit,
  onRemove,
  onSwap,
  onLater,
}: {
  exercise: Exercise;
  entry: SessionExercise;
  session: Session;
  log: HealthLog;
  step: (next: Session) => void;
  onEdit: () => void;
  onRemove: () => void;
  onSwap: () => void;
  onLater?: () => void;
}) {
  const current = currentSet(session);
  const set = entry.sets[current];
  const [last] = timesDone(exercise.id, log.workouts);
  const begun = entry.sets.some((s) => s.done);
  const tip = begun ? undefined : advice(exercise, log.workouts, entry.from.length);
  const weightOf = (weight: number) => changeWeight(session, weight, exercise.repMin);
  const { unit } = entry;
  const card = useRef<HTMLElement>(null);
  useEffect(() => {
    card.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  return (
    <section ref={card} className="health-card log-card" aria-label={exercise.name}>
      <div className="log-card-top">
        <div>
          <h2>
            {exercise.name}
            <button
              type="button"
              aria-label={`Edit ${exercise.name}`}
              className="-my-3 p-3 align-middle text-muted"
              onClick={onEdit}
            >
              <Pencil size={16} aria-hidden />
            </button>
          </h2>
          <p className="health-note">{exercise.muscles.map((m) => muscleNames[m]).join(', ')}</p>
        </div>
        <Body muscles={exercise.muscles} className="h-[5.75rem]" />
      </div>

      {set && exercise.equipment !== 'bodyweight' && (
        <div className="log-weight">
          <div>
            <span className="block font-semibold">Weight, {unit}</span>
            <span className="health-note">{aboutWeight(exercise, entry, set.weight)}</span>
          </div>
          <NumberField
            of="weight"
            label={`Weight in ${unit}`}
            value={set.weight}
            step={exercise.step}
            max={2000}
            onChange={(weight) => keepSession(weightOf(weight))}
          />
        </div>
      )}
      {tip && set && set.weight !== tip.weight && (
        <button type="button" className="log-hint" onClick={() => step(weightOf(tip.weight))}>
          {tip.kind === 'heavier'
            ? `You hit ${last && repsText(last.sets)} last time. Try ${weightText(tip.weight, unit)}`
            : `Stuck for three workouts. Try a lighter week at ${weightText(tip.weight, unit)}`}
        </button>
      )}

      <ol>
        {entry.sets.map((s, i) => {
          const before = last?.sets[i]?.reps;
          const state = i === current ? 'now' : s.done ? 'done' : 'waiting';
          const name = `Set ${i + 1}`;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: a set is nothing more than its place
            <li key={i} className="log-set" data-state={state}>
              {state === 'done' ? (
                <button
                  type="button"
                  className="log-set-done"
                  aria-label={`${name}, ${s.reps ?? 'not counted'}. Fix it`}
                  onClick={() => keepSession(fixSet(session, i))}
                >
                  <span className="log-set-name">{name}</span>
                  <span className="log-set-last">
                    {s.weight !== null && s.weight !== set?.weight && weightText(s.weight, unit)}
                  </span>
                  <Pencil size={15} aria-hidden />
                  <b>{s.reps ?? '~'}</b>
                </button>
              ) : (
                <>
                  <span className="log-set-name">{name}</span>
                  <span className="log-set-last">{before != null && `${before} last`}</span>
                  {state === 'now' && (
                    <NumberField
                      of="reps"
                      label={`Reps of set ${i + 1}`}
                      value={s.reps}
                      step={1}
                      min={0.5}
                      max={1000}
                      onChange={(reps) => keepSession(changeReps(session, reps))}
                    />
                  )}
                </>
              )}
              {entry.sets.length > 1 && (
                <button
                  type="button"
                  className="log-remove"
                  aria-label={`Remove set ${i + 1}`}
                  onClick={() => step(removeSet(session, i))}
                >
                  <X size={18} aria-hidden />
                </button>
              )}
            </li>
          );
        })}
      </ol>

      {set ? (
        <button
          type="button"
          className="health-main mt-2"
          onClick={() => {
            if (session.fixing === null) startRest(session.id, log);
            step(logSet(session, new Date()));
          }}
        >
          {session.fixing === null ? `Log set ${current + 1}` : `Save set ${current + 1}`}
        </button>
      ) : (
        <p className="health-note mt-2 flex items-center gap-2">
          <Check size={18} aria-hidden /> Done. Tap a set to fix it.
        </p>
      )}
      <div className="mt-1 flex flex-wrap justify-between gap-x-3">
        <button type="button" className="health-text" onClick={() => step(addSet(session))}>
          Add a set
        </button>
        {set && !set.done && (
          <button
            type="button"
            className="health-text"
            onClick={() => {
              if (session.fixing === null) startRest(session.id, log);
              step(logUncounted(session, new Date()));
            }}
          >
            Did it, didn’t count
          </button>
        )}
      </div>
      {!begun && (
        <div className="flex justify-between gap-3 border-t border-line text-muted">
          <button type="button" className="health-text" onClick={onSwap}>
            Swap
          </button>
          {onLater && (
            <button type="button" className="health-text" onClick={onLater}>
              Do it later
            </button>
          )}
          <button type="button" className="health-text" onClick={onRemove}>
            Not today
          </button>
        </div>
      )}
    </section>
  );
}

/** The weight in each hand, or how it compares with last time. */
function aboutWeight(exercise: Exercise, { from, unit }: SessionExercise, weight: number | null) {
  if (weight === null) return 'Tap the number to type';
  if (exercise.equipment === 'dumbbell') return `${weight / 2} in each hand`;
  const before = from[0]?.weight ?? null;
  if (before === null) return '';
  return before === weight ? 'Same as last time' : `Last time ${weightText(before, unit)}`;
}
