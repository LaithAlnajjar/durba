'use client';

import { Check, Minus, Plus } from 'lucide-react';
import { useState } from 'react';

/** Last time's reps, already filled in, as Health does. */
const LAST = [8, 8, 7];
const STEP = 2.5;

/** Logging a set, as it works in Health, but nothing leaves the page. */
export function TryASet() {
  const [weight, setWeight] = useState(80);
  const [done, setDone] = useState<number[]>([]);
  const [reps, setReps] = useState(LAST[0] ?? 8);
  const current = done.length;
  const finished = current === LAST.length;

  function log() {
    const next = [...done, reps];
    setDone(next);
    setReps(LAST[next.length] ?? reps);
  }

  function again() {
    setDone([]);
    setReps(LAST[0] ?? 8);
  }

  return (
    <section className="hp-set" aria-label="Squat, a sample exercise">
      <div className="hp-set-top">
        <div>
          <h3>Squat</h3>
          <p>Quads, glutes</p>
        </div>
        <span className="hp-set-sample">Sample, not saved</span>
      </div>

      <div className="hp-set-weight">
        <span>Weight, kg</span>
        <Stepper
          label="Weight in kg"
          value={weight}
          onChange={(value) => setWeight(Math.min(300, Math.max(0, value)))}
          step={STEP}
          big
        />
      </div>

      <ol>
        {LAST.map((last, i) => {
          const state = i < current ? 'done' : i === current ? 'now' : 'waiting';
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: a set is nothing more than its place
            <li key={i} data-state={state}>
              <span className="hp-set-name">Set {i + 1}</span>
              {state === 'done' ? (
                <>
                  <Check size={18} aria-hidden />
                  <b>{done[i]}</b>
                </>
              ) : (
                <>
                  <span className="hp-set-last">{last} last</span>
                  {state === 'now' && (
                    <Stepper
                      label={`Reps of set ${i + 1}`}
                      value={reps}
                      onChange={(value) => setReps(Math.min(50, Math.max(0, value)))}
                      step={1}
                    />
                  )}
                </>
              )}
            </li>
          );
        })}
      </ol>

      {finished ? (
        <>
          <p className="hp-set-done" aria-live="polite">
            Squat done: {done.join(', ')} at {weight} kg. In Health that’s saved, and next time it
            suggests what to lift.
          </p>
          <button type="button" className="hp-gym-button hp-gym-plain" onClick={again}>
            Start again
          </button>
        </>
      ) : (
        <button type="button" className="hp-gym-button" onClick={log}>
          Log set {current + 1}
        </button>
      )}
    </section>
  );
}

function Stepper({
  label,
  value,
  onChange,
  step,
  big = false,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step: number;
  big?: boolean;
}) {
  return (
    <span className="hp-stepper" data-big={big || undefined}>
      <button type="button" aria-label={`Less, ${label}`} onClick={() => onChange(value - step)}>
        <Minus size={22} aria-hidden />
      </button>
      <output aria-label={label} aria-live="polite">
        {value}
      </output>
      <button type="button" aria-label={`More, ${label}`} onClick={() => onChange(value + step)}>
        <Plus size={22} aria-hidden />
      </button>
    </span>
  );
}
