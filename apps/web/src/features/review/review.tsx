'use client';

import Link from 'next/link';
import { useState } from 'react';
import { inDays } from '@/shared/dates';
import { PracticeList, type PracticeRow } from '@/shared/problems/practice-list';
import { resultNames } from '@/shared/problems/results';
import { litSections, type WrittenChapter } from '@/shared/progress/chapters';
import { dueProblems, dueQuestions, dueText } from '@/shared/progress/due';
import { KnewIt } from '@/shared/progress/knew-it';
import { CANT_LOAD } from '@/shared/progress/messages';
import { useProgress } from '@/shared/progress/progress';
import { type Day, dayOf, problemDue, questionDue } from '@/shared/progress/schedule';
import { SignInTo } from '@/shared/sign-in-link';
import { Activity } from './activity';
import type { ReviewCard } from './questions';
import { DueLantern, RoundWindows } from './review-town';
import { type DescribedProblem, WhichPattern } from './which-pattern';

/** Enough for one sitting. The rest can wait. */
const QUESTIONS_PER_SITTING = 15;
const PROBLEMS_PER_DAY = 3;

/** What to bring back today, so that it stays known. */
export function Review({
  cards,
  chapters,
  problems,
  described,
  topicNames,
}: {
  cards: ReviewCard[];
  chapters: WrittenChapter[];
  problems: PracticeRow[];
  described: DescribedProblem[];
  topicNames: Record<string, string>;
}) {
  const { state, chapters: read, problems: tried, questions } = useProgress();
  const [answered, setAnswered] = useState(0);
  const [limit, setLimit] = useState(QUESTIONS_PER_SITTING);
  if (state === 'loading' || state === 'offline') {
    return (
      <>
        <ReviewHead lit={false} />
        <p className="text-muted">{state === 'loading' ? 'Looking up what is due…' : CANT_LOAD}</p>
      </>
    );
  }

  const today = dayOf(new Date());
  const questionsDue = dueQuestions(cards, questions, chapters, read, today);
  const problemsDue = dueProblems(problems, tried, today).map((p) => ({
    ...p,
    lesson: lastTry(tried.get(p.slug)?.attempts[0], today),
  }));
  const card = questionsDue[0];
  const upcoming = [
    ...[...tried.values()].map((p) => problemDue(p.attempts)),
    ...[...questions.values()].map((q) => questionDue(q.answers)),
  ].filter((day) => day !== undefined && day > today) as Day[];
  const known = new Set(
    chapters
      .filter((c) => state === 'visitor' || litSections(c, read).length > 0)
      .map((c) => c.topic),
  );

  return (
    <>
      <ReviewHead lit={questionsDue.length + problemsDue.length > 0} />
      {state === 'visitor' ? (
        <div className="mt-5">
          <SignInTo>
            be asked again about what you have read and solved, before you forget it
          </SignInTo>
        </div>
      ) : (
        <p className="mt-3 text-xl text-muted" aria-live="polite">
          {dueText(questionsDue.length, problemsDue.length)
            ? `${dueText(questionsDue.length, problemsDue.length)} to bring back today.`
            : upcoming.length > 0
              ? `Nothing is due today. The next one comes back ${inDays(Math.min(...upcoming) - today)}.`
              : 'Nothing to review yet. Read a chapter or solve a problem, and it comes back here.'}
        </p>
      )}

      {(card || answered > 0) && (
        <section className="mt-12">
          <h2 className="mb-5 text-3xl">Questions</h2>
          {!card ? (
            <p className="text-lg">All answered. Well done.</p>
          ) : answered < limit ? (
            <Question
              key={card.key}
              card={card}
              position={answered + 1}
              total={Math.min(limit, answered + questionsDue.length)}
              onAnswered={() => setAnswered(answered + 1)}
            />
          ) : (
            <>
              <p className="mb-5 text-lg">
                {answered} answered, which is plenty for one sitting. {questionsDue.length} more can
                wait.
              </p>
              <button
                type="button"
                className="quiet-button"
                onClick={() => setLimit(limit + QUESTIONS_PER_SITTING)}
              >
                Carry on
              </button>
            </>
          )}
        </section>
      )}

      {problemsDue.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-2 text-3xl">Solve again</h2>
          <p className="mb-3 text-muted">
            Start from an empty page on LeetCode, then note here how it went.
          </p>
          <PracticeList problems={problemsDue.slice(0, PROBLEMS_PER_DAY)} />
          {problemsDue.length > PROBLEMS_PER_DAY && (
            <details className="reveal mt-4">
              <summary>{problemsDue.length - PROBLEMS_PER_DAY} more can wait</summary>
              <div>
                <PracticeList problems={problemsDue.slice(PROBLEMS_PER_DAY)} />
              </div>
            </details>
          )}
        </section>
      )}

      <section className="mt-16">
        <h2 className="mb-2 text-3xl">Which pattern?</h2>
        <p className="mb-5 text-muted">
          In an interview nobody names the topic. Read a task and say what you would try.
        </p>
        <WhichPattern problems={described} topicNames={topicNames} known={known} />
      </section>

      <Activity problems={problems} />
    </>
  );
}

function ReviewHead({ lit }: { lit: boolean }) {
  return (
    <header className="review-head">
      <h1 className="text-6xl font-bold">Review</h1>
      <DueLantern lit={lit} />
    </header>
  );
}

function Question({
  card,
  position,
  total,
  onAnswered,
}: {
  card: ReviewCard;
  position: number;
  total: number;
  onAnswered: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="review-card">
      <p className="flex flex-wrap justify-between gap-x-6 text-muted">
        <Link href={card.from.href} className="underline underline-offset-4">
          {card.from.title}
        </Link>
        <span className="review-count">
          <RoundWindows total={total} lit={(i) => i < position - 1} here={position - 1} />
          {position} of {total}
        </span>
      </p>
      <div className="review-question">{card.question}</div>
      {open ? (
        <>
          <div className="prose prose-small" role="status">
            {card.answer}
          </div>
          <KnewIt question={card.key} onSaved={onAnswered} />
        </>
      ) : (
        <button
          // The next card follows your answer, so the keyboard should follow too.
          // biome-ignore lint/a11y/noAutofocus: only after the first answer
          autoFocus={position > 1}
          type="button"
          className="main-button"
          onClick={() => setOpen(true)}
        >
          Show the answer
        </button>
      )}
    </div>
  );
}

function lastTry(
  attempt: { at: string; result: keyof typeof resultNames } | undefined,
  today: Day,
): string | undefined {
  if (!attempt) return undefined;
  const days = today - dayOf(attempt.at);
  const when = days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`;
  return `${resultNames[attempt.result]}, ${when}`;
}
