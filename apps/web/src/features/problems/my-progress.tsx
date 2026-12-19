'use client';

import type { Attempt, AttemptResult, NewAttempt } from '@lt/shared';
import { Star, X } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { inDays, shortDate } from '@/shared/dates';
import { resultNames } from '@/shared/problems/results';
import { CANT_LOAD, CANT_SAVE } from '@/shared/progress/messages';
import { addAttempt, removeAttempt, saveNotes, useProgress } from '@/shared/progress/progress';
import { dayOf, problemDue } from '@/shared/progress/schedule';
import { SignUpTo } from '@/shared/sign-in-link';

const CONFIDENCE = ['Lost', 'Shaky', 'Okay', 'Good', 'Could teach it'];

export function StarButton({ slug }: { slug: string }) {
  const { state, problems } = useProgress();
  if (state === 'visitor') return null;
  const starred = problems.get(slug)?.starred ?? false;
  return (
    <button
      type="button"
      className="icon-button"
      disabled={state !== 'ready'}
      aria-pressed={starred}
      aria-label="Star this problem"
      title={starred ? 'Remove the star' : 'Star this problem'}
      onClick={() => saveNotes(slug, { starred: !starred }).catch(() => undefined)}
    >
      <Star size={22} aria-hidden fill={starred ? 'var(--read)' : 'none'} />
    </button>
  );
}

/** Where you record how a try went, above the ones before it. */
export function MyTries({ slug }: { slug: string }) {
  const { state, problems } = useProgress();
  const [error, setError] = useState<string>();
  if (state === 'visitor') return <VisitorTries />;
  if (state === 'offline') {
    return <p className="text-muted">{CANT_LOAD}</p>;
  }
  const attempts = problems.get(slug)?.attempts ?? [];

  async function save(action: Promise<void>) {
    try {
      await action;
      setError(undefined);
      return true;
    } catch {
      setError(CANT_SAVE);
      return false;
    }
  }

  return (
    <div className="grid gap-6" aria-busy={state === 'loading'}>
      <AttemptForm onSave={(attempt) => save(addAttempt(slug, attempt))} />
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      {attempts.length > 0 && (
        <ul className="attempts">
          {attempts.map((a) => (
            <AttemptRow
              key={a.id}
              attempt={a}
              onRemove={() => void save(removeAttempt(slug, a.id))}
            />
          ))}
        </ul>
      )}
      <NextReview attempts={attempts} />
    </div>
  );
}

/** The same form, so a visitor can try it. Saving asks them to make an account instead. */
function VisitorTries() {
  const [asked, setAsked] = useState(false);
  return (
    <div className="grid gap-6">
      <AttemptForm
        onSave={async () => {
          setAsked(true);
          return false;
        }}
      />
      {asked && (
        <SignUpTo focus>
          save your tries. Durba then brings the problem back when it’s time to solve it again
        </SignUpTo>
      )}
    </div>
  );
}

function AttemptForm({ onSave }: { onSave: (attempt: NewAttempt) => Promise<boolean> }) {
  const [result, setResult] = useState<AttemptResult>();
  const [confidence, setConfidence] = useState<number>();
  const [minutes, setMinutes] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!result || saving) return;
    setSaving(true);
    const saved = await onSave({
      result,
      confidence,
      minutes: minutes ? Number(minutes) : undefined,
    });
    setSaving(false);
    if (!saved) return;
    setResult(undefined);
    setConfidence(undefined);
    setMinutes('');
  }

  return (
    <form onSubmit={submit}>
      <fieldset className="result-choice">
        <legend>How did it go?</legend>
        {(['solved', 'helped', 'attempted'] as const).map((r) => (
          <button
            key={r}
            type="button"
            className="quiet-button"
            aria-pressed={result === r}
            onClick={() => setResult(result === r ? undefined : r)}
          >
            {resultNames[r]}
          </button>
        ))}
      </fieldset>
      {result && (
        <div className="result-details">
          <fieldset className="confidence">
            <legend>How sure would you be next time?</legend>
            {CONFIDENCE.map((name, i) => (
              <label key={name} title={name} data-lit={i < (confidence ?? 0) || undefined}>
                <input
                  type="radio"
                  name="confidence"
                  className="sr-only"
                  checked={confidence === i + 1}
                  onChange={() => setConfidence(i + 1)}
                />
                <span className="sr-only">{name}</span>
              </label>
            ))}
            <span className="text-muted">{confidence ? CONFIDENCE[confidence - 1] : ''}</span>
          </fieldset>
          <label className="minutes">
            Minutes, if you timed it
            <input
              type="number"
              min={1}
              max={600}
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
            />
          </label>
          <button type="submit" className="main-button" disabled={saving}>
            Save
          </button>
        </div>
      )}
    </form>
  );
}

function AttemptRow({ attempt, onRemove }: { attempt: Attempt; onRemove: () => void }) {
  const date = shortDate(attempt.at);
  return (
    <li>
      <span>{date}</span>
      <span className="text-heading">{resultNames[attempt.result]}</span>
      <span className="text-muted">
        {[
          attempt.confidence && CONFIDENCE[attempt.confidence - 1],
          attempt.minutes && `${attempt.minutes} min`,
        ]
          .filter(Boolean)
          .join(', ')}
      </span>
      <button
        type="button"
        className="icon-button ml-auto"
        onClick={onRemove}
        aria-label={`Remove the attempt from ${date}`}
        title="Remove this attempt"
      >
        <X size={16} aria-hidden />
      </button>
    </li>
  );
}

function NextReview({ attempts }: { attempts: Attempt[] }) {
  const due = problemDue(attempts);
  if (due === undefined) return null;
  const days = due - dayOf(new Date());
  return (
    <p className="text-muted">
      {days <= 0 ? 'Time to solve it again.' : `Comes back in your review ${inDays(days)}.`}
    </p>
  );
}

export function MyNotes({ slug }: { slug: string }) {
  const { state, problems } = useProgress();
  return state === 'ready' && <Notes slug={slug} start={problems.get(slug)?.notes ?? ''} />;
}

/** Saves a moment after you stop typing, and when you leave the box. */
function Notes({ slug, start }: { slug: string; start: string }) {
  const [text, setText] = useState(start);
  const [saved, setSaved] = useState(true);
  const [failed, setFailed] = useState(false);
  const latest = useRef({ text, saved });
  latest.current = { text, saved };

  function save() {
    const sent = latest.current.text;
    if (latest.current.saved) return;
    saveNotes(slug, { notes: sent }).then(
      () => {
        setFailed(false);
        if (latest.current.text === sent) setSaved(true);
      },
      () => setFailed(true),
    );
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: each keystroke restarts the wait
  useEffect(() => {
    const timer = setTimeout(save, 1000);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <label className="notes">
      <span className="flex justify-between">
        My notes <span className="text-muted">{saved ? '' : 'Saving…'}</span>
      </span>
      <textarea
        value={text}
        rows={Math.max(3, text.split('\n').length)}
        maxLength={20_000}
        placeholder="What tripped you up? What will you look for next time?"
        onChange={(event) => {
          setText(event.target.value);
          setSaved(false);
        }}
        onBlur={save}
      />
      {failed && (
        <span role="alert" className="text-danger">
          {CANT_SAVE}
        </span>
      )}
    </label>
  );
}
