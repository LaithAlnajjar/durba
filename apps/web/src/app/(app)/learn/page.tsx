import { curriculum } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getChapters } from '@/shared/guides';
import { Sign } from '@/shared/sign';

export const metadata: Metadata = { title: 'Guides' };

export default function GuidesPage() {
  const written = Map.groupBy(getChapters(), (c) => c.topic);
  return (
    <main id="main" className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
      <h1 className="text-6xl font-bold">Guides</h1>
      <p className="mt-3 text-lg text-muted">
        In study order. Each topic only relies on the ones above it. To find the right approach for
        a problem, see{' '}
        <Link href="/learn/patterns" className="text-accent underline underline-offset-4">
          all patterns
        </Link>
        .
      </p>
      {curriculum.map((part) => (
        <section key={part.title} className="mt-16">
          <h2 className="mb-3 flex items-center gap-4 text-2xl">
            <Sign>{part.title}</Sign>
            {part.optional && <span className="text-xl text-muted">Optional</span>}
          </h2>
          <ul className="divide-y divide-line">
            {part.topics.map((topic) => (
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
