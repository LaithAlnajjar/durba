'use client';

import type { HealthLog } from '@lt/shared';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useAccount, uses } from '@/shared/account';
import { checkInDue } from '@/shared/health/check-in-rules';
import { heldByFasting, isFasting, localDate, whenEaten } from '@/shared/health/fasting-rules';
import { dayTotal } from '@/shared/health/food-rules';
import { change, useHealth } from '@/shared/health/health';
import { type TrendPoint, weightTrend } from '@/shared/health/weight-rules';
import type { WrittenChapter } from '@/shared/progress/chapters';
import { dueProblems, dueQuestions, dueText, type QuestionRef } from '@/shared/progress/due';
import { useProgress } from '@/shared/progress/progress';
import { type Day, dayOf } from '@/shared/progress/schedule';
import { SignInTo } from '@/shared/sign-in-link';
import {
  addFood,
  fastDay,
  type Lane,
  type Lanes,
  type LanesState,
  lanes,
  mealKcal,
  overBy,
  weekAverage,
} from './lanes-rules';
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
  const { me } = useAccount();
  const health = uses(me?.setup, 'health');
  const now = new Date();
  const today = dayOf(now);
  const date = localDate(now);
  const fasting = state === 'ready' && isFasting(log, date);
  const add = addFood(log, now);

  return (
    <main id="main" className="today" aria-busy={state === 'loading'}>
      <header className="health-top">
        <h1 suppressHydrationWarning>{WEEKDAY.format(now)}</h1>
        <span className="text-muted" suppressHydrationWarning>
          {fasting ? `Fasting, day ${fastDay(log, date)}` : DATE.format(now)}
        </span>
      </header>
      {state === 'visitor' && <SignInTo>see your day</SignInTo>}
      {state === 'offline' && (
        <p className="health-note">
          Your log can’t be loaded. Connect once, and from then on it works offline.
        </p>
      )}
      {me && !me.setup.done && <FinishSetup health={me.setup.modules.includes('health')} />}
      {state === 'ready' && health && (
        <>
          <Track log={log} date={whenEaten(log, now).date} />
          {session ? (
            <section className="health-card">
              <h2>{session.name}</h2>
              <p className="health-note mb-3">In progress</p>
              <Link href="/train" className="health-main">
                Back to it
              </Link>
            </section>
          ) : (
            <Training log={log} today={today} fasting={fasting} />
          )}
          <Weight log={log} today={today} />
          {checkInDue(log, date) && (
            <Link href="/check-in" className="today-row">
              <b className="flex-1">Weekly check-in</b>
              <ChevronRight size={18} aria-hidden className="text-muted" />
            </Link>
          )}
        </>
      )}
      {uses(me?.setup, 'prep') && <Prep chapters={chapters} questions={questions} today={today} />}
      {fasting && health && <NotFasting log={log} date={date} />}
      {state === 'ready' && health && (
        <div className="today-actions">
          <Link href={add.href} className="today-add">
            {add.label}
          </Link>
          <Link href="/trend?weigh=1" className="health-plain">
            Weigh in
          </Link>
        </div>
      )}
    </main>
  );
}

/** Until setting up is done or dismissed: where it stopped. */
function FinishSetup({ health }: { health: boolean }) {
  return (
    <Link href={health ? '/start/health' : '/start'} className="today-row today-setup">
      <span className="flex-1">
        <b className="block">Finish setting up</b>
        <span className="health-note">
          {health
            ? 'Your goal, body and weight give your first targets.'
            : 'Pick what Durba is for.'}
        </span>
      </span>
      <ChevronRight size={18} aria-hidden className="text-muted" />
    </Link>
  );
}

const NUMBER = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
const n = (value: number) => NUMBER.format(value);

