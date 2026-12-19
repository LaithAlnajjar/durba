'use client';

import type { DayState, FoodDay, HealthLog } from '@lt/shared';
import { ChevronLeft, ChevronRight, Copy } from 'lucide-react';
import Link from 'next/link';
import { PlateArt } from '@/shared/health/art';
import { Empty } from '@/shared/health/empty';
import { targets } from '@/shared/health/energy-rules';
import { localDate } from '@/shared/health/fasting-rules';
import { dayTotal } from '@/shared/health/food-rules';
import { change, signUpFirst, useHealth } from '@/shared/health/health';
import { AddFood } from './add-food';
import { CopyFood } from './copy-food';
import { dayAfter, dayToAsk } from './day-rules';
import { Meals } from './meals';
import { dayText, gramsText, macrosText } from './text';
import { go, replace, useAddress } from './use-address';

/**
 * The food log: one day's meals and how they add up against the targets. Add food and copying open
 * in place, so they work offline, and only change the address.
 */
export function Food() {
  const { state, log } = useHealth();
  const address = useAddress();
  const today = localDate(new Date());
  const date = address.date ?? today;
  // A visitor sees a sample week in the same places.
  const shown = state === 'ready' || state === 'visitor';

  if (state === 'ready' && address.add) {
    return <AddFood log={log} address={address} />;
  }
  if (state === 'ready' && address.step === 'copy') {
    return <CopyFood log={log} date={date} meal={address.meal} />;
  }
  const eaten = log.foodEntries.some((e) => e.date === date);
  const add = () => signUpFirst('log what you eat') || go({ add: true, date: address.date });
  return (
    <main
      id="main"
      className="health-page food-page"
      aria-busy={state === 'loading'}
      data-ready={shown || undefined}
    >
      <header className="health-top">
        <h1>Food</h1>
        {shown && <DayPicker date={date} today={today} />}
      </header>
      {state === 'offline' && (
        <p>Your food can’t be loaded. Connect once, and from then on this works offline.</p>
      )}
      {shown && (
        <>
          <div className="health-col food-sum">
            {date === today && <AskAboutYesterday log={log} />}
            <Totals log={log} date={date} />
          </div>
          <div className="health-col food-day">
            {eaten ? (
              <Meals log={log} date={date} />
            ) : (
              <Empty
                art={<PlateArt />}
                title={date === today ? 'Nothing logged today' : 'Nothing logged this day'}
                action={
                  <button type="button" className="health-main food-add" onClick={add}>
                    Add food
                  </button>
                }
              >
                Search, scan a barcode or estimate a meal. The foods you use most come first next
                time, so the same breakfast is quicker the second time.
              </Empty>
            )}
          </div>
          <div className="health-col food-do">
            <div className="flex flex-col gap-2">
              {eaten && (
                <button type="button" className="health-main food-add" onClick={add}>
                  Add food
                </button>
              )}
              <button
                type="button"
                className="health-chip self-center"
                onClick={() =>
                  signUpFirst('log what you eat') || go({ step: 'copy', date: address.date })
                }
              >
                <Copy size={18} aria-hidden />
                Copy from another day
              </button>
            </div>
            <CloseDay date={date} day={log.days.find((d) => d.date === date)} />
          </div>
        </>
      )}
    </main>
  );
}

function DayPicker({ date, today }: { date: string; today: string }) {
  const show = (day: string) => replace({ date: day === today ? null : day });
  return (
    <div className="flex items-center">
      <button
        type="button"
        aria-label="The day before"
        className="grid size-11 place-items-center text-muted"
        onClick={() => show(dayAfter(date, -1))}
      >
        <ChevronLeft size={20} aria-hidden />
      </button>
      <label className="relative font-semibold" suppressHydrationWarning>
        {dayText(date, today)}
        <input
          type="date"
          aria-label="Pick a day"
          className="food-date"
          value={date}
          max={today}
          onChange={(e) => e.target.value && show(e.target.value)}
        />
      </label>
      <button
        type="button"
        aria-label="The day after"
        className="grid size-11 place-items-center text-muted disabled:opacity-30"
        disabled={date >= today}
        onClick={() => show(dayAfter(date, 1))}
      >
        <ChevronRight size={20} aria-hidden />
      </button>
    </div>
  );
}

