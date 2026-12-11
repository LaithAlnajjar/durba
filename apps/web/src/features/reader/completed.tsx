'use client';

import { useState } from 'react';
import { isRead } from '@/shared/progress/chapters';
import { CANT_SAVE } from '@/shared/progress/messages';
import { completeChapter, useProgress } from '@/shared/progress/progress';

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
  if (state !== 'ready') return null;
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

const dayAndMonth = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
