import { findTopic, topics } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getChapters } from '@/features/curriculum/guides';

export const dynamicParams = false;

export function generateStaticParams() {
  return topics.map((t) => ({ topic: t.slug }));
}

export async function generateMetadata({ params }: PageProps<'/learn/[topic]'>): Promise<Metadata> {
  return { title: findTopic((await params).topic)?.title };
}

export default async function TopicPage({ params }: PageProps<'/learn/[topic]'>) {
  const topic = findTopic((await params).topic);
  if (!topic) notFound();
  const chapters = getChapters().filter((c) => c.topic === topic.slug);
  const writtenTitles = new Set(chapters.map((c) => c.title));
  const planned = topic.outline.filter((title) => !writtenTitles.has(title));

  return (
    <main id="main" className="mx-auto max-w-2xl px-5 py-14">
      <Link href="/learn" className="text-sm text-muted hover:text-ink">
        Guides
      </Link>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-balance">{topic.title}</h1>
      <p className="mt-3 text-lg text-muted">{topic.summary}</p>
      {chapters.length > 0 && (
        <ol className="mt-10 divide-y divide-line border-y border-line">
          {chapters.map((c) => (
            <li key={c.slug}>
              <Link href={c.href} className="group block py-4">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-medium group-hover:text-accent">{c.title}</span>
                  <span className="shrink-0 text-sm text-muted">
                    {c.status === 'draft' && 'Draft · '}
                    {c.minutes} min
                  </span>
                </span>
                <span className="mt-0.5 block text-muted">{c.summary}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {planned.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-medium text-muted">Not written yet</h2>
          <ul className="mt-2 space-y-1.5 text-muted">
            {planned.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