/** Two lanes of equal length, calories outside and protein inside. The bright part is what's left. */
function Track({ log, date }: { log: HealthLog; date: string }) {
  const { state, kcal, protein, kcalFrom } = lanes(log, date);
  const eaten = dayTotal(log.foodEntries, date);
  const average = state === 'over' ? weekAverage(log, date) : null;
  const percent = (f: number) => `${Math.round(f * 100)}%`;
  return (
    <>
      <section className="health-card">
        <div className="today-track">
          <svg
            viewBox="0 0 326 206"
            role="img"
            aria-label={`Track with two lanes. The bright part is what is left: ${percent(kcal.fraction)} of calories, ${percent(protein.fraction)} of protein`}
          >
            <path d={loop(OUTER)} className="today-lane" strokeDasharray={dash(OUTER, 1)} />
            <path
              d={loop(OUTER)}
              className="today-lane"
              data-kcal
              strokeDasharray={dash(OUTER, kcal.fraction)}
            />
            <path d={loop(INNER)} className="today-lane" strokeDasharray={dash(INNER, 1)} />
            <path
              d={loop(INNER)}
              className="today-lane"
              data-protein
              strokeDasharray={dash(INNER, protein.fraction)}
            />
            <path d="M163 204V152" className="today-finish" />
          </svg>
          <div className="today-left">
            <Middle state={state} kcal={kcal} protein={protein} />
          </div>
        </div>
        <p className="today-under">
          <Under log={log} date={date} state={state} kcal={kcal} kcalFrom={kcalFrom} />
          {state !== 'fasting' && state !== 'first' && eaten.kcal > 0 && (
            <span>
              Carbs {n(eaten.carbs)} g, fat {n(eaten.fat)} g
            </span>
          )}
        </p>
      </section>
      {state === 'over' && (
        <p className="today-aside">
          One day changes very little.
          {average && average.days > 1 && kcal.target !== null && (
            <>
              {' '}
              You’re averaging {n(average.kcal)} a day this week
              {average.kcal <= kcal.target ? ', so you’re still on target.' : '.'}
            </>
          )}
        </p>
      )}
    </>
  );
}

/** The numbers in the middle of the track. */
function Middle({ state, kcal, protein }: { state: LanesState; kcal: Lane; protein: Lane }) {
  let proteinText = 'Protein after your first weigh-in';
  if (protein.target !== null && protein.left !== null) {
    if (state === 'first') proteinText = `${n(protein.target)} g protein`;
    else if (protein.left > 0) proteinText = `${n(protein.left)} g protein to go`;
    else proteinText = 'Protein reached';
  }
  const proteinLine = <p className="today-protein">{proteinText}</p>;
  if (state === 'no-target' || kcal.target === null || kcal.left === null) {
    return (
      <>
        <Link href="/goal" className="today-goal">
          Set your goal
        </Link>
        <p>to get a calorie target</p>
        {protein.target !== null && proteinLine}
      </>
    );
  }
  const [number, words] = {
    first: [n(kcal.target), 'kcal for today'],
    over: [`${n(overBy(kcal))} over`, 'kcal today'],
    fasting: [n(kcal.left), 'kcal for tonight'],
    normal: [n(kcal.left), 'kcal left'],
  }[state];
  return (
    <>
      <span className="today-kcal" data-over={state === 'over' || undefined}>
        {number}
      </span>
      <p>{words}</p>
      {proteinLine}
    </>
  );
}

/** The line under the track. */
function Under({
  log,
  date,
  state,
  kcal,
  kcalFrom,
}: {
  log: HealthLog;
  date: string;
  state: LanesState;
  kcal: Lane;
  kcalFrom: Lanes['kcalFrom'];
}) {
  if (state === 'first' && kcalFrom === 'formula') {
    return <span>A starting guess from your height, weight and goal</span>;
  }
  if (state === 'fasting') {
    return (
      <>
        <span>Suhoor {n(mealKcal(log, date, 'suhoor'))} kcal</span>
        {heldByFasting(log.settings, date) && <span>Target held until day 10</span>}
      </>
    );
  }
  if (kcal.target === null) return kcal.eaten > 0 ? <span>Eaten {n(kcal.eaten)}</span> : null;
  return (
    <span>
      Eaten {n(kcal.eaten)} of {n(kcal.target)}
    </span>
  );
}

