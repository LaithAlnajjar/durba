'use client';

import type { Attempt, AttemptResult, NewAttempt, ProblemProgress } from '@lt/shared';
import { Star, X } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { resultNames } from '@/shared/problems/results';
import { addAttempt, removeAttempt, saveNotes, useProgress } from '@/shared/progress/progress';
import { dayOf, problemDue } from '@/shared/progress/schedule';

const CONFIDENCE = ['Lost', 'Shaky', 'Okay', 'Good', 'Could teach it'];
const CANT_SAVE = 'That was not saved. Check that the API is running, then try again.';

export function StarButton({ slug }: { slug: string }) {
  const { state, problems } = useProgress();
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

/** Where you record how a try went. Everything here is saved to the account. */
export function MyProgress({ slug }: { slug: string }) {
  const { state, problems } = useProgress();
  const [problem, setProblem] = useState<string>();
  if (state === 'offline') {
    return <p className="text-muted">Your progress can’t be loaded right now.</p>;
  }
  const progress = problems.get(slug);

  async function save(action: Promise<void>) {
    try {
      await action;
      setProblem(undefined);
      return true;
    } catch {
      setProblem(CANT_SAVE);
      return false;
    }
  }

  return (
    <div className="my-progress" aria-busy={state === 'loading'}>
      <AttemptForm onSave={(attempt) => save(addAttempt(slug, attempt))} />
      {problem && (
        <p role="alert" className="text-danger">
          {problem}
        </p>
      )}
      {progress && progress.attempts.length > 0 && (
        <ul className="attempts">
          {progress.attempts.map((a) => (
            <AttemptRow
              key={a.id}
              attempt={a}
              onRemove={() => void save(removeAttempt(slug, a.id))}
            />
          ))}
        </ul>
      )}
      <NextReview attempts={progress?.attempts ?? []} />
      {state === 'ready' && (
        <Notes slug={slug} progress={progress} onError={() => setProblem(CANT_SAVE)} />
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
  const date = new Date(attempt.at).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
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
      {days <= 0
        ? 'Time to solve it again.'
        : `Comes back in your review ${days === 1 ? 'tomorrow' : `in ${days} days`}.`}
    </p>
  );
}

/** Saves a moment after you stop typing, and when you leave the box. */
function Notes({
  slug,
  progress,
  onError,
}: {
  slug: string;
  progress: ProblemProgress | undefined;
  onError: () => void;
}) {
  const [text, setText] = useState(progress?.notes ?? '');
  const [saved, setSaved] = useState(true);
  const latest = useRef({ text, saved });
  latest.current = { text, saved };

  function save() {
    const sent = latest.current.text;
    if (latest.current.saved) return;
    saveNotes(slug, { notes: sent }).then(
      () => latest.current.text === sent && setSaved(true),
      onError,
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
    </label>
  );
}
