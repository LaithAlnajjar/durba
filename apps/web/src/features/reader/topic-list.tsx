import type { Part } from '@lt/content';
import Link from 'next/link';
import { getChapters } from '@/shared/guides';
import { Sign } from '@/shared/sign';

/** The topics of a track, under the sign of their part. */
export function TopicList({ parts }: { parts: Part[] }) {
  const written = Map.groupBy(getChapters(), (c) => c.topic);
  return parts.map((part) => (
    <section key={part.title} className="mt-16">
      <h2 className="mb-3 flex items-center gap-4 text-2xl">
        <Sign>{part.title}</Sign>
        {part.optional && <span className="text-xl text-muted">Optional</span>}
      </h2>
      <ul className="divide-y divide-line">
        {part.topics.map((topic) => {
          const count = written.get(topic.slug)?.length ?? 0;
          return (
            <li key={topic.slug}>
              <Link
                href={`/learn/${topic.slug}`}
                className="group grid items-baseline gap-x-6 gap-y-0.5 py-3.5 sm:grid-cols-[minmax(0,17rem)_1fr_auto]"
              >
                <span className="font-display text-[1.375rem]/tight font-semibold text-heading group-hover:text-accent">
                  {topic.title}
                </span>
                <span className="text-muted">{topic.summary}</span>
                <span className="text-sm text-muted tabular-nums">
                  {count < topic.outline.length
                    ? `${count} of ${topic.outline.length} written`
                    : `${count} chapters`}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  ));
}
