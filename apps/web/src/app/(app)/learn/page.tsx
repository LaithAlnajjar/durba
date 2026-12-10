import { curriculum } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getChapters } from '@/features/curriculum/guides';

export const metadata: Metadata = { title: 'Guides' };

export default function GuidesPage() {
  const written = Map.groupBy(getChapters(), (c) => c.topic);
  return (
    <main id="main" className="mx-auto max-w-4xl px-5 py-14">
      <h1 className="font-serif text-4xl font-semibold">Guides</h1>
      <p className="mt-3 text-muted">
        In study order. Each topic only relies on the ones above it.
      </p>
      {curriculum.map((part) => (
        <section key={part.title} className="mt-12">
          <h2 className="mb-2 font-serif text-xl font-semibold">
            {part.title}
            {part.optional && (
              <span className="ml-2 font-sans text-sm font-normal text-muted">Optional</span>
            )}
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {part.topics.map((topic) => (
              <li key={topic.slug}>
                <Link
                  href={`/learn/${topic.slug}`}
                  className="group grid items-baseline gap-x-6 gap-y-0.5 py-3.5 sm:grid-cols-[minmax(0,17rem)_1fr_auto]"
                >
                  <span className="font-medium group-hover:text-accent">{topic.title}</span>
                  <span className="text-muted">{topic.summary}</span>
                  <span className="text-sm text-muted tabular-nums">
                    {written.get(topic.slug)?.length ?? 0} of {topic.outline.length} written
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
