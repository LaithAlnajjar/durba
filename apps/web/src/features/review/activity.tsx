'use client';

import type { PracticeRow } from '@/shared/problems/practice-list';
import { useProgress } from '@/shared/progress/progress';
import { type Day, dayOf } from '@/shared/progress/schedule';
import { daysOfWeeks, practiceByDay, practiceLevel } from './activity-rules';
import { ActivityRoof } from './review-town';

const WEEKS = 26;

/** What you have done so far: a window for each day, brighter the more you practised. */
export function Activity({ problems }: { problems: PracticeRow[] }) {
  const progress = useProgress();
  const practice = practiceByDay({
    problems: progress.problems.values(),
    questions: progress.questions.values(),
    designs: progress.designs,
  });
  if (practice.size === 0) return null;

  const days = daysOfWeeks(WEEKS, dayOf(new Date()));
  const practised = days.filter((day) => practice.has(day)).length;
  const solved = problems.filter((p) => progress.problems.get(p.slug)?.status === 'solved');
  const bySize = ['Easy', 'Medium', 'Hard'].map(
    (name) => `${solved.filter((p) => p.difficulty === name).length} ${name.toLowerCase()}`,
  );

  return (
    <section className="mt-16">
      <h2 className="mb-2 text-3xl">What you have done</h2>
      <p className="text-lg">
        {solved.length} {solved.length === 1 ? 'problem' : 'problems'} solved: {bySize.join(', ')}.
      </p>
      <p className="mb-5 text-muted">
        You practised on {practised} {practised === 1 ? 'day' : 'days'} in the last {WEEKS} weeks.
      </p>
      <div className="activity-house">
        <ActivityRoof />
        <ol className="activity" aria-hidden>
          {days.map((day) => (
            <li
              key={day}
              data-level={practiceLevel(practice.get(day) ?? 0)}
              title={`${nameOf(day)}: ${practice.get(day) ?? 'nothing'}${practice.has(day) ? ' done' : ''}`}
            />
          ))}
        </ol>
      </div>
      <p className="mt-5">
        <a
          href="/api/prep/progress"
          download="durba-progress.json"
          className="text-accent underline underline-offset-4"
        >
          Download everything saved in your account
        </a>
      </p>
    </section>
  );
}

const nameOf = (day: Day) =>
  new Date(day * 86_400_000).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
