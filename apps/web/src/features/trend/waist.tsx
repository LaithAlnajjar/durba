'use client';

import type { Waist as WaistValue } from '@lt/shared';
import { Ruler, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { change, signUpFirst } from '@/shared/health/health';
import { waistChange, waistDue } from './waist-rules';

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const dayText = (date: string) => DAY.format(new Date(date));

/** Your waist every two weeks or so (B4), below the weight and out of its way. */
export function Waist({ waists, today }: { waists: WaistValue[]; today: string }) {
  const [measuring, setMeasuring] = useState(false);
  const measure = () => signUpFirst('keep track of your waist') || setMeasuring(true);
  const last = waists.at(-1);
  const due = waistDue(waists, today);
  const moved = waistChange(waists);

  if (!last && !measuring) {
    return (
      <button type="button" className="health-chip self-start" onClick={measure}>
        <Ruler size={18} aria-hidden />
        Measure your waist too
      </button>
    );
  }
  return (
    <section>
      <h2 className="mb-1">Waist</h2>
      {last && (
        <p className="mb-2">
          <b className="tabular-nums">{last.cm} cm</b>
          <span className="text-muted">
            {' '}
            on {dayText(last.date)}
            {moved !== undefined &&
              `, ${moved === 0 ? 'the same as' : `${moved < 0 ? 'down' : 'up'} ${Math.abs(moved)} cm since`} ${dayText(waists[0]?.date ?? last.date)}`}
          </span>
        </p>
      )}
      {due !== undefined && !measuring && (
        <p className="health-note mb-2">
          {due < 21 ? 'Two weeks' : `${Math.floor(due / 7)} weeks`} since the last one. Measure
          again when it suits you.
        </p>
      )}
      {measuring ? (
        <WaistForm waists={waists} today={today} onDone={() => setMeasuring(false)} />
      ) : (
        <button type="button" className="health-chip self-start" onClick={measure}>
          <Ruler size={18} aria-hidden />
          Measure
        </button>
      )}
      {waists.length > 0 && (
        <ul className="mt-1">
          {waists
            .toReversed()
            .slice(0, 6)
            .map((w) => (
              <li
                key={w.date}
                className="flex min-h-11 items-center justify-between gap-3 border-t border-line px-1"
              >
                <span>{dayText(w.date)}</span>
                <span className="flex items-center gap-1">
                  <span className="font-semibold tabular-nums">{w.cm} cm</span>
                  <button
                    type="button"
                    aria-label={`Remove the waist on ${dayText(w.date)}`}
                    className="-mr-2 grid size-11 place-items-center text-muted"
                    onClick={() => change({ kind: 'waist', date: w.date, cm: null })}
                  >
                    <X size={16} aria-hidden />
                  </button>
                </span>
              </li>
            ))}
        </ul>
      )}
    </section>
  );
}

function WaistForm({
  waists,
  today,
  onDone,
}: {
  waists: WaistValue[];
  today: string;
  onDone: () => void;
}) {
  const [text, setText] = useState(String(waists.at(-1)?.cm ?? ''));
  const cm = Number(text.replace(',', '.'));
  const valid = text.trim() !== '' && cm >= 30 && cm <= 250;

  function save(event: FormEvent) {
    event.preventDefault();
    if (!valid) return;
    change({ kind: 'waist', date: today, cm: Math.round(cm * 10) / 10 });
    onDone();
  }

  return (
    <form onSubmit={save} className="health-card my-2 flex flex-col gap-3">
      <div className="flex items-end gap-3">
        <label className="flex-1">
          <span className="health-label">Today, cm</span>
          <input
            inputMode="decimal"
            className="tabular-nums"
            value={text}
            // biome-ignore lint/a11y/noAutofocus: it opens because you asked to measure
            autoFocus
            onFocus={(e) => e.target.select()}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <button type="submit" className="health-plain !w-auto" disabled={!valid}>
          Save
        </button>
        <button type="button" className="health-plain !w-auto" onClick={onDone}>
          Cancel
        </button>
      </div>
      <p className="health-note">
        Around the navel, standing, after breathing out. The same way each time.
      </p>
    </form>
  );
}
