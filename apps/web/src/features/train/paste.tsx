'use client';

import type { Exercise, HealthLog } from '@lt/shared';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { shortDate } from '@/shared/dates';
import { muscleNames } from '@/shared/health/exercises';
import { change } from '@/shared/health/health';
import { readWorkouts } from '@/shared/health/read-rules';
import { dayOf } from '@/shared/progress/schedule';
import { ExerciseForm } from './exercise-form';
import { changesOf, type Pasted, sortPasted } from './paste-rules';

const EXAMPLE = `Sunday 3/1
Bench Press 60kg 8-8
Lat Pulldown 50kg 10-8
Bicep Curls 30lbs 9
Pressdown 40lbs ~`;

/** Reads workouts out of your notes, shows what it understood, and saves them once you agree. */
export function Paste({ log, onClose }: { log: HealthLog; onClose: () => void }) {
  const [text, setText] = useState('');
  const [found, setFound] = useState<{ pasted: Pasted; unread: string[] }>();
  const [editing, setEditing] = useState<Exercise>();

  function read() {
    const workouts = readWorkouts(text, dayOf(new Date()));
    setFound({
      pasted: sortPasted(workouts, log.exercises, log.plan, () => crypto.randomUUID()),
      unread: workouts.flatMap((w) => w.unread),
    });
  }

  if (!found) {
    return (
      <main id="main">
        <header className="health-top">
          <h1>Paste your workouts</h1>
          <button type="button" className="health-text" onClick={onClose}>
            Cancel
          </button>
        </header>
        <p className="health-note mb-3">
          One exercise on each line, the way you write it in Notes. You can paste several days at
          once: the ones that repeat become your plan.
        </p>
        <textarea
          aria-label="Your workouts"
          rows={12}
          placeholder={EXAMPLE}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          type="button"
          className="health-main mt-3"
          disabled={text.trim() === ''}
          onClick={read}
        >
          Read it
        </button>
      </main>
    );
  }

  const { pasted, unread } = found;
  const set = (next: Partial<Pasted>) => setFound({ ...found, pasted: { ...pasted, ...next } });
  if (editing) {
    return (
      <ExerciseForm
        exercise={editing}
        onClose={() => setEditing(undefined)}
        onSave={(saved) =>
          set({ newExercises: pasted.newExercises.map((e) => (e.id === saved.id ? saved : e)) })
        }
      />
    );
  }

  const nameOf = (id: string) =>
    [...pasted.newExercises, ...log.exercises].find((e) => e.id === id)?.name;
  const unnamed = pasted.planWorkouts.some((w) => w.name.trim() === '');
  function save() {
    change(...changesOf(pasted, log.plan, () => crypto.randomUUID(), new Date()));
    onClose();
  }

  return (
    <main id="main" className="flex flex-col gap-4">
      <header className="health-top !pb-0">
        <h1>Is this right?</h1>
        <button type="button" className="health-text" onClick={() => setFound(undefined)}>
          Back to the text
        </button>
      </header>

      {unread.length > 0 && (
        <section className="health-card">
          <h2>Couldn’t read</h2>
          <ul className="my-2">
            {unread.map((line) => (
              <li key={line} className="text-danger">
                {line}
              </li>
            ))}
          </ul>
          <p className="health-note">Go back to fix these lines, or leave them out.</p>
        </section>
      )}

      {pasted.planWorkouts.map((workout) => (
        <section key={workout.id} className="health-card">
          <label>
            <span className="health-label">Plan workout</span>
            <input
              value={workout.name}
              maxLength={80}
              onFocus={(e) => e.target.select()}
              onChange={(e) =>
                set({
                  planWorkouts: pasted.planWorkouts.map((w) =>
                    w.id === workout.id ? { ...w, name: e.target.value } : w,
                  ),
                })
              }
            />
          </label>
          <ul className="mt-3">
            {workout.exercises.map(({ exerciseId, sets }) => (
              <li key={exerciseId} className="flex justify-between gap-3 py-1">
                <span>{nameOf(exerciseId)}</span>
                <span className="text-muted">{sets === 1 ? '1 set' : `${sets} sets`}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {pasted.newExercises.length > 0 && (
        <section>
          <h2 className="mb-2">New exercises</h2>
          {pasted.newExercises.map((e) => (
            <button key={e.id} type="button" className="train-choice" onClick={() => setEditing(e)}>
              <span>
                <b>{e.name}</b>
                <span className={e.muscles.length > 0 ? 'health-note' : 'text-danger'}>
                  {e.muscles.length > 0
                    ? `${e.muscles.map((m) => muscleNames[m]).join(', ')}. Steps of ${e.step} ${e.unit}`
                    : 'Which muscles? Tap to choose'}
                </span>
              </span>
              <Pencil size={16} aria-hidden className="text-muted" />
            </button>
          ))}
        </section>
      )}

      <p className="health-note">
        {pasted.workouts.length === 0
          ? 'There is nothing to save yet.'
          : `${pasted.workouts.length === 1 ? 'One workout' : `${pasted.workouts.length} workouts`} to save: ${pasted.workouts
              .map(({ date }) => (date ? shortDate(date) : 'today'))
              .join(', ')}.`}
      </p>
      <button
        type="button"
        className="health-main"
        disabled={pasted.workouts.length === 0 || unnamed}
        onClick={save}
      >
        Save
      </button>
    </main>
  );
}
