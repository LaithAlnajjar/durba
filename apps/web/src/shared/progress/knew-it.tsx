'use client';

import { useState } from 'react';
import { inDays } from '../dates';
import { CANT_SAVE } from './messages';
import { addAnswer, useProgress } from './progress';
import { dayOf, questionDue } from './schedule';

/** Asks whether you knew the answer, and says when the question comes back. */
export function KnewIt({ question, onSaved }: { question: string; onSaved?: () => void }) {
  const { state, questions } = useProgress();
  const [status, setStatus] = useState<'open' | 'saving' | 'saved' | 'failed'>('open');
  if (state !== 'ready') return null;

  async function answer(knew: boolean) {
    setStatus('saving');
    try {
      await addAnswer({ question, knew });
      setStatus('saved');
      onSaved?.();
    } catch {
      setStatus('failed');
    }
  }

  if (status === 'saved') {
    const due = questionDue(questions.get(question)?.answers ?? []);
    const days = due === undefined ? 0 : due - dayOf(new Date());
    return (
      <p className="knew-it" role="status">
        Saved. Review asks it again {inDays(days)}.
      </p>
    );
  }
  return (
    <div className="knew-it">
      <button
        type="button"
        className="quiet-button"
        disabled={status === 'saving'}
        onClick={() => answer(true)}
      >
        I knew it
      </button>
      <button
        type="button"
        className="quiet-button"
        disabled={status === 'saving'}
        onClick={() => answer(false)}
      >
        Not yet
      </button>
      {status === 'failed' && (
        <p role="alert" className="text-danger">
          {CANT_SAVE}
        </p>
      )}
    </div>
  );
}
