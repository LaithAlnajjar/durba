'use client';

import type { AskedProblem } from '@lt/content';
import Link from 'next/link';
import { type PlacedProblem, PracticeList } from '@/shared/problems/practice-list';
import { timesAsked } from '@/shared/problems/report-list';
import { SolvedCount } from '@/shared/problems/solved-count';
import { useProgress } from '@/shared/progress/progress';
import { dayOf } from '@/shared/progress/schedule';
import { SignUpTo } from '@/shared/sign-in-link';
import { FillWindow, WithPlant } from '@/shared/town-widgets';
import { askedTopics, type PlanStep, planFor } from './plan-rules';

/** What to practise for an interview here, given what you've already done. */
export function PrepPlan({
  asked,
  problems,
  topicNames,
}: {
  asked: (Pick<AskedProblem, 'slug' | 'score' | 'last'> & { times: number })[];
  problems: PlacedProblem[];
  /** By slug. */
  topicNames: Record<string, string>;
}) {
  const { state, problems: tried } = useProgress();
  const topics = askedTopics(asked, problems, tried).slice(0, 8);
  const plan = planFor(asked, problems, tried, dayOf(new Date()));
  const askedText = (slug: string) => {
    const found = asked.find((a) => a.slug === slug);
    return found && timesAsked(found.times, found.last);
  };
  const reasons: Record<PlanStep['why'], (p: PlacedProblem) => string> = {
    again: (p) => `${askedText(p.slug)}. Time to solve it again`,
    asked: (p) => `${askedText(p.slug)}`,
    gap: (p) => `A basic you haven’t solved in a topic they ask: ${topicNames[p.topic]}`,
  };

  return (
    // Your progress decides the order, so nothing is shown until it's known.
    <div className={state === 'loading' ? 'invisible' : undefined}>
      {state === 'visitor' && (
        <div className="mb-8">
          <SignUpTo>leave out what you have solved, so the plan only shows what’s left</SignUpTo>
        </div>
      )}
      {plan.length > 0 ? (
        <PracticeList
          problems={plan.map(({ problem: { must, ...p }, why }) => ({
            ...p,
            lesson: reasons[why]({ must, ...p }),
          }))}
        />
      ) : (
        <WithPlant>
          <p className="text-lg">
            You have solved everything we know they asked.{' '}
            <Link href="/review" className="text-accent underline underline-offset-4">
              Review
            </Link>{' '}
            will bring problems back before you forget them.
          </p>
        </WithPlant>
      )}

      <h3 className="mt-10 mb-2 text-2xl">What they ask about most</h3>
      <ul className="divide-y divide-line">
        {topics.map(({ topic, problems: theirs, solved }) => (
          <li key={topic} className="flex items-baseline justify-between gap-4 py-2.5">
            <Link
              href={`/learn/${topic}`}
              className="font-display text-xl/tight font-semibold text-heading hover:text-accent"
            >
              {topicNames[topic]}
            </Link>
            <span className="flex flex-none items-center gap-2.5 whitespace-nowrap text-muted">
              <FillWindow share={theirs.length ? solved / theirs.length : 0} />
              <SolvedCount solved={solved} total={theirs.length} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
