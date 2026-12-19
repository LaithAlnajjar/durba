'use client';

import { type HealthLog, meals, type Plan } from '@lt/shared';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { BarArt, PlateArt } from '@/shared/health/art';
import { checkInDue } from '@/shared/health/check-in-rules';
import { Empty } from '@/shared/health/empty';
import { heldByFasting, isFasting, localDate, whenEaten } from '@/shared/health/fasting-rules';
import { dayTotal } from '@/shared/health/food-rules';
import { change, signUpFirst, useHealth } from '@/shared/health/health';
import { nextWorkout } from '@/shared/health/plan-rules';
import { timesDone } from '@/shared/health/progression-rules';
import { repsText, weightText } from '@/shared/health/text';
import { type TrendPoint, weightTrend } from '@/shared/health/weight-rules';
import { type Day, dayOf } from '@/shared/progress/schedule';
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

/** Health's home: what today holds for training, food and weight. */
export function Today() {
  const { state, log, session } = useHealth();
  const now = new Date();
  const today = dayOf(now);
  const date = localDate(now);
  // A visitor sees a sample week in the same places.
  const shown = state === 'ready' || state === 'visitor';
  const fasting = shown && isFasting(log, date);
  const add = addFood(log, now);

  return (
    <main
      id="main"
      className="today"
      aria-busy={state === 'loading'}
      data-ready={shown || undefined}
    >
      <header className="health-top">
        <h1 suppressHydrationWarning>{WEEKDAY.format(now)}</h1>
        <span className="text-muted" suppressHydrationWarning>
          {fasting ? `Fasting, day ${fastDay(log, date)}` : DATE.format(now)}
        </span>
      </header>
      {state === 'offline' && (
        <p className="health-note">
          Your log can’t be loaded. Connect once, and from then on it works offline.
        </p>
      )}
      {shown && (
        <>
          <div className="health-col today-lanes">
            <Track log={log} date={whenEaten(log, now).date} />
          </div>
          <div className="health-col today-rest">
            {session ? (
              <section className="health-card">
                <h2>{session.name}</h2>
                <p className="health-note mb-3">In progress</p>
                <Link href="/health/train" className="health-main">
                  Back to it
                </Link>
              </section>
            ) : (
              <Training log={log} today={today} fasting={fasting} />
            )}
            <Weight log={log} today={today} />
            {checkInDue(log, date) && (
              <Link href="/health/check-in" className="today-row">
                <b className="flex-1">Weekly check-in</b>
                <ChevronRight size={18} aria-hidden className="text-muted" />
              </Link>
            )}
            {fasting && <NotFasting log={log} date={date} />}
          </div>
          <div className="today-actions">
            <Link
              href={add.href}
              className="today-add"
              onClick={(e) => signUpFirst('log what you eat', e)}
            >
              {add.label}
            </Link>
            <Link
              href="/health/trend?weigh=1"
              className="health-plain"
              onClick={(e) => signUpFirst('keep track of your weight', e)}
            >
              Weigh in
            </Link>
          </div>
          <DayLog log={log} date={whenEaten(log, now).date} today={today} />
        </>
      )}
    </main>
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
        <Link href="/health/goal" className="today-goal">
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
        <div className="today-first">
          <div>
            <h2>Your first workout</h2>
            <p className="my-2">
              Start an empty one and add exercises as you go. Once you have a plan, the next workout
              shows here.
            </p>
          </div>
          <BarArt />
        </div>
        <Link
          href="/health/train?start=empty"
          className="health-main"
          onClick={(e) => signUpFirst('log your workouts', e)}
        >
          Start a workout
        </Link>
      </section>
    );
  }
  const { done, planned } = day;
  const upcoming = day.kind === 'next' ? day.workout : nextWorkout(log.plan, log.workouts);
  let name = 'Rest day';
  let note = `All ${planned} workouts done this week`;
  let action = (
    <Link href="/health/train" className="today-action">
      Train anyway
    </Link>
  );
  if (day.kind === 'rest' && day.why === 'trained') {
    name = `${day.name} done`;
    note = `${done} of ${planned} this week`;
    action = (
      <Link href="/health/train" className="today-action">
        See it
      </Link>
    );
  } else if (day.kind === 'next') {
    name = day.workout.name;
    note = `${fasting ? 'After iftar' : 'Next workout'}, ${done} of ${planned} done`;
    action = (
      <Link
        href={`/health/train?${new URLSearchParams({ start: day.workout.id })}`}
        className="today-action"
        data-start={!fasting || undefined}
        onClick={(e) => signUpFirst('log your workouts', e)}
      >
        Start
      </Link>
    );
  }
  return (
    <>
      <section className="health-card today-next">
        <div>
          <h2>{name}</h2>
          <p className="health-note">{note}</p>
          <Marks done={done} planned={planned} />
        </div>
        {action}
      </section>
      <NextExercises log={log} workout={upcoming} next={day.kind !== 'next'} />
    </>
  );
}

