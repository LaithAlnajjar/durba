'use client';

import { DEFAULT_LIST, type ListId } from '@lt/content/lists';
import type { PracticeRun } from '@lt/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ListSelect } from '@/shared/problems/list-select';
import { ownLists, withOwnLists } from '@/shared/problems/own-lists';
import { CANT_LOAD, CANT_SAVE } from '@/shared/progress/messages';
import { saveRun, useProgress } from '@/shared/progress/progress';
import { SignUpTo } from '@/shared/sign-in-link';
import { FillWindow, WithPlant } from '@/shared/town-widgets';
import { listName, startRun } from './random-rules';

/** Carry on with a list in random order, or start one. */
export function RandomStart({ problems: all }: { problems: { slug: string; lists: ListId[] }[] }) {
  const router = useRouter();
  const { state, problems: progress, runs } = useProgress();
  const [list, setList] = useState<string>(DEFAULT_LIST);
  const [skipSolved, setSkipSolved] = useState(true);
  const [failed, setFailed] = useState(false);
  const [asked, setAsked] = useState(false);

  if (state === 'loading') return null;
  if (state === 'offline') {
    return <p className="text-lg">{CANT_LOAD}</p>;
  }

  const problems = withOwnLists(all, progress);
  const inList = (id: string) =>
    problems.filter((p) => id === 'all' || p.lists.includes(id)).map((p) => p.slug);
  const chosen = inList(list).filter(
    (slug) => !skipSolved || progress.get(slug)?.status !== 'solved',
  );
  const started = runs.some((r) => r.list === list && r.remaining.length > 0);

  async function start() {
    if (state === 'visitor') return setAsked(true);
    const run = startRun(chosen);
    try {
      await saveRun(list, run);
      router.push(`/problems/random/${run.remaining[0]}`);
    } catch {
      setFailed(true);
    }
  }

  return (
    <>
      {runs.length > 0 && (
        <section className="mb-14">
          <h2 className="mb-2 text-3xl">Carry on</h2>
          <ul className="divide-y divide-line">
            {runs.map((run) => (
              <RunRow key={run.list} run={run} />
            ))}
          </ul>
        </section>
      )}
      <section>
        <h2 className="mb-4 text-3xl">Start a list</h2>
        <div className="problem-filters">
          <ListSelect
            value={list}
            onChange={setList}
            sizes={(id) => inList(id).length}
            own={ownLists(progress)}
            extra={[['all', 'Everything']]}
          />
        </div>
        <label className="my-4 flex min-h-11 items-center gap-3 text-lg">
          <input
            type="checkbox"
            className="size-5 accent-accent"
            checked={skipSolved}
            onChange={(event) => setSkipSolved(event.target.checked)}
          />
          Leave out problems I have solved
        </label>
        {chosen.length > 0 ? (
          <button type="button" className="main-button" onClick={start}>
            Start with {chosen.length === 1 ? '1 problem' : `${chosen.length} problems`}
          </button>
        ) : (
          <WithPlant>
            <p className="text-lg">You have solved every problem in this list.</p>
          </WithPlant>
        )}
        {asked && (
          <div className="mt-6">
            <SignUpTo focus>work through a list in random order. Your place in it is kept</SignUpTo>
          </div>
        )}
        {started && chosen.length > 0 && (
          <p className="mt-3 text-muted">This replaces where you are in this list now.</p>
        )}
        {failed && (
          <p role="alert" className="mt-3 text-danger">
            {CANT_SAVE}
          </p>
        )}
      </section>
    </>
  );
}

function RunRow({ run: { list, remaining, total } }: { run: PracticeRun }) {
  const next = remaining[0];
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3.5">
      <span className="flex items-center gap-4">
        <FillWindow share={(total - remaining.length) / total} />
        <span className="grid">
          <span className="font-display text-2xl font-semibold text-heading">{listName(list)}</span>
          <span className="text-muted">
            {next ? `${total - remaining.length} of ${total} done` : `All ${total} done`}
          </span>
        </span>
      </span>
      {next && (
        <Link href={`/problems/random/${next}`} className="quiet-button">
          Continue
        </Link>
      )}
    </li>
  );
}
