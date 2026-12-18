'use client';

import type { HealthLog } from '@lt/shared';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { change } from '@/shared/health/health';
import { timeText } from './run-rules';

/**
 * The rest timer (W12). It keeps when the rest ends, not a running count, so closing the app and
 * opening it again mid-rest shows the right time.
 */
const KEY = 'lt:rest';
const LENGTHS = [60, 90, 120, 180, 240, 300];

interface Rest {
  session: string;
  ends: number;
}

const listeners = new Set<() => void>();
let kept: string | null | undefined;

function read(): string | null {
  if (kept === undefined) {
    try {
      kept = localStorage.getItem(KEY);
    } catch {
      kept = null;
    }
  }
  return kept;
}
function write(rest: Rest | null) {
  kept = rest && JSON.stringify(rest);
  try {
    if (kept) localStorage.setItem(KEY, kept);
    else localStorage.removeItem(KEY);
  } catch {
    // With no room on the phone, the count still runs until the app is closed.
  }
  for (const listener of listeners) listener();
}

/** Starts a rest after a set, when the timer is on. */
export function startRest(session: string, log: HealthLog) {
  const { restSeconds } = log.settings;
  if (restSeconds) write({ session, ends: Date.now() + restSeconds * 1000 });
}

/** The small count at the top of a workout, while you rest. It can be skipped. */
export function RestCount({ session }: { session: string }) {
  const text = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    read,
    () => null,
  );
  const rest: Rest | null = text ? JSON.parse(text) : null;
  const ends = rest?.session === session ? rest.ends : undefined;
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (ends === undefined) return;
    setNow(Date.now());
    const tick = setInterval(() => {
      const at = Date.now();
      setNow(at);
      if (at < ends) return;
      clearInterval(tick);
      // Only when you're looking: a rest that ended while the app was closed just goes.
      if (document.visibilityState === 'visible' && at - ends < 2000) navigator.vibrate?.(300);
      write(null);
    }, 250);
    return () => clearInterval(tick);
  }, [ends]);

  if (ends === undefined || now >= ends) return null;
  return (
    <p className="mt-1 flex items-center gap-3" role="timer" aria-label="Rest">
      <span className="health-note">Rest</span>
      <b className="text-[1.1875rem] tabular-nums">{timeText(Math.ceil((ends - now) / 1000))}</b>
      <button type="button" className="health-text !min-h-9 text-muted" onClick={() => write(null)}>
        Skip
      </button>
    </p>
  );
}

/** Turning the timer on or off, and how long a rest is. Off until you turn it on. */
export function RestSetting({ log }: { log: HealthLog }) {
  const [open, setOpen] = useState(false);
  const { restSeconds } = log.settings;
  const save = (seconds: number | null) =>
    change({ kind: 'settings', value: { ...log.settings, restSeconds: seconds } });

  if (!open) {
    return (
      <button type="button" className="health-text text-muted" onClick={() => setOpen(true)}>
        Rest timer: {restSeconds ? timeText(restSeconds) : 'off'}
      </button>
    );
  }
  return (
    <section className="health-card my-2 flex w-full flex-col gap-3" aria-label="Rest timer">
      <label className="flex min-h-11 items-center justify-between gap-3 font-semibold">
        Rest timer
        <input
          type="checkbox"
          className="size-5 accent-[var(--ink)]"
          checked={restSeconds !== null}
          onChange={() => save(restSeconds === null ? 120 : null)}
        />
      </label>
      {restSeconds !== null && (
        <>
          <div className="train-chips">
            {LENGTHS.map((seconds) => (
              <button
                key={seconds}
                type="button"
                aria-pressed={restSeconds === seconds}
                onClick={() => save(seconds)}
              >
                {timeText(seconds)}
              </button>
            ))}
          </div>
          <p className="health-note">
            Logging a set starts a count at the top. It won’t ring while the phone is locked, so
            glance at it; some phones buzz when it ends.
          </p>
        </>
      )}
      <button type="button" className="health-text self-start" onClick={() => setOpen(false)}>
        Done
      </button>
    </section>
  );
}
