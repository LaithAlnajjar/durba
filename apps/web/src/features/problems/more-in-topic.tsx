'use client';

import Link from 'next/link';
import { StatusWindow } from '@/shared/problems/status-window';
import { useProgress } from '@/shared/progress/progress';

/** The problems around this one in its topic, each with its window lit as you solve it. */
export function MoreInTopic({
  topic,
  here,
  problems,
}: {
  topic: string;
  here: string;
  problems: { slug: string; title: string; difficulty: string }[];
}) {
  const { problems: progress } = useProgress();
  return (
    <nav aria-label={`More ${topic}`} className="more-in-topic mt-20">
      <h2 className="mb-2 text-2xl">More {topic}</h2>
      <ul className="divide-y divide-line">
        {problems.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/problems/${p.slug}`}
              aria-current={p.slug === here ? 'page' : undefined}
              className="flex items-center gap-4 py-2.5 font-display text-xl font-semibold text-muted hover:text-heading aria-[current=page]:text-heading"
            >
              <StatusWindow status={progress.get(p.slug)?.status ?? null} />
              <span className="flex-1">{p.title}</span>
              <span className="font-normal">{p.difficulty}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
