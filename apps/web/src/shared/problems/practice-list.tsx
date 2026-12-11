'use client';

import type { ListId } from '@lt/content';
import { SquareArrowOutUpRight } from 'lucide-react';
import Link from 'next/link';
import { useProgress } from '@/shared/progress/progress';
import { leetcodeUrl } from './links';
import { StatusWindow } from './status-window';

export interface PracticeRow {
  slug: string;
  title: string;
  difficulty: string;
  lesson?: string;
  must?: boolean;
  onLeetcode: boolean;
}

/** A problem together with the one topic it belongs to. */
export interface PlacedProblem extends PracticeRow {
  topic: string;
  /** The stage in that topic's practice list, if it is in one. */
  stage?: string;
  lists: ListId[];
}

/** Problems to practise, each with the one thing to learn from it. */
export function PracticeList({ problems }: { problems: PracticeRow[] }) {
  const { problems: progress } = useProgress();
  return (
    <ul className="divide-y divide-line">
      {problems.map((p) => (
        <li key={p.slug} className="problem-row practice-row">
          <StatusWindow status={progress.get(p.slug)?.status ?? null} />
          <Link href={`/problems/${p.slug}`}>
            {p.title}
            {p.lesson && <span className="practice-lesson">{p.lesson}</span>}
          </Link>
          {p.must && <span className="practice-must">Must solve</span>}
          <span className="problem-difficulty">{p.difficulty}</span>
          {p.onLeetcode ? (
            <a
              href={leetcodeUrl(p.slug)}
              className="icon-button"
              title="Open on LeetCode"
              aria-label={`${p.title} on LeetCode`}
              target="_blank"
              rel="noreferrer"
            >
              <SquareArrowOutUpRight size={16} aria-hidden />
            </a>
          ) : (
            <span className="w-10" />
          )}
        </li>
      ))}
    </ul>
  );
}
