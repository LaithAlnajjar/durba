'use client';

import type { HealthLog, HealthSettings } from '@lt/shared';
import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { dateOfDay, dayOfDate } from '@/shared/health/days';
import { heldByFasting, isFasting, mealsOn } from '@/shared/health/fasting-rules';
import { change, signUpFirst } from '@/shared/health/health';
import { dayText, fastingDays, heldSpans } from './goal-rules';
import { PrayerTimes } from './prayer-times';
import { saveSettings } from './settings';

type FastingValue = NonNullable<HealthSettings['fasting']>;
type WeighAt = FastingValue['weighAt'];

const WEIGH_AT: Record<WeighAt, string> = {
  'before-suhoor': 'Before suhoor',
  'after-suhoor': 'After suhoor',
  'before-iftar': 'Before iftar',
};

/** How many workouts a week to suggest for the month (R6). */
const FASTING_PER_WEEK = 3;

/** Fasting mode (R1–R6): a switch with dates, days off from the fast, and what changes meanwhile. */
export function Fasting({ log, today }: { log: HealthLog; today: string }) {
  const { fasting } = log.settings;
  const [editing, setEditing] = useState(false);

  if (editing || !fasting) {
    return (
      <section className="health-card flex flex-col gap-3">
        <h2>Fasting mode</h2>
        {editing ? (
          <FastingForm
            log={log}
            today={today}
            onDone={() => setEditing(false)}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <>
            <p>
              For Ramadan or any other fast. Meals become suhoor, iftar and evening, and the calorie
              target is held while the scale settles. The first day depends on the moon, so you turn
              it on.
            </p>
            <button
              type="button"
              className="health-plain"
              onClick={() => signUpFirst('turn on fasting') || setEditing(true)}
            >
              Turn on
            </button>
          </>
        )}
      </section>
    );
  }

  const { during, after } = heldSpans(fasting);
  return (
    <section className="health-card flex flex-col gap-3">
      <h2>Fasting mode</h2>
      <p className="health-note -mt-2">
        {dayText(fasting.start)} to {dayText(fasting.end)}. You weigh in{' '}
        {WEIGH_AT[fasting.weighAt].toLowerCase()}.
      </p>
      <p>
        {isFasting(log, today)
          ? `Today’s meals are ${mealsOn(log, today).join(', ')}.`
          : 'On fasting days, meals are suhoor, iftar and evening.'}{' '}
        Food after midnight counts towards the evening before, until you log suhoor.
      </p>
      <PrayerTimes log={log} today={today} />
      <p>
        {heldByFasting(log.settings, today) ? 'The calorie target is held now. ' : ''}
        It’s held from {dayText(during[0])} to {dayText(during[1])} and from {dayText(after[0])} to{' '}
        {dayText(after[1])}, because the body holds a different amount of water and the scale
        misleads.
      </p>
      {today >= fasting.start && today <= fasting.end && (
        <NotFasting log={log} date={today} label="Not fasting today" />
      )}
      <FewerWorkouts log={log} end={fasting.end} />
      <details>
        <summary className="health-text flex cursor-pointer items-center">Each day</summary>
        <ul className="mt-1">
          {fastingDays(fasting).map((date) => (
            <li key={date} className="border-t border-line">
              <NotFasting log={log} date={date} label={dayText(date)} />
            </li>
          ))}
        </ul>
      </details>
      <div className="flex flex-wrap gap-x-4">
        <button
          type="button"
          className="health-text"
          onClick={() => signUpFirst('turn on fasting') || setEditing(true)}
        >
          Change
        </button>
        <button
          type="button"
          className="health-text text-muted"
          onClick={() => saveSettings(log, { fasting: null })}
        >
          Turn off
        </button>
      </div>
    </section>
  );
}

/** The dates, and the moment you weigh in, asked when the mode starts (R4). */
function FastingForm({
  log,
  today,
  onDone,
  onCancel,
}: {
  log: HealthLog;
  today: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const now = log.settings.fasting;
  const [start, setStart] = useState(now?.start ?? today);
  const [end, setEnd] = useState(now?.end ?? dateOfDay(dayOfDate(today) + 29));
  const [weighAt, setWeighAt] = useState<WeighAt | undefined>(now?.weighAt);
  const ready = weighAt !== undefined && start !== '' && end !== '' && start <= end;

  function save(event: FormEvent) {
    event.preventDefault();
    if (!weighAt || !ready) return;
    saveSettings(log, { fasting: { start, end, weighAt } });
    onDone();
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="health-label">First day</span>
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label>
          <span className="health-label">Last day</span>
          <input type="date" value={end} min={start} onChange={(e) => setEnd(e.target.value)} />
        </label>
      </div>
      <fieldset>
        <legend className="health-label">When will you weigh in each day?</legend>
        <p className="health-note mb-1">The same moment every day, so the days compare.</p>
        {(Object.keys(WEIGH_AT) as WeighAt[]).map((at) => (
          <label key={at} className="flex min-h-11 items-center gap-3">
            <input
              type="radio"
              name="weigh-at"
              className="!min-h-0 !w-auto !p-0 size-5 accent-[var(--ink)]"
              checked={weighAt === at}
              onChange={() => setWeighAt(at)}
            />
            {WEIGH_AT[at]}
          </label>
        ))}
      </fieldset>
      <div className="flex gap-3">
        <button type="submit" className="health-plain flex-1" disabled={!ready}>
          {now ? 'Save' : 'Turn on'}
        </button>
        <button type="button" className="health-plain !w-auto" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** A day of the fast that can be marked as not fasted (R1). It keeps how the day was closed. */
function NotFasting({ log, date, label }: { log: HealthLog; date: string; label: string }) {
  const day = log.days.find((d) => d.date === date);
  const notFasting = day?.notFasting ?? false;
  return (
    <label className="flex min-h-11 items-center justify-between gap-3">
      {label}
      <input
        type="checkbox"
        className="size-5 accent-[var(--ink)]"
        checked={notFasting}
        onChange={() =>
          change({
            kind: 'day',
            date,
            value: { closed: day?.closed ?? null, notFasting: !notFasting },
          })
        }
      />
    </label>
  );
}

/** Workouts aren't moved for you, but the plan can ask for fewer this month (R6). */
function FewerWorkouts({ log, end }: { log: HealthLog; end: string }) {
  const { plan } = log;
  const perWeek = plan.perWeek ?? plan.workouts.length;
  const [before, setBefore] = useState<number>();
  if (plan.workouts.length === 0) return null;

  if (before !== undefined) {
    return (
      <p>
        Your plan asks for {FASTING_PER_WEEK} a week now. Set it back to {before} in{' '}
        <Link href="/health/train" className="font-semibold underline">
          your plan
        </Link>{' '}
        after {dayText(end)}.
      </p>
    );
  }
  if (perWeek <= FASTING_PER_WEEK) {
    return (
      <p className="health-note">
        Your plan asks for {perWeek} workouts a week. Workouts aren’t moved for you.
      </p>
    );
  }
  return (
    <div>
      <p>
        Workouts aren’t moved for you. Your plan asks for {perWeek} a week; fewer may suit the
        month.
      </p>
      <button
        type="button"
        className="health-text"
        onClick={() => {
          setBefore(perWeek);
          change({ kind: 'plan', value: { ...plan, perWeek: FASTING_PER_WEEK } });
        }}
      >
        Lower to {FASTING_PER_WEEK} a week
      </button>
    </div>
  );
}
