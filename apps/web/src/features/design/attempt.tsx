'use client';

import {
  type Criterion,
  type DesignKind,
  type Phase,
  phaseAt,
  phases,
  rubric,
  totalMinutes,
} from '@lt/content/design-interview';
import type { DesignAttempt, NewDesignAttempt } from '@lt/shared';
import { X } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { shortDate } from '@/shared/dates';
import { CANT_SAVE } from '@/shared/progress/messages';
import { addDesignAttempt, removeDesignAttempt, useProgress } from '@/shared/progress/progress';
import { SignInTo } from '@/shared/sign-in-link';
import { isVisitor } from '@/shared/visitor';
import { type Clock, clockText, elapsed, parseClock, pause, resume } from './clock-rules';
import { ClockTower } from './clock-tower';

/** The clock, then the worked design, then your own scores for the same try. */
export function Attempt({
  slug,
  kind,
  children,
}: {
  slug: string;
  kind: DesignKind;
  /** The worked design. */
  children: ReactNode;
}) {
  const [clock, setClock] = useClock(slug);
  return (
    <>
      <section className="mt-14">
        <h2 className="mb-4 text-3xl">Your turn</h2>
        <ClockPanel plan={phases[kind]} clock={clock} onChange={setClock} />
      </section>
      {children}
      <section className="mt-14">
        <h2 className="mb-4 text-3xl">How did it go?</h2>
        <Scores slug={slug} kind={kind} clock={clock} onSaved={() => setClock(undefined)} />
      </section>
    </>
  );
}

/** Kept in the browser until the try is saved. A visitor's clock ends with the page. */
function useClock(slug: string) {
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

function ClockPanel({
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
            style={{ '--minutes': phase.minutes, '--done': share } as React.CSSProperties}
          >
            <span>{phase.title}</span> <span className="text-muted">{phase.minutes} min</span>
          </li>
        );
      })}
    </ol>
  );
}

function Scores({
  slug,
  kind,
  clock,
  onSaved,
}: {
  slug: string;
  kind: DesignKind;
  clock: Clock | undefined;
  onSaved: () => void;
}) {
  const { state, designs } = useProgress();
  const [scores, setScores] = useState<NewDesignAttempt['scores']>({});
  const [notes, setNotes] = useState('');
  const [problem, setProblem] = useState<string>();
  const [saving, setSaving] = useState(false);
  const criteria = rubric[kind];
  const mine = designs.filter((d) => d.slug === slug);
  const given = criteria.filter((c) => scores[c.id] !== undefined).length;

  if (state === 'offline') {
    return <p className="text-muted">Your tries can’t be loaded right now.</p>;
  }

  async function save() {
    if (saving) return;
    setSaving(true);
    const minutes = clock && Math.round(elapsed(clock, Date.now()) / 60_000);
    try {
      await addDesignAttempt(slug, {
        scores,
        notes: notes.trim(),
        minutes: minutes ? Math.min(600, minutes) : undefined,
      });
      setScores({});
      setNotes('');
      setProblem(undefined);
      onSaved();
    } catch {
      setProblem(CANT_SAVE);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="my-progress" aria-busy={state === 'loading'}>
      <p className="text-muted">
        Compare with the worked design first. Yours may differ and still be good: judge your
        reasons, not how much looks the same.
      </p>
      {criteria.map((c) => (
        <Choice
          key={c.id}
          criterion={c}
          value={scores[c.id]}
          onChange={(value) => setScores({ ...scores, [c.id]: value })}
        />
      ))}
      {state === 'visitor' ? (
        <SignInTo>save this try</SignInTo>
      ) : (
        <>
          <label className="notes">
            Next time
            <textarea
              value={notes}
              rows={3}
              maxLength={20_000}
              placeholder="The one thing you would do differently."
              onChange={(event) => setNotes(event.target.value)}
            />
          </label>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              className="main-button"
              disabled={saving || state !== 'ready' || given < criteria.length}
              onClick={() => void save()}
            >
              Save this try
            </button>
            <span className="text-muted">
              {given < criteria.length
                ? `${given} of ${criteria.length} judged`
                : `${totalOf(scores)} of ${criteria.length * 2} points`}
            </span>
          </div>
        </>
      )}
      {problem && (
        <p role="alert" className="text-danger">
          {problem}
        </p>
      )}
      {mine.length > 0 && (
        <ul className="design-tries">
          {mine.map((attempt) => (
            <Try
              key={attempt.id}
              attempt={attempt}
              criteria={criteria}
              onRemove={() =>
                void removeDesignAttempt(attempt.id).catch(() => setProblem(CANT_SAVE))
              }
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function Choice({
  criterion: { id, title, levels },
  value,
  onChange,
}: {
  criterion: Criterion;
  value: 0 | 1 | 2 | undefined;
  onChange: (value: 0 | 1 | 2) => void;
}) {
  return (
    <fieldset className="design-choice">
      <legend>{title}</legend>
      {([0, 1, 2] as const).map((points) => (
        <label key={points}>
          <input
            type="radio"
            name={`score-${id}`}
            checked={value === points}
            onChange={() => onChange(points)}
          />
          <span className="design-points">{points}</span>
          <span>{levels[points]}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Try({
  attempt: { at, minutes, scores, notes },
  criteria,
  onRemove,
}: {
  attempt: DesignAttempt;
  criteria: Criterion[];
  onRemove: () => void;
}) {
  const date = shortDate(at);
  const weak = criteria.filter((c) => scores[c.id] === 0).map((c) => c.title.toLowerCase());
  return (
    <li>
      <p className="flex items-center gap-4">
        <span>{date}</span>
        <span className="text-heading">
          {totalOf(scores)} of {criteria.length * 2}
        </span>
        {minutes && <span className="text-muted">{minutes} min</span>}
        <button
          type="button"
          className="icon-button ml-auto"
          onClick={onRemove}
          aria-label={`Remove the try from ${date}`}
          title="Remove this try"
        >
          <X size={16} aria-hidden />
        </button>
      </p>
      {weak.length > 0 && <p className="text-muted">No points for {weak.join(', ')}.</p>}
      {notes && <p>{notes}</p>}
    </li>
  );
}

const totalOf = (scores: DesignAttempt['scores']): number =>
  Object.values(scores).reduce<number>((sum, points) => sum + points, 0);
