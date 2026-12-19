'use client';

import { type Criterion, type DesignKind, rubric } from '@lt/content/design-interview';
import type { DesignAttempt, NewDesignAttempt } from '@lt/shared';
import { X } from 'lucide-react';
import { useState } from 'react';
import { shortDate } from '@/shared/dates';
import { CANT_LOAD, CANT_SAVE } from '@/shared/progress/messages';
import { addDesignAttempt, removeDesignAttempt, useProgress } from '@/shared/progress/progress';
import { SignUpTo } from '@/shared/sign-in-link';
import { type Clock, elapsed } from './clock-rules';

export function Scores({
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
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const criteria = rubric[kind];
  const mine = designs.filter((d) => d.slug === slug);
  const given = criteria.filter((c) => scores[c.id] !== undefined).length;

  if (state === 'offline') {
    return <p className="text-muted">{CANT_LOAD}</p>;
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
      setError(undefined);
      onSaved();
    } catch {
      setError(CANT_SAVE);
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
        <SignUpTo>save this try and compare it with your next one</SignUpTo>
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
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      {mine.length > 0 && (
        <ul className="design-tries">
          {mine.map((attempt) => (
            <Try
              key={attempt.id}
              attempt={attempt}
              criteria={criteria}
              onRemove={() => void removeDesignAttempt(attempt.id).catch(() => setError(CANT_SAVE))}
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