// The track: a loop around two half circles, starting and ending at the finish line.
const OUTER = 90;
const INNER = 62;
const STRAIGHT = 120;
const length = (r: number) => 2 * STRAIGHT + 2 * Math.PI * r;
/** Both lanes are as long as the inside loop, so the outside lane starts further round. */
const LANE = length(INNER);
const loop = (r: number) =>
  `M163 ${103 + r}H223a${r} ${r} 0 0 0 0 ${-2 * r}H103a${r} ${r} 0 0 0 0 ${2 * r}H163`;
/** The last `fraction` of the lane, up to the finish line. */
const dash = (r: number, fraction: number) => {
  const total = length(r);
  return `0 ${total - LANE * fraction} ${LANE * fraction} ${total}`;
};

/** Marks the day as not fasted (R1). */
function NotFasting({ log, date }: { log: HealthLog; date: string }) {
  const day = log.days.find((d) => d.date === date);
  return (
    <button
      type="button"
      className="health-text self-center underline"
      onClick={() =>
        change({ kind: 'day', date, value: { closed: day?.closed ?? null, notFasting: true } })
      }
    >
      I’m not fasting today
    </button>
  );
}

function Training({ log, today, fasting }: { log: HealthLog; today: Day; fasting: boolean }) {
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
  const { done, planned } = day;
  let name = 'Rest day';
  let note = `All ${planned} workouts done this week`;
  let action = (
    <Link href="/train" className="today-action">
      Train anyway
    </Link>
  );
  if (day.kind === 'rest' && day.why === 'trained') {
    name = `${day.name} done`;
    note = `${done} of ${planned} this week`;
    action = (
      <Link href="/train" className="today-action">
        See it
      </Link>
    );
  } else if (day.kind === 'next') {
    name = day.workout.name;
    note = `${fasting ? 'After iftar' : 'Next workout'}, ${done} of ${planned} done`;
    action = (
      <Link
        href={`/train?${new URLSearchParams({ start: day.workout.id })}`}
        className="today-action"
        data-start={!fasting || undefined}
      >
        Start
      </Link>
    );
  }
  return (
    <section className="health-card today-next">
      <div>
        <h2>{name}</h2>
        <p className="health-note">{note}</p>
        <Marks done={done} planned={planned} />
      </div>
      {action}
    </section>
  );
}

/** One mark for each planned workout of the week, filled once done. */
function Marks({ done, planned }: { done: number; planned: number }) {
  return (
    <span className="today-marks" aria-hidden>
      {Array.from({ length: Math.max(done, planned) }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the marks are only counted
        <i key={i} data-done={i < done || undefined} />
      ))}
    </span>
  );
}

function Weight({ log, today }: { log: HealthLog; today: Day }) {
  const points = weightTrend(log.weighIns);
  const last = points.at(-1);
  if (!last) {
    return (
      <Link href="/trend?weigh=1" className="today-row">
        <span className="flex-1">
          <b>Weight</b>
          <span className="health-note block">No weigh-ins yet. Mornings are best.</span>
        </span>
        <ChevronRight size={18} aria-hidden className="text-muted" />
      </Link>
    );
  }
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
  const due = toAnswer + toSolve > 0;
  return (
    <Link href={due ? '/review' : '/prep'} className="today-row">
      <span className="flex-1">
        <b>Prep</b>
        <span className="health-note block">
          {due
            ? `${dueText(toAnswer, toSolve)} to review`
            : 'Nothing to review today. Keep reading.'}
        </span>
      </span>
      <ChevronRight size={18} aria-hidden className="text-muted" />
    </Link>
  );
}
