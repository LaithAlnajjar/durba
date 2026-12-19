'use client';

import { useState } from 'react';
import { dayAndMonth } from '@/shared/dates';
import { isRead } from '@/shared/progress/chapters';
import { CANT_SAVE } from '@/shared/progress/messages';
import { completeChapter, useProgress } from '@/shared/progress/progress';
import { SignUpTo } from '@/shared/sign-in-link';

/** Marks a guide as completed, whatever parts of it were read. */
export function Completed({
  topic,
  chapter,
  sections,
}: {
  topic: string;
  chapter: string;
  sections: string[];
}) {
  const { state, chapters } = useProgress();
  const [failed, setFailed] = useState(false);
  const [asked, setAsked] = useState(false);
  if (state === 'loading' || state === 'offline') return null;
  if (state === 'visitor') {
    return (
      <section className="no-print mt-16" aria-label="Completed">
        {asked ? (
          <SignUpTo focus>mark guides as completed and keep your place in every one</SignUpTo>
        ) : (
          <button type="button" className="quiet-button" onClick={() => setAsked(true)}>
            Mark as completed
          </button>
        )}
      </section>
    );
  }
  const completedAt = chapters.get(`${topic}/${chapter}`)?.completedAt;
  const readIt = !completedAt && isRead({ topic, slug: chapter, sections }, chapters);

  function mark(completed: boolean) {
    completeChapter(topic, chapter, completed).then(
      () => setFailed(false),
      () => setFailed(true),
    );
  }

  return (
    <section className="no-print mt-16" aria-label="Completed">
      <p className="flex flex-wrap items-center gap-x-5 gap-y-3 text-lg">
        {completedAt && `Completed on ${dayAndMonth(completedAt)}.`}
        {readIt && 'You have read every part, so this guide counts as completed.'}
        {!readIt && (
          <button type="button" className="quiet-button" onClick={() => mark(!completedAt)}>
            {completedAt ? 'Undo' : 'Mark as completed'}
          </button>
        )}
      </p>
      {failed && (
        <p role="alert" className="mt-3 text-danger">
          {CANT_SAVE}
        </p>
      )}
    </section>
  );
}
