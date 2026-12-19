'use client';

import type { HealthLog } from '@lt/shared';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { monthYear, shortDate } from '@/shared/dates';
import { GymArt } from '@/shared/health/art';
import { change, keepSession } from '@/shared/health/health';
import { reopen } from '@/shared/health/session-rules';
import { repsText, whenText } from '@/shared/health/text';
import { dayOf } from '@/shared/progress/schedule';
import { Top, weightsText } from './exercises';
import { history } from './run-rules';
import { runText } from './runs';
import { useTop } from './use-top';
import { back, go, home } from './use-view';

/** Every workout and run, by month, newest first. */
export function WorkoutList({ log }: { log: HealthLog }) {
  useTop();
  const today = dayOf(new Date());
  const all = history(log.workouts, log.runs);
  const months = Map.groupBy(all, (done) => done.at.slice(0, 7));
  return (
    <main id="main" className="health-split">
      <div>
        <Top title={log.runs.length > 0 ? 'Workouts and runs' : 'Workouts'} />
        {all.length === 0 && <p>None yet.</p>}
        {[...months].map(([month, done]) => (
          <section key={month} className="mb-5">
            <h2 className="mb-2">{monthYear(month)}</h2>
            {done.map((d) =>
              d.kind === 'run' ? (
                <button
                  key={d.run.id}
                  type="button"
                  className="train-choice"
                  onClick={() => go({ show: 'run', id: d.run.id })}
                >
                  <span>
                    <b>Run</b>
                    <span className="health-note">
                      {whenText(d.at, today)}, {runText(d.run)}
                    </span>
                  </span>
                  <ChevronRight size={18} aria-hidden className="text-muted" />
                </button>
              ) : (
                <button
                  key={d.workout.id}
                  type="button"
                  className="train-choice"
                  onClick={() => go({ show: 'workout', id: d.workout.id })}
                >
                  <span>
                    <b>{d.workout.name}</b>
                    <span className="health-note">
                      {whenText(d.at, today)},{' '}
                      {d.workout.exercises.length === 1
                        ? '1 exercise'
                        : `${d.workout.exercises.length} exercises`}
                    </span>
                  </span>
                  <ChevronRight size={18} aria-hidden className="text-muted" />
                </button>
              ),
            )}
          </section>
        ))}
      </div>
      <aside className="health-aside">
        <GymArt />
        <h2>Every workout</h2>
        <p>Newest first, by month. Tap one to see each set, fix a number, or start it again.</p>
      </aside>
    </main>
  );
}

const TIME = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit' });

/** One workout, every set, and the way to fix or delete it. */
export function WorkoutPage({ id, log }: { id?: string; log: HealthLog }) {
  useTop();
  const [deleting, setDeleting] = useState(false);
  const workout = log.workouts.find((w) => w.id === id);
  if (!workout) {
    return (
      <main id="main">
        <Top title="Workout" parent={{ show: 'workouts' }} />
        <p>This workout isn’t here. It may have been deleted.</p>
      </main>
    );
  }
  const nameOf = (exerciseId: string) =>
    log.exercises.find((e) => e.id === exerciseId)?.name ?? 'An exercise';
  const minutes = Math.round(
    (Date.parse(workout.finishedAt) - Date.parse(workout.startedAt)) / 60_000,
  );

  return (
    <main id="main" className="health-split">
      <div className="flex flex-col gap-4">
        <Top title={workout.name} parent={{ show: 'workouts' }} />
        <p className="health-note -mt-3">
          {shortDate(workout.startedAt)}, {TIME.format(new Date(workout.startedAt))}
          {minutes > 0 && minutes < 600 && `, ${minutes} minutes`}
        </p>
        <ul className="health-card !py-1">
          {workout.exercises.map((e) => (
            <li key={e.exerciseId} className="border-t border-line first:border-0">
              <button
                type="button"
                className="flex min-h-14 w-full items-center justify-between gap-3 text-left"
                onClick={() => go({ show: 'exercise', id: e.exerciseId })}
              >
                <span>
                  <b className="block font-semibold">{nameOf(e.exerciseId)}</b>
                  <span className="health-note">{weightsText(e.sets, e.unit)}</span>
                </span>
                <span className="font-semibold tabular-nums">{repsText(e.sets)}</span>
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="health-plain"
          onClick={() => {
            home();
            keepSession(reopen(workout));
          }}
        >
          Fix a number
        </button>
        {deleting ? (
          <section className="health-card" aria-live="polite">
            <p className="mb-3 font-semibold">Delete this workout? It can’t be brought back.</p>
            <div className="flex gap-2">
              <button
                type="button"
                className="health-plain !text-danger"
                onClick={() => {
                  change({ kind: 'workout', id: workout.id, value: null });
                  back({ show: 'workouts' });
                }}
              >
                Delete
              </button>
              <button type="button" className="health-plain" onClick={() => setDeleting(false)}>
                Keep it
              </button>
            </div>
          </section>
        ) : (
          <button
            type="button"
            className="health-text self-start text-muted"
            onClick={() => setDeleting(true)}
          >
            Delete this workout
          </button>
        )}
      </div>
      <aside className="health-aside">
        <GymArt />
        <h2>Fix anything</h2>
        <p>
          A finished workout can be opened again to change a set. History and suggestions follow
          what is saved here.
        </p>
      </aside>
    </main>
  );
}
