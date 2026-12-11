'use client';

import {
  askedProblems,
  type Level,
  levelNames,
  type Report,
  type Round,
  recentReports,
  roundNames,
} from '@lt/content/evidence';
import { SquareArrowOutUpRight } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import { leetcodeUrl } from '@/shared/problems/links';
import { ReportList, timesAsked } from '@/shared/problems/report-list';
import { SolvedCount } from '@/shared/problems/solved-count';
import { StatusWindow } from '@/shared/problems/status-window';
import { useProgress } from '@/shared/progress/progress';

export interface NamedProblem {
  title: string;
  difficulty: string;
  /** We have a page for it. The others are only on LeetCode. */
  inBank: boolean;
}

const PERIODS = { 24: 'Last two years', 12: 'Last year', 6: 'Last six months' };

/** Every problem the reports name, the most likely to come up first, each with its evidence. */
export function AskedProblems({
  reports,
  problems,
  today,
}: {
  reports: Report[];
  /** By slug. */
  problems: Record<string, NamedProblem>;
  /** The day the reports were last updated. */
  today: string;
}) {
  const [level, setLevel] = useState<Level | 'any'>('any');
  const [round, setRound] = useState<Round | 'any'>('any');
  const [months, setMonths] = useState(24);
  const { problems: progress } = useProgress();

  const matching = recentReports(reports, today, months)
    .filter((r) => level === 'any' || r.level === level)
    .map((r) => ({ ...r, asked: r.asked.filter((a) => round === 'any' || a.round === round) }));
  const asked = askedProblems(matching, today);
  const solved = asked.filter((p) => progress.get(p.slug)?.status === 'solved').length;

  return (
    <>
      <div className="problem-filters">
        <Choice name="Level" value={level} onChange={(v) => setLevel(v as Level | 'any')}>
          <option value="any">Any level</option>
          <Options names={levelNames} />
        </Choice>
        <Choice name="Round" value={round} onChange={(v) => setRound(v as Round | 'any')}>
          <option value="any">Any round</option>
          <Options names={roundNames} />
        </Choice>
        <Choice name="Period" value={months} onChange={(v) => setMonths(Number(v))}>
          {Object.entries(PERIODS)
            .toReversed()
            .map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
        </Choice>
      </div>
      <p className="mt-4 text-muted" aria-live="polite">
        {asked.length > 0 ? (
          <>
            <SolvedCount solved={solved} total={asked.length} />.
          </>
        ) : (
          'No report matches all of this.'
        )}
        {(level !== 'any' || round !== 'any') && ' Reports that don’t say are left out.'}
      </p>
      <ul className="mt-4 divide-y divide-line">
        {asked.map(({ slug, reports: about, last }) => {
          const problem = problems[slug];
          if (!problem) return null;
          const { title, difficulty, inBank } = problem;
          return (
            <li key={slug}>
              <div className="problem-row">
                {inBank ? (
                  <StatusWindow status={progress.get(slug)?.status ?? null} />
                ) : (
                  <span className="w-[1.05rem] flex-none" />
                )}
                {inBank ? (
                  <Link href={`/problems/${slug}`}>{title}</Link>
                ) : (
                  <a href={leetcodeUrl(slug)} target="_blank" rel="noreferrer">
                    {title}
                    <span className="practice-lesson">Only on LeetCode</span>
                  </a>
                )}
                <span className="problem-difficulty">{difficulty}</span>
                <a
                  href={leetcodeUrl(slug)}
                  className="icon-button"
                  title="Open on LeetCode"
                  aria-label={`${title} on LeetCode`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <SquareArrowOutUpRight size={16} aria-hidden />
                </a>
              </div>
              <details className="asked-evidence">
                <summary>{timesAsked(about.length, last)}</summary>
                <div className="prose prose-small">
                  <ReportList slug={slug} reports={about} />
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Choice({
  name,
  value,
  onChange,
  children,
}: {
  name: string;
  value: string | number;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label>
      <span className="sr-only">{name}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  );
}

function Options({ names }: { names: Record<string, string> }) {
  return Object.entries(names).map(([value, name]) => (
    <option key={value} value={value}>
      {name}
    </option>
  ));
}
