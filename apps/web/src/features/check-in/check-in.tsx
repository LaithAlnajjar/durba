'use client';

import type { CheckInInput, CheckIn as Done, HealthLog } from '@lt/shared';
import { type FormEvent, useState } from 'react';
import { WeekArt } from '@/shared/health/art';
import { checkInDate, suggestion, weekOf } from '@/shared/health/check-in-rules';
import { dateOfDay, dayOfDate } from '@/shared/health/days';
import { Empty } from '@/shared/health/empty';
import { localDate } from '@/shared/health/fasting-rules';
import { change, useHealth } from '@/shared/health/health';
import { SignInTo } from '@/shared/sign-in-link';

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const dayText = (date: string) => DAY.format(new Date(date));
/** `6 – 12 December`, or `29 Nov – 5 Dec` across two months. */
const weekText = (from: string, to: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: from.slice(5, 7) === to.slice(5, 7) ? 'long' : 'short',
    timeZone: 'UTC',
  }).formatRange(new Date(from), new Date(to));
const NUMBER = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
const n = (value: number) => NUMBER.format(value);
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** The weekly check-in (C1): how the week went, and the calorie target for the next one. */
export function CheckIn() {
  const { state, log } = useHealth();
  const today = localDate(new Date());
  const date = checkInDate(log, today);
  const day = dayOfDate(date);

  return (
    <main id="main" aria-busy={state === 'loading'} className="health-page health-grid">
      <header className="health-top !pb-0">
        <h1>Check-in</h1>
        {state === 'ready' && (
          <span className="text-muted">{weekText(dateOfDay(day - 7), dateOfDay(day - 1))}</span>
        )}
      </header>
      {state === 'visitor' && <SignInTo>check in on your week</SignInTo>}
      {state === 'offline' && (
        <p>Your check-in can’t be loaded. Connect once, and from then on this works offline.</p>
      )}
      {state === 'ready' && (
        <>
          <div className="health-col">
            <Week log={log} date={date} />
            <Suggest key={date} log={log} date={date} today={today} />
            <CheckInDay log={log} />
          </div>
          <div className="health-col">
            <History log={log} />
          </div>
        </>
      )}
    </main>
  );
}

/** The weight trend, the days logged and the training of the week before. */
function Week({ log, date }: { log: HealthLog; date: string }) {
  const week = weekOf(log, date);
  const days = (
    [
      [week.complete, 'complete'],
      [week.partial, 'partial'],
      [week.empty, 'empty'],
      [week.open, 'not closed'],
    ] as const
  )
    .filter(([count]) => count > 0)
    .map(([count, words]) => `${count} ${words}`)
    .join(', ');
  return (
    <section className="health-card">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="health-note">Weight</dt>
        <dd>{weightText(week.kg, week.kgBefore)}</dd>
        <dt className="health-note">Days</dt>
        <dd>{days}</dd>
        <dt className="health-note">Training</dt>
        <dd>
          {week.planned === 0
            ? `${week.done} workout${week.done === 1 ? '' : 's'}`
            : `${week.done} of ${week.planned} workouts`}
        </dd>
      </dl>
    </section>
  );
}

function weightText(kg: number | undefined, before: number | undefined) {
  if (kg === undefined) return 'No weigh-ins';
  if (before === undefined) return `${kg.toFixed(1)} kg`;
  const by = Math.abs(kg - before).toFixed(1);
  const moved = by === '0.0' ? 'the same as' : `${kg < before ? 'down' : 'up'} ${by} kg from`;
  return `${kg.toFixed(1)} kg, ${moved} a week ago`;
}

