'use client';

import Link from 'next/link';
import { useProgress } from '@/shared/progress/progress';
import { StatusWindow } from './status-window';

export interface PracticeRow {
  slug: string;
  title: string;
  difficulty: string;
  lesson: string;
  must: boolean;
}

/** Problems to practise, each with the one thing to learn from it. */
export function PracticeList({ problems }: { problems: PracticeRow[] }) {
  const { problems: progress } = useProgress();
  return (
    <ul className="divide-y divide-line">
      {problems.map((p) => (
        <li key={p.slug} className="problem-row">
          <StatusWindow status={progress.get(p.slug)?.status ?? null} />
          <Link href={`/problems/${p.slug}`}>
            {p.title}
            <span className="practice-lesson">{p.lesson}</span>
          </Link>
          {p.must && <span className="practice-must">Must solve</span>}
          <span className="problem-difficulty">{p.difficulty}</span>
        </li>
      ))}
    </ul>
  );
}
