'use client';

import type { WeighIn } from '@lt/shared';
import { X } from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ScaleArt } from '@/shared/health/art';
import { dateOfDay, dayOfDate } from '@/shared/health/days';
import { Empty } from '@/shared/health/empty';
import { change, useHealth } from '@/shared/health/health';
import { weightTrend } from '@/shared/health/weight-rules';
import { dayOf } from '@/shared/progress/schedule';
import { SignInTo } from '@/shared/sign-in-link';
import { TrendChart } from './trend-chart';
import { Waist } from './waist';

const DAY = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
/** A date such as `2027-01-14` as "Thu 14 Jan". */
const dayText = (date: string) => DAY.format(new Date(date));

/** Your weight without the daily ups and downs, how fast it moves, and the weigh-ins behind it. */
export function Trend() {
  const { state, log } = useHealth();
  const today = dateOfDay(dayOf(new Date()));
  const points = weightTrend(log.weighIns);
  const now = points.at(-1);
  const thisWeek = log.weighIns.filter((w) => dayOfDate(w.date) > dayOfDate(today) - 7).length;

  return (
    <main
      id="main"
      aria-busy={state === 'loading'}
      className="health-page trend-page"
      data-ready={state === 'ready' || undefined}
    >
      <header className="health-top !pb-0">
        <h1>Trend</h1>
        {state === 'ready' && (
          <span className="text-muted">
            {thisWeek < 4 ? `${thisWeek} of 4 this week` : `${thisWeek} this week`} ·{' '}
            <Link href="/health/goal" className="font-semibold text-[var(--ink)]">
              Goal
            </Link>
          </span>
        )}
      </header>
      {state === 'visitor' && <SignInTo>keep track of your weight</SignInTo>}
      {state === 'offline' && (
        <p>Your weight can’t be loaded. Connect once, and from then on this works offline.</p>
      )}
      {state === 'ready' && (
        <>
          <div className="health-col trend-now">
            {now ? (
              <section>
                <p className="figure text-[3.25rem]">
                  {now.trend.toFixed(1)} <span className="text-2xl font-semibold">kg</span>
                </p>
                <p className="health-note mt-1">{speedText(now.kgPerWeek)}</p>
              </section>
            ) : (
              <p>
                Weigh yourself in the morning, after the toilet and before eating. The trend shows
                after the first one, and how fast it moves after a week.
              </p>
            )}
            <WeighInForm weighIns={log.weighIns} today={today} />
          </div>
          <div className="health-col trend-main">
            {points.length > 1 ? (
              <section className="health-card">
                <TrendChart points={points} />
              </section>
            ) : (
              <Empty
                art={<ScaleArt digits={now ? now.kg.toFixed(1) : '--.-'} />}
                title="Your trend line starts here"
              >
                It needs a second weigh-in to draw a line, and a week of them to say how fast your
                weight moves. Single days go up and down; the line is what counts.
              </Empty>
            )}
            <Waist waists={log.waists} today={today} />
          </div>
          <div className="health-col trend-side">
            <History weighIns={log.weighIns} />
          </div>
        </>
      )}
    </main>
  );
}

function speedText(kgPerWeek: number | undefined) {
  if (kgPerWeek === undefined) return 'How fast it moves shows after 3 weigh-ins over a week.';
  const by = Math.abs(kgPerWeek).toFixed(1);
  if (by === '0.0') return 'Steady';
  return `${kgPerWeek < 0 ? 'Down' : 'Up'} ${by} kg a week`;
}

/** One number, with the last weight filled in. Opens ready to type at `/health/trend?weigh`. */
function WeighInForm({ weighIns, today }: { weighIns: WeighIn[]; today: string }) {
  const last = weighIns.at(-1);
  const [date, setDate] = useState(today);
  const existing = weighIns.find((w) => w.date === date);
  const [text, setText] = useState(String(existing?.kg ?? last?.kg ?? ''));
  const [saved, setSaved] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const kg = Number(text.replace(',', '.'));
  const valid = text.trim() !== '' && kg >= 20 && kg <= 400;

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('weigh')) input.current?.focus();
  }, []);

  function save(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    change({ kind: 'weigh-in', date, kg: Math.round(kg * 100) / 100 });
    setSaved(date);
  }
  function pick(day: string) {
    setDate(day);
    setText(String(weighIns.find((w) => w.date === day)?.kg ?? last?.kg ?? ''));
    setSaved(undefined);
  }

  return (
    <form onSubmit={save} className="health-card flex flex-col gap-3">
      <div className="flex items-end gap-3">
        <label className="flex-1">
          <span className="health-label">{date === today ? 'Today' : dayText(date)}, kg</span>
          <input
            ref={input}
            inputMode="decimal"
            className="!text-2xl font-semibold tabular-nums"
            value={text}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              setText(e.target.value);
              setSaved(undefined);
            }}
          />
        </label>
        <button
          type="submit"
          className="health-main !w-auto !min-h-12 !bg-[var(--ink)] !text-[var(--page)]"
          disabled={!valid}
        >
          {existing ? 'Change' : 'Save'}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {date === today ? (
          <button
            type="button"
            className="health-chip"
            onClick={() => pick(dateOfDay(dayOfDate(today) - 1))}
          >
            It was yesterday
          </button>
        ) : (
          <button type="button" className="health-chip" onClick={() => pick(today)}>
            Back to today
          </button>
        )}
        {existing && (
          <button
            type="button"
            className="health-chip"
            onClick={() => {
              change({ kind: 'weigh-in', date, kg: null });
              pick(today);
            }}
          >
            Remove {date === today ? 'today’s' : 'this one'}
          </button>
        )}
      </div>
      <p role="status" className="health-note empty:hidden">
        {saved &&
          (saved === today
            ? 'Saved. Same time tomorrow, if you can.'
            : `Saved for ${dayText(saved)}.`)}
        {!valid && text.trim() !== '' && 'A weight in kilograms, between 20 and 400.'}
      </p>
    </form>
  );
}

/** The latest weigh-ins, each one tappable to change or remove. */
function History({ weighIns }: { weighIns: WeighIn[] }) {
  const [all, setAll] = useState(false);
  if (weighIns.length === 0) return null;
  const newest = weighIns.toReversed();
  const shown = all ? newest : newest.slice(0, 10);
  return (
    <section>
      <h2 className="mb-2">Weigh-ins</h2>
      <ul>
        {shown.map((w) => (
          <li
            key={w.date}
            className="flex min-h-11 items-center justify-between gap-3 border-t border-line px-1"
          >
            <span>{dayText(w.date)}</span>
            <span className="flex items-center gap-1">
              <span className="font-semibold tabular-nums">{w.kg} kg</span>
              <button
                type="button"
                aria-label={`Remove ${dayText(w.date)}`}
                className="-mr-2 grid size-11 place-items-center text-muted"
                onClick={() => change({ kind: 'weigh-in', date: w.date, kg: null })}
              >
                <X size={16} aria-hidden />
              </button>
            </span>
          </li>
        ))}
      </ul>
      {newest.length > shown.length && (
        <button type="button" className="health-chip mt-2" onClick={() => setAll(true)}>
          All {newest.length}
        </button>
      )}
    </section>
  );
}
