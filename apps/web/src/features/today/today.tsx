'use client';

import type { HealthLog } from '@lt/shared';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useHealth } from '@/shared/health/health';
import { type TrendPoint, weightTrend } from '@/shared/health/weight-rules';
import type { WrittenChapter } from '@/shared/progress/chapters';
import { dueProblems, dueQuestions, dueText, type QuestionRef } from '@/shared/progress/due';
import { useProgress } from '@/shared/progress/progress';
import { type Day, dayOf } from '@/shared/progress/schedule';
import { SignInTo } from '@/shared/sign-in-link';
import { speedText, trainingDay } from './today-rules';

const WEEKDAY = new Intl.DateTimeFormat('en-GB', { weekday: 'long' });
const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' });

/** The signed-in home page: what today holds in every module. */
export function Today({
  chapters,
  questions,
}: {
  chapters: WrittenChapter[];
  questions: QuestionRef[];
}) {
  const { state, log, session } = useHealth();
  const now = new Date();
  const today = dayOf(now);

  return (
    <main id="main" className="today" aria-busy={state === 'loading'}>
      <header className="health-top">
        <h1 suppressHydrationWarning>{WEEKDAY.format(now)}</h1>
        <span className="text-muted" suppressHydrationWarning>
          {DATE.format(now)}
        </span>
      </header>
      {state === 'visitor' && <SignInTo>see your day</SignInTo>}
      {state === 'offline' && (
        <p className="health-note">
          Your log can’t be loaded. Connect once, and from then on it works offline.
        </p>
      )}
      {state === 'ready' && (
        <>
          {session ? (
            <section className="health-card">
              <h2>{session.name}</h2>
              <p className="health-note mb-3">In progress</p>
              <Link href="/train" className="health-main">
                Back to it
              </Link>
            </section>
          ) : (
            <Training log={log} today={today} />
          )}
          <Weight log={log} today={today} />
        </>
      )}
      <Prep chapters={chapters} questions={questions} today={today} />
      {state === 'ready' && (
        <Link href="/trend?weigh=1" className="health-plain mt-auto">
          Weigh in
        </Link>
      )}
    </main>
  );
}

function Training({ log, today }: { log: HealthLog; today: Day }) {
  const day = trainingDay(log, today);
  if (day.kind === 'setup') {
    return (
      <section className="health-card">
        <h2>Set up your training</h2>
        <p className="my-2">
          Paste a few workouts from your notes. The plan comes out of them, and the next workout
          shows here.
        </p>
        <Link href="/train" className="health-main">
          Go to Train
        </Link>
      </section>
    );
  }
  const marks = <Marks done={day.done} planned={day.planned} />;
  if (day.kind === 'rest') {
    return (
      <section className="health-card">
        <h2>{day.why === 'trained' ? 'Trained today' : 'Rest day'}</h2>
        <p className="health-note">
          {day.why === 'trained' ? 'Rest well.' : 'This week’s plan is done.'}
        </p>
        {marks}
        <Link href="/train" className="health-text mt-1 inline-flex items-center text-muted">
          Train anyway
        </Link>
      </section>
    );
  }
  return (
    <section className="today-next">
      <div>
        <h2>{day.workout.name}</h2>
        {marks}
      </div>
      <Link
        href={`/train?${new URLSearchParams({ start: day.workout.id })}`}
        className="today-start"
      >
        Start
      </Link>
    </section>
  );
}

/** One mark for each planned workout of the week, filled once done. */
function Marks({ done, planned }: { done: number; planned: number }) {
  return (
    <p className="today-marks">
      <span aria-hidden>
        {Array.from({ length: Math.max(done, planned) }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the marks are only counted
          <i key={i} data-done={i < done || undefined} />
        ))}
      </span>
      {done} of {planned} this week
    </p>
  );
}

function Weight({ log, today }: { log: HealthLog; today: Day }) {
  const points = weightTrend(log.weighIns);
  const last = points.at(-1);
  if (!last) return <p className="today-line">No weigh-ins yet.</p>;
  const speed =
    last.kgPerWeek === undefined ? 'Speed after a week of weigh-ins' : speedText(last.kgPerWeek);
  return (
    <Link href="/trend" className="today-row">
      <span className="flex-1">
        <b>{last.trend.toFixed(1)} kg</b>
        <span className="health-note block">{speed}</span>
      </span>
      <Line points={points.filter((p) => p.day > today - 30)} />
      <ChevronRight size={18} aria-hidden className="text-muted" />
    </Link>
  );
}

/** The trend over the last month. */
function Line({ points }: { points: TrendPoint[] }) {
  if (points.length < 2) return null;
  const first = points[0]?.day ?? 0;
  const days = (points.at(-1)?.day ?? first) - first || 1;
  const kgs = points.map((p) => p.trend);
  const low = Math.min(...kgs);
  const range = Math.max(...kgs) - low || 1;
  const path = points
    .map((p) => `${((p.day - first) / days) * 80},${22 - ((p.trend - low) / range) * 20}`)
    .join(' ');
  return (
    <svg viewBox="0 0 80 24" className="today-trend" aria-hidden="true">
      <polyline
        points={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Prep's reviews that are due, as one line. */
function Prep({
  chapters,
  questions,
  today,
}: {
  chapters: WrittenChapter[];
  questions: QuestionRef[];
  today: Day;
}) {
  const { state, chapters: read, problems: tried, questions: answers } = useProgress();
  if (state !== 'ready') return null;
  const toAnswer = dueQuestions(questions, answers, chapters, read, today).length;
  const toSolve = dueProblems([...tried.values()], tried, today).length;
  if (toAnswer + toSolve === 0) {
    return (
      <Link href="/prep" className="today-line">
        Prep: nothing due today
      </Link>
    );
  }
  return (
    <Link href="/review" className="today-row">
      <span className="flex-1">
        <b>Prep</b>
        <span className="health-note block">{dueText(toAnswer, toSolve)} to review</span>
      </span>
      <ChevronRight size={18} aria-hidden className="text-muted" />
    </Link>
  );
}
