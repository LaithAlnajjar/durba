'use client';

import type { HealthLog, Workout } from '@lt/shared';
import Link from 'next/link';
import { useState } from 'react';
import { shortDate } from '@/shared/dates';
import { keepSession, useHealth } from '@/shared/health/health';
import { nextWorkout } from '@/shared/health/plan-rules';
import { type Session, startSession } from '@/shared/health/session-rules';
import { SignInTo } from '@/shared/sign-in-link';
import { Finished } from './finished';
import { Logging } from './logging';
import { Paste } from './paste';
import { Sending } from './sending';

/**
 * Everything about training on one page. A workout opens in place, so starting one never waits for a
 * page to load.
 */
export function Train() {
  const { state, log, session } = useHealth();
  const [finished, setFinished] = useState<{ workout: Workout; session: Session }>();
  const [pasting, setPasting] = useState(false);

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
  if (pasting) return <Paste log={log} onClose={() => setPasting(false)} />;

  return (
    <main id="main" aria-busy={state === 'loading'}>
      <header className="health-top">
        <h1>Train</h1>
        <Link href="/" className="health-text grid place-items-center text-muted">
          Durba
        </Link>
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
  const next = nextWorkout(plan, workouts);
  const start = (workout: Parameters<typeof startSession>[0]) =>
    keepSession(startSession(workout, log, crypto.randomUUID(), new Date()));
  const lastDone = (id: string) => workouts.find((w) => w.planWorkoutId === id);
  const about = (workout: typeof next) => {
    const last = workout && lastDone(workout.id);
    return last ? `Last done ${shortDate(last.finishedAt)}` : 'Not done yet';
  };

  return (
    <>
      {next ? (
        <button type="button" className="train-next" onClick={() => start(next)}>
          <span>
            <b>{next.name}</b>
            {about(next)}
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

      <section className="mt-5">
        <h2 className="mb-2">{next ? 'Or another one' : 'Or just start'}</h2>
        {plan.workouts
          .filter((w) => w !== next)
          .map((w) => (
            <button key={w.id} type="button" className="train-choice" onClick={() => start(w)}>
              <span>
                <b>{w.name}</b>
                <span className="health-note">{about(w)}</span>
              </span>
            </button>
          ))}
        <button
          type="button"
          className="train-choice"
          onClick={() => start({ id: null, name: 'Workout', exercises: [] })}
        >
          <span>
            <b>Empty workout</b>
            <span className="health-note">Add exercises as you go</span>
          </span>
        </button>
        {next && (
          <button type="button" className="train-choice" onClick={onPaste}>
            <span>
              <b>Paste a workout</b>
              <span className="health-note">From your notes</span>
            </span>
          </button>
        )}
      </section>

      {workouts.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-2">Lately</h2>
          <ul>
            {workouts.slice(0, 5).map((w) => (
              <li
                key={w.id}
                className="flex min-h-11 items-center justify-between border-t border-line px-1"
              >
                <span>{w.name}</span>
                <span className="text-muted">{shortDate(w.finishedAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
