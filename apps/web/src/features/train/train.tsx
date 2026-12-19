'use client';

import type { HealthLog, Plan, Workout } from '@lt/shared';
import { ChevronRight, ClipboardPaste, Footprints, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { keepSession, useHealth } from '@/shared/health/health';
import { nextWorkout, thisWeek } from '@/shared/health/plan-rules';
import { type Session, startSession } from '@/shared/health/session-rules';
import { whenText } from '@/shared/health/text';
import { dayOf } from '@/shared/progress/schedule';
import { SignInTo } from '@/shared/sign-in-link';
import { BodyMap } from './body-map';
import { ExerciseList, ExercisePage } from './exercises';
import { Finished } from './finished';
import { Logging } from './logging';
import { Paste } from './paste';
import { PlanEditor } from './plan-editor';
import { history } from './run-rules';
import { Runs } from './runs';
import { Sending } from './sending';
import { go, home, useView } from './use-view';
import { WorkoutList, WorkoutPage } from './workouts';

/**
 * Everything about training on one page. A workout opens in place, so starting one never waits for a
 * page to load, and the other views only change the address.
 */
export function Train() {
  const { state, log, session } = useHealth();
  const view = useView();
  const [finished, setFinished] = useState<{ workout: Workout; session: Session }>();
  const [pasting, setPasting] = useState(false);

  // Today's Start opens `/health/train?start=…`.
  const starting = view.start;
  useEffect(() => {
    if (state !== 'ready' || !starting) return;
    home();
    const workout = log.plan.workouts.find((w) => w.id === starting);
    if (workout && !session)
      keepSession(startSession(workout, log, crypto.randomUUID(), new Date()));
  }, [state, starting, log, session]);

  if (session) {
    // While you go back to a workout you finished, it's not its own last time.
    const others = log.workouts.filter((w) => w.id !== session.id);
    return (
      <Logging
        session={session}
        log={{ ...log, workouts: others }}
        onFinished={(workout) => setFinished({ workout, session })}
      />
    );
  }
  if (finished) {
    return (
      <Finished
        workout={finished.workout}
        planned={finished.session.exercises.length}
        log={log}
        onBack={() => keepSession(finished.session)}
        onClose={() => setFinished(undefined)}
      />
    );
  }
  // Setting up opens `/health/train?show=paste`.
  if (pasting || view.show === 'paste') {
    return (
      <Paste
        log={log}
        onClose={() => {
          setPasting(false);
          if (view.show === 'paste') home();
        }}
      />
    );
  }
  if (state === 'ready') {
    if (view.show === 'exercises') return <ExerciseList log={log} />;
    if (view.show === 'exercise') return <ExercisePage id={view.id} log={log} />;
    if (view.show === 'workouts') return <WorkoutList log={log} />;
    if (view.show === 'workout') return <WorkoutPage id={view.id} log={log} />;
    if (view.show === 'plan') return <PlanEditor log={log} />;
    if (view.show === 'run') return <Runs id={view.id} log={log} />;
  }

  const today = dayOf(new Date());
  const week = thisWeek(log.plan, log.workouts, today);
  return (
    <main id="main" aria-busy={state === 'loading'}>
      <header className="health-top">
        <h1>Train</h1>
        {state === 'ready' && log.plan.workouts.length > 0 && (
          <span className="text-muted">
            {week.done} of {week.planned} this week
          </span>
        )}
      </header>
      {state === 'visitor' && <SignInTo>log your workouts</SignInTo>}
      {state === 'offline' && (
        <p>Your workouts can’t be loaded. Connect once, and from then on this works offline.</p>
      )}
      {state === 'ready' && <Start log={log} onPaste={() => setPasting(true)} />}
      <Sending />
    </main>
  );
}

function Start({ log, onPaste }: { log: HealthLog; onPaste: () => void }) {
  const { plan, workouts } = log;
  const today = dayOf(new Date());
  const next = nextWorkout(plan, workouts);
  const lately = history(workouts, log.runs).slice(0, 3);
  const start = (
    workout: Pick<Plan['workouts'][number], 'name' | 'exercises'> & { id: string | null },
  ) => {
    home();
    keepSession(startSession(workout, log, crypto.randomUUID(), new Date()));
  };
  const about = (id: string) => {
    const last = workouts.find((w) => w.planWorkoutId === id);
    return last ? whenText(last.startedAt, today) : 'Not done yet';
  };
  const lastDone = (id: string) => {
    const when = about(id);
    if (when === 'Not done yet') return when;
    return `Last done ${['Today', 'Yesterday'].includes(when) ? when.toLowerCase() : when}`;
  };

  return (
    <div className="flex flex-col gap-4">
      {next ? (
        <button type="button" className="train-next" onClick={() => start(next)}>
          <span>
            <b>{next.name}</b>
            {next.exercises.length === 0 ? 'No exercises yet' : lastDone(next.id)}
          </span>
          <span className="train-start">Start</span>
        </button>
      ) : (
        <section className="health-card">
          <h2>Set up your plan</h2>
          <p className="my-2">
            Paste a few workouts from your notes. It finds the ones that repeat, and you’ll see last
            time’s numbers when you train.
          </p>
          <button type="button" className="health-main" onClick={onPaste}>
            Paste your workouts
          </button>
        </section>
      )}

      {plan.workouts.length > 1 && (
        <section className="health-card !py-1.5" aria-label="Other workouts">
          {plan.workouts
            .filter((w) => w !== next)
            .map((w) => (
              <button
                key={w.id}
                type="button"
                className="flex min-h-12 w-full items-center gap-2 border-t border-line text-left first:border-0"
                onClick={() => start(w)}
              >
                <b className="flex-1 font-semibold">{w.name}</b>
                <span className="text-[0.9375rem] text-muted">{about(w.id)}</span>
                <ChevronRight size={18} aria-hidden className="text-muted" />
              </button>
            ))}
        </section>
      )}
      <div className="train-actions">
        <button
          type="button"
          className="health-chip"
          onClick={() => start({ id: null, name: 'Workout', exercises: [] })}
        >
          <Plus size={18} aria-hidden />
          Empty workout
        </button>
        <button type="button" className="health-chip" onClick={() => go({ show: 'run' })}>
          <Footprints size={18} aria-hidden />
          Log a run
        </button>
        {plan.workouts.length > 0 && (
          <button type="button" className="health-chip" onClick={onPaste}>
            <ClipboardPaste size={18} aria-hidden />
            Paste a workout
          </button>
        )}
      </div>

      {workouts.length > 0 && <BodyMap log={log} today={today} />}

      {lately.length > 0 && (
        <section>
          <h2 className="mb-2">Lately</h2>
          {lately.map((done) =>
            done.kind === 'run' ? (
              <button
                key={done.run.id}
                type="button"
                className="train-choice"
                onClick={() => go({ show: 'run', id: done.run.id })}
              >
                <span>
                  Run <span className="text-muted">{done.run.km} km</span>
                </span>
                <span className="!flex-none text-muted">{whenText(done.at, today)}</span>
              </button>
            ) : (
              <button
                key={done.workout.id}
                type="button"
                className="train-choice"
                onClick={() => go({ show: 'workout', id: done.workout.id })}
              >
                <span>{done.workout.name}</span>
                <span className="!flex-none text-muted">{whenText(done.at, today)}</span>
              </button>
            ),
          )}
          <button type="button" className="train-choice" onClick={() => go({ show: 'workouts' })}>
            <span className="font-semibold">All workouts{log.runs.length > 0 && ' and runs'}</span>
            <ChevronRight size={18} aria-hidden className="text-muted" />
          </button>
        </section>
      )}

      <ul className="health-list" aria-label="More">
        <li>
          <button type="button" onClick={() => go({ show: 'exercises' })}>
            <span className="flex-1">Exercises</span>
            <ChevronRight size={18} aria-hidden className="text-muted" />
          </button>
        </li>
        {plan.workouts.length > 0 && (
          <li>
            <button type="button" onClick={() => go({ show: 'plan' })}>
              <span className="flex-1">Change the plan</span>
              <ChevronRight size={18} aria-hidden className="text-muted" />
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}
