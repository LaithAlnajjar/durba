'use client';

import type { HealthLog, HealthRun } from '@lt/shared';
import { type FormEvent, useState } from 'react';
import { shortDate } from '@/shared/dates';
import { TrackArt } from '@/shared/health/art';
import { localDate } from '@/shared/health/fasting-rules';
import { change } from '@/shared/health/health';
import { Top } from './exercises';
import { paceText, readTime, timeText } from './run-rules';
import { useTop } from './use-top';
import { back } from './use-view';

/** 1 was easy, 5 was all you had. */
const FEELS = ['Easy', 'Comfortable', 'Steady', 'Hard', 'All I had'];

/** A run as one line: "5.2 km in 28:40, 5:30 /km". */
export const runText = (run: HealthRun) =>
  `${run.km} km in ${timeText(run.seconds)}, ${paceText(run.km, run.seconds)}`;

/** Log a run (`/health/train?show=run`), or one run and the way to change or delete it (`&id=…`). */
export function Runs({ id, log }: { id?: string; log: HealthLog }) {
  useTop();
  const run = log.runs.find((r) => r.id === id);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!id || editing) {
    return (
      <main id="main" className="health-split">
        <div>
          <Top title={editing ? 'Change the run' : 'Log a run'} parent={{ show: 'workouts' }} />
          <RunForm
            run={run}
            onDone={() => (editing ? setEditing(false) : back({ show: 'workouts' }))}
          />
        </div>
        <aside className="health-aside">
          <TrackArt />
          <h2>Runs</h2>
          <p>
            Distance, time and how it felt, typed in. Runs sit in the same history as your workouts.
          </p>
        </aside>
      </main>
    );
  }
  if (!run) {
    return (
      <main id="main">
        <Top title="Run" parent={{ show: 'workouts' }} />
        <p>This run isn’t here. It may have been deleted.</p>
      </main>
    );
  }
  return (
    <main id="main" className="health-split">
      <div className="flex flex-col gap-4">
        <Top title="Run" parent={{ show: 'workouts' }} />
        <p className="health-note -mt-3">{shortDate(run.startedAt)}</p>
        <section className="health-card flex flex-col gap-1">
          <p className="text-[1.75rem] font-bold leading-tight tabular-nums">{run.km} km</p>
          <p className="tabular-nums">
            {timeText(run.seconds)}, {paceText(run.km, run.seconds)}
          </p>
          <p className="health-note">Felt: {FEELS[run.feel - 1]?.toLowerCase()}</p>
          {run.note && <p className="mt-2 whitespace-pre-line">{run.note}</p>}
        </section>
        <button type="button" className="health-plain" onClick={() => setEditing(true)}>
          Change
        </button>
        {deleting ? (
          <section className="health-card" aria-live="polite">
            <p className="mb-3 font-semibold">Delete this run? It can’t be brought back.</p>
            <div className="flex gap-2">
              <button
                type="button"
                className="health-plain !text-danger"
                onClick={() => {
                  change({ kind: 'run', id: run.id, value: null });
                  back({ show: 'workouts' });
                }}
              >
                Delete
              </button>
              <button type="button" className="health-plain" onClick={() => setDeleting(false)}>
                Keep it
              </button>
            </div>
          </section>
        ) : (
          <button
            type="button"
            className="health-text self-start text-muted"
            onClick={() => setDeleting(true)}
          >
            Delete this run
          </button>
        )}
      </div>
      <aside className="health-aside">
        <TrackArt />
        <h2>Runs</h2>
        <p>
          Distance, time and how it felt, typed in. Runs sit in the same history as your workouts.
        </p>
      </aside>
    </main>
  );
}

/** Distance, time and how it felt, typed in (W13). */
function RunForm({ run, onDone }: { run?: HealthRun; onDone: () => void }) {
  const today = localDate(new Date());
  const [date, setDate] = useState(run ? localDate(new Date(run.startedAt)) : today);
  const [km, setKm] = useState(run ? String(run.km) : '');
  const [time, setTime] = useState(run ? timeText(run.seconds) : '');
  const [feel, setFeel] = useState(run?.feel ?? 3);
  const [note, setNote] = useState(run?.note ?? '');

  const distance = Number(km.replace(',', '.'));
  const goodKm = km.trim() !== '' && distance > 0 && distance <= 500;
  const seconds = readTime(time);
  const ready = goodKm && seconds !== null && date !== '' && date <= today;

  function save(event: FormEvent) {
    event.preventDefault();
    if (!ready || seconds === null) return;
    // A run keeps its time of day. A new one today is now; on another day, midday.
    const startedAt =
      run && localDate(new Date(run.startedAt)) === date
        ? run.startedAt
        : date === today
          ? new Date().toISOString()
          : new Date(`${date}T12:00`).toISOString();
    change({
      kind: 'run',
      id: run?.id ?? crypto.randomUUID(),
      value: { startedAt, km: Math.round(distance * 100) / 100, seconds, feel, note: note.trim() },
    });
    onDone();
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="health-label">Distance, km</span>
          <input
            inputMode="decimal"
            className="tabular-nums"
            value={km}
            placeholder="5"
            onChange={(e) => setKm(e.target.value)}
          />
        </label>
        <label>
          <span className="health-label">Time</span>
          <input
            inputMode="numeric"
            className="tabular-nums"
            value={time}
            placeholder="28:40"
            onChange={(e) => setTime(e.target.value)}
          />
        </label>
      </div>
      <p className="health-note -mt-2 empty:hidden">
        {time.trim() !== '' && seconds === null
          ? 'Minutes and seconds, like 28:40, or 1:02:03 past an hour.'
          : goodKm && seconds !== null
            ? paceText(distance, seconds)
            : ''}
      </p>
      <fieldset>
        <legend className="health-label">How it felt</legend>
        <div className="train-chips">
          {FEELS.map((name, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={feel === i + 1}
              onClick={() => setFeel(i + 1)}
            >
              {name}
            </button>
          ))}
        </div>
      </fieldset>
      <label>
        <span className="health-label">Day</span>
        <input type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label>
        <span className="health-label">Note</span>
        <textarea
          rows={2}
          maxLength={1000}
          value={note}
          placeholder="Optional"
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <button type="submit" className="health-main" disabled={!ready}>
        {run ? 'Save' : 'Save the run'}
      </button>
    </form>
  );
}
