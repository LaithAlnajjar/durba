'use client';

import { type Phase, phaseAt, totalMinutes } from '@lt/content/design-interview';
import { type CSSProperties, useEffect, useState } from 'react';
import { isVisitor } from '@/shared/visitor';
import { type Clock, clockText, elapsed, parseClock, pause, resume } from './clock-rules';
import { ClockTower } from './clock-tower';

/** Kept in the browser until the try is saved. A visitor's clock ends with the page. */
export function useClock(slug: string) {
  const key = `lt:design-clock:${slug}`;
  const [clock, setClock] = useState<Clock>();
  useEffect(() => setClock(parseClock(localStorage.getItem(key))), [key]);
  const change = (next: Clock | undefined) => {
    setClock(next);
    if (next && !isVisitor()) localStorage.setItem(key, JSON.stringify(next));
    else localStorage.removeItem(key);
  };
  return [clock, change] as const;
}

function useNow(running: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return now;
}

export function ClockPanel({
  plan,
  clock,
  onChange,
}: {
  plan: Phase[];
  clock: Clock | undefined;
  onChange: (clock: Clock | undefined) => void;
}) {
  const running = clock?.since !== undefined;
  const now = useNow(running);
  if (!clock) {
    return (
      <div className="design-clock">
        <ClockTower plan={plan} minutes={0} />
        <p>
          {totalMinutes(plan)} minutes, with paper or an empty page. Talk out loud, as you would in
          the interview.
        </p>
        <Phases plan={plan} />
        <button
          type="button"
          className="main-button"
          onClick={() => onChange(resume({ before: 0 }, Date.now()))}
        >
          Start the clock
        </button>
      </div>
    );
  }
  const time = elapsed(clock, now);
  const at = phaseAt(plan, time / 60_000);
  const phase = at === 'over' ? undefined : plan[at];
  return (
    <div className="design-clock" data-running={running || undefined}>
      <ClockTower plan={plan} minutes={time / 60_000} />
      <div className="flex items-baseline gap-4">
        <span className="design-time" role="timer">
          {clockText(time)}
        </span>
        <span className="text-muted">of {totalMinutes(plan)}:00</span>
      </div>
      <p aria-live="polite">
        <strong>{phase ? phase.title : 'Time is up.'}</strong>
        {phase ? `. ${phase.goal}` : ' Finish your sentence, then compare.'}
      </p>
      <Phases plan={plan} at={at} minutes={time / 60_000} />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="quiet-button"
          onClick={() => onChange((running ? pause : resume)(clock, Date.now()))}
        >
          {running ? 'Pause' : 'Carry on'}
        </button>
        {!running && (
          <button type="button" className="quiet-button" onClick={() => onChange(undefined)}>
            Back to zero
          </button>
        )}
      </div>
    </div>
  );
}

/** The plan as a row of stretches, as wide as they are long. */
function Phases({
  plan,
  at,
  minutes = 0,
}: {
  plan: Phase[];
  at?: number | 'over';
  minutes?: number;
}) {
  let start = 0;
  return (
    <ol className="design-phases">
      {plan.map((phase, i) => {
        const share = Math.min(1, Math.max(0, (minutes - start) / phase.minutes));
        start += phase.minutes;
        return (
          <li
            key={phase.title}
            aria-current={at === i ? 'step' : undefined}
            style={{ '--minutes': phase.minutes, '--done': share } as CSSProperties}
          >
            <span>{phase.title}</span> <span className="text-muted">{phase.minutes} min</span>
          </li>
        );
      })}
    </ol>
  );
}