/** What the rules suggest, and accept, change or skip it (C1–C3). */
function Suggest({ log, date, today }: { log: HealthLog; date: string; today: string }) {
  const [unusual, setUnusual] = useState(false);
  const [note, setNote] = useState('');
  const [own, setOwn] = useState<string>();
  const weekBefore = dateOfDay(dayOfDate(date) - 7);
  const done = log.checkIns.findLast((c) => c.date > weekBefore && c.date <= today);
  if (done) {
    return (
      <section className="health-card">
        <h2>Done for this week</h2>
        <p className="mt-1">{decisionText(done)}</p>
      </section>
    );
  }

  const { current, suggested, maintenance, reason } = suggestion(log, date, unusual);
  const ownKcal = own === undefined ? null : Math.round(Number(own));
  const ownOk = ownKcal !== null && ownKcal >= 800 && ownKcal <= 8000;

  function save(decision: CheckInInput['decision'], kcal: number | null) {
    const value: CheckInInput = { suggested, reason, maintenance, decision, kcal, unusual, note };
    // The target changes only here or by your own hand (C3). Settings are saved whole.
    const target = decision === 'skipped' || kcal === current ? [] : [kcal];
    change(
      { kind: 'check-in', date, value },
      ...target.map((k) => ({ kind: 'settings' as const, value: { ...log.settings, kcal: k } })),
    );
  }
  function saveOwn(event: FormEvent) {
    event.preventDefault();
    if (ownOk) save('changed', ownKcal);
  }

  return (
    <section className="health-card flex flex-col gap-4">
      <div>
        <span className="health-note block">Next week</span>
        {suggested === null ? (
          <p className="text-2xl font-bold">
            {current === null ? 'No target yet' : `Held at ${n(current)}`}
          </p>
        ) : (
          <p>
            <span className="figure text-[2.5rem] text-[var(--kcal-text)]">{n(suggested)}</span>{' '}
            kcal a day
            {current !== null && current !== suggested && (
              <span className="health-note"> instead of {n(current)}</span>
            )}
          </p>
        )}
        <p className="mt-2">{reason}</p>
      </div>
      <label className="flex min-h-11 items-center justify-between gap-3">
        <span>
          This week was unusual
          <span className="health-note block">Ill, travelling, started creatine</span>
        </span>
        <input
          type="checkbox"
          className="size-5 accent-[var(--ink)]"
          checked={unusual}
          onChange={() => setUnusual(!unusual)}
        />
      </label>
      <label>
        <span className="health-label">Note</span>
        <textarea
          rows={2}
          maxLength={2000}
          value={note}
          placeholder="Anything worth remembering"
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      {own === undefined ? (
        <div className="flex flex-col gap-2">
          <div className="flex gap-3">
            <button
              type="button"
              className="health-main !bg-[var(--ink)] !text-[var(--page)]"
              onClick={() => save('accepted', suggested ?? current)}
            >
              {suggested === null ? 'Keep it' : 'Accept'}
            </button>
            <button
              type="button"
              className="health-plain !min-h-14 !w-auto"
              onClick={() => setOwn(String(suggested ?? current ?? ''))}
            >
              Change
            </button>
          </div>
          <button
            type="button"
            className="health-text self-start text-muted"
            onClick={() => save('skipped', current)}
          >
            Skip this week
          </button>
        </div>
      ) : (
        <form onSubmit={saveOwn} className="flex flex-col gap-3">
          <label>
            <span className="health-label">Your number, kcal a day</span>
            <input inputMode="numeric" value={own} onChange={(e) => setOwn(e.target.value)} />
          </label>
          {!ownOk && own.trim() !== '' && (
            <p role="alert" className="health-note">
              Between 800 and 8000.
            </p>
          )}
          <div className="flex gap-3">
            <button
              type="submit"
              className="health-main !bg-[var(--ink)] !text-[var(--page)]"
              disabled={!ownOk}
            >
              Save
            </button>
            <button
              type="button"
              className="health-plain !min-h-14 !w-auto"
              onClick={() => setOwn(undefined)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function decisionText({ decision, kcal, suggested }: Done) {
  if (decision === 'skipped') return 'Skipped.';
  if (kcal === null) return 'No target yet.';
  if (decision === 'changed') {
    return `Set to ${n(kcal)} kcal${suggested === null ? '' : `, against ${n(suggested)} suggested`}.`;
  }
  return suggested === null ? `Kept at ${n(kcal)} kcal.` : `${n(kcal)} kcal, as suggested.`;
}

/** The day of the week the check-in comes round. */
function CheckInDay({ log }: { log: HealthLog }) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span className="font-semibold">Check in on</span>
      <select
        className="!w-auto"
        value={log.settings.checkInDay}
        onChange={(e) =>
          change({
            kind: 'settings',
            value: { ...log.settings, checkInDay: Number(e.target.value) },
          })
        }
      >
        {WEEKDAYS.map((name, i) => (
          <option key={name} value={i}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Past check-ins, newest first. */
function History({ log }: { log: HealthLog }) {
  const past = log.checkIns.slice(-8).reverse();
  if (past.length === 0) {
    return (
      <Empty art={<WeekArt />} title="Your first check-in">
        Once a week, on your check-in day, the week’s weigh-ins are set against what you ate, and
        the calorie target moves a little if it should. Past weeks show here.
      </Empty>
    );
  }
  return (
    <section>
      <h2 className="mb-2">Past check-ins</h2>
      <ul className="flex flex-col gap-3">
        {past.map((c) => (
          <li key={c.date} className="health-card">
            <h3 className="font-semibold">
              {dayText(c.date)}
              {c.unusual && <span className="health-note font-normal">, unusual week</span>}
            </h3>
            <p>{decisionText(c)}</p>
            {c.reason && <p className="health-note mt-1">{c.reason}</p>}
            {c.note && <p className="mt-1">{c.note}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