/** On wider screens: what the next workout holds, and what you did last time. */
function NextExercises({
  log,
  workout,
  next,
}: {
  log: HealthLog;
  workout: Plan['workouts'][number] | undefined;
  /** Whether it's for another day: said above the list. */
  next: boolean;
}) {
  if (!workout) return null;
  const rows = workout.exercises.flatMap(({ exerciseId }) => {
    const exercise = log.exercises.find((e) => e.id === exerciseId);
    if (!exercise) return [];
    const [last] = timesDone(exerciseId, log.workouts);
    const weight = last?.sets.findLast((s) => s.weight !== null)?.weight ?? null;
    return [{ exercise, last, weight }];
  });
  if (rows.length === 0) return null;
  return (
    <section
      className="health-card today-wide today-exercises"
      aria-label={`${workout.name}, last time`}
    >
      {next && <h2 className="today-heads-title">Next time: {workout.name}</h2>}
      <p className="today-heads">
        <span>Exercise</span>
        <span>Last time</span>
      </p>
      <ul>
        {rows.map(({ exercise, last, weight }) => (
          <li key={exercise.id}>
            <span>
              <b>{exercise.name}</b> {last && <small>{weightText(weight, last.unit)}</small>}
            </span>
            <span className="text-muted tabular-nums">{last ? repsText(last.sets) : 'New'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** On wider screens, beside the lanes: everything logged today, as it was logged. */
function DayLog({ log, date, today }: { log: HealthLog; date: string; today: Day }) {
  const entries = log.foodEntries.filter((e) => e.date === date);
  const trained = log.workouts.filter((w) => dayOf(w.startedAt) === today);
  const weighIn = log.weighIns.find((w) => w.date === localDate(new Date()));
  if (entries.length === 0 && trained.length === 0 && !weighIn) {
    return (
      <Empty art={<PlateArt />} title="Nothing logged yet today" className="today-log">
        What you eat, lift and weigh today shows here as you log it. Add food is beside the track.
      </Empty>
    );
  }
  const shown = meals.filter((m) => entries.some((e) => e.meal === m));
  return (
    <section className="health-card today-log" aria-labelledby="day-log">
      <h2 id="day-log">So far today</h2>
      {weighIn && (
        <Link href="/health/trend" className="today-log-row">
          <span>Weighed in</span>
          <b className="tabular-nums">{weighIn.kg} kg</b>
        </Link>
      )}
      {trained.map((w) => (
        <Link key={w.id} href="/health/train" className="today-log-row" data-train>
          <span>{w.name}</span>
          <span className="text-muted">
            {w.exercises.length === 1 ? '1 exercise' : `${w.exercises.length} exercises`}
          </span>
        </Link>
      ))}
      {shown.map((meal) => {
        const eaten = entries.filter((e) => e.meal === meal);
        return (
          <Link key={meal} href="/health/food" className="today-log-meal">
            <span className="today-log-row">
              <b>{meal.charAt(0).toUpperCase() + meal.slice(1)}</b>
              <span className="text-[var(--kcal-text)] tabular-nums">
                {n(eaten.reduce((sum, e) => sum + e.nutrients.kcal, 0))} kcal
              </span>
            </span>
            <span className="health-note">{eaten.map((e) => e.name).join(', ')}</span>
          </Link>
        );
      })}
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
      <Link href="/health/trend?weigh=1" className="today-row">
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
    <Link href="/health/trend" className="today-row">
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
