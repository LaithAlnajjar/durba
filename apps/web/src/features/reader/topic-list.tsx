import { type Part, topics } from '@lt/content';
import Link from 'next/link';
import { getWrittenChapters } from '@/shared/guides';
import { Sign } from '@/shared/sign';
import { TopicHouse } from './topic-house';

/** The topics of a track, under the sign of their part: each one a small house on its own lot. */
export function TopicList({ parts }: { parts: Part[] }) {
  const written = Map.groupBy(getWrittenChapters(), (c) => c.topic);
  return parts.map((part) => (
    <section key={part.title} className="mt-16">
      <h2 className="mb-3 flex items-center gap-4 text-2xl">
        <Sign arabic={part.arabic}>{part.title}</Sign>
        {part.optional && <span className="text-xl text-muted">Optional</span>}
      </h2>
      <ul className="divide-y divide-line">
        {part.topics.map((topic) => {
          const chapters = written.get(topic.slug) ?? [];
          const count = chapters.length;
          return (
            <li key={topic.slug}>
              <Link href={`/learn/${topic.slug}`} className="topic-row group">
                <span className="topic-lot">
                  <TopicHouse
                    chapters={chapters.map(({ topic, slug, sections }) => ({
                      topic,
                      slug,
                      sections,
                    }))}
                    index={topics.findIndex((t) => t.slug === topic.slug)}
                  />
                </span>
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
