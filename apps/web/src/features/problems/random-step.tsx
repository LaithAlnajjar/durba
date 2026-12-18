'use client';

import type { PracticeRun, Run } from '@lt/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CANT_SAVE } from '@/shared/progress/messages';
import { saveRun, useProgress } from '@/shared/progress/progress';
import { FillWindow } from '@/shared/town-widgets';
import { finishNext, listName, postponeNext } from './random-rules';

const START = '/problems/random';

/** The list in which this problem is next, if there is one. */
function useRun(slug: string): PracticeRun | undefined {
  return useProgress().runs.find((run) => run.remaining[0] === slug);
}

export function RandomPlace({ slug }: { slug: string }) {
  const run = useRun(slug);
  return (
    <p className="flex flex-wrap justify-between gap-x-6 text-muted">
      <Link href={START} className="text-accent underline underline-offset-4">
        Random order
      </Link>
      {run && (
        <span className="flex items-center gap-2.5">
          <FillWindow share={(run.total - run.remaining.length) / run.total} />
          {listName(run.list)}, {run.total - run.remaining.length + 1} of {run.total}
        </span>
      )}
    </p>
  );
}

/** Moves to another problem, and remembers it for next time. */
export function RandomNext({ slug }: { slug: string }) {
  const router = useRouter();
  const { state } = useProgress();
  const run = useRun(slug);
  const [failed, setFailed] = useState(false);

  if (state !== 'ready') return null;
  if (!run) {
    return (
      <Link href={START} className="main-button">
        Pick a list to solve
      </Link>
    );
  }

  async function go(to: Run) {
    if (!run) return;
    try {
      await saveRun(run.list, to);
      router.push(to.remaining[0] ? `${START}/${to.remaining[0]}` : START);
    } catch {
      setFailed(true);
    }
  }

  const isLast = run.remaining.length === 1;
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="main-button" onClick={() => go(finishNext(run))}>
          {isLast ? 'Finish the list' : 'Next problem'}
        </button>
        {!isLast && (
          <button type="button" className="quiet-button" onClick={() => go(postponeNext(run))}>
            Leave it for the end
          </button>
        )}
      </div>
      {failed && (
        <p role="alert" className="mt-3 text-danger">
          {CANT_SAVE}
        </p>
      )}
    </>
  );
}