/** What was eaten against the targets (F1). Carbs, fat and fibre are shown but aren't targets. */
function Totals({ log, date }: { log: HealthLog; date: string }) {
  const total = dayTotal(log.foodEntries, date);
  const target = targets(log, date);
  return (
    <section className="health-card flex flex-col gap-3" aria-label="The day’s total">
      <Lane
        of="kcal"
        eaten={total.kcal}
        target={target.kcal}
        unit="kcal"
        missing="Set a goal to get a calorie target."
      />
      <Lane
        of="protein"
        eaten={total.protein}
        target={target.protein}
        unit="g protein"
        missing="Weigh in to get a protein target."
      />
      <p className="health-note">{macrosText(total)}</p>
    </section>
  );
}

function Lane({
  of,
  eaten,
  target,
  unit,
  missing,
}: {
  of: 'kcal' | 'protein';
  eaten: number;
  target: number | null;
  unit: string;
  missing: string;
}) {
  return (
    <div className="food-lane" data-of={of}>
      <p>
        <b>{gramsText(eaten)}</b>
        {target === null ? ` ${unit}` : ` of ${target} ${unit}`}
      </p>
      {target === null ? (
        <p className="health-note">
          {missing}{' '}
          <Link href="/health/goal" className="underline">
            Goal
          </Link>
        </p>
      ) : (
        <div className="food-bar" aria-hidden>
          <span style={{ width: `${Math.min(100, (eaten / target) * 100)}%` }} />
        </div>
      )}
    </div>
  );
}

const STATES: { state: DayState; name: string }[] = [
  { state: 'complete', name: 'Complete' },
  { state: 'partial', name: 'Partial' },
  { state: 'empty', name: 'Empty' },
];

/** One tap says how the day went (F8). Only complete days count towards the target. */
function CloseDay({ date, day }: { date: string; day: FoodDay | undefined }) {
  const close = (closed: DayState | null) =>
    change({ kind: 'day', date, value: { closed, notFasting: day?.notFasting ?? false } });
  return (
    <section aria-labelledby="close-day">
      <h2 id="close-day" className="mb-1 text-base">
        {day?.closed ? 'The day is closed' : 'Close the day'}
      </h2>
      <p className="health-note mb-2">
        Complete if everything is logged, partial if some is missing, empty if nothing is.
      </p>
      <div className="food-states">
        {STATES.map(({ state, name }) => (
          <button
            key={state}
            type="button"
            aria-pressed={day?.closed === state}
            onClick={() => close(day?.closed === state ? null : state)}
          >
            {name}
          </button>
        ))}
      </div>
    </section>
  );
}

/** Yesterday was left open with food in it, so the next morning asks about it (F8). */
function AskAboutYesterday({ log }: { log: HealthLog }) {
  const yesterday = dayToAsk(log, new Date());
  if (!yesterday) return null;
  const day = log.days.find((d) => d.date === yesterday);
  const close = (closed: DayState) =>
    change({
      kind: 'day',
      date: yesterday,
      value: { closed, notFasting: day?.notFasting ?? false },
    });
  const kcal = dayTotal(log.foodEntries, yesterday).kcal;
  return (
    <section className="health-card">
      <h2 className="text-lg">Was yesterday all logged?</h2>
      <p className="health-note mb-3">
        {kcal} kcal so far.{' '}
        <button type="button" className="underline" onClick={() => go({ date: yesterday })}>
          Look at it
        </button>
      </p>
      <div className="food-states">
        <button type="button" onClick={() => close('complete')}>
          Yes, complete
        </button>
        <button type="button" onClick={() => close('partial')}>
          Some is missing
        </button>
      </div>
    </section>
  );
}
