import { findTopic, topics, trackOf } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPractice } from '@/features/problems/bank';
import { Kerb } from '@/features/reader/kerb';
import { PatternTable } from '@/features/reader/pattern-table';
import { TopicHouse } from '@/features/reader/topic-house';
import { getChapters, getCheatSheets, getWrittenChapters } from '@/shared/guides';
import { PracticeList } from '@/shared/problems/practice-list';
import { ChapterLights } from '@/shared/progress/chapter-lights';
import { mainSections } from '@/shared/sections';
import { Sign, streetArabic } from '@/shared/sign';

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
  const cheatSheet = getCheatSheets().find((s) => s.topic === topic.slug);
  const practice = getPractice(topic.slug);
  const writtenTitles = new Set(chapters.map((c) => c.title));
  const planned = topic.outline.filter((title) => !writtenTitles.has(title));

  return (
    <main id="main" className="mx-auto max-w-[42.5rem] px-5 py-14 sm:py-20">
      <Link
        href={trackOf(topic.slug) === 'design' ? '/design' : '/learn'}
        className="font-display text-xl font-semibold text-muted hover:text-heading"
      >
        {trackOf(topic.slug) === 'design' ? 'System design' : 'All guides'}
      </Link>
      <h1 className="mt-4 text-4xl sm:text-5xl">
        <span className="hanging">
          <Sign arabic={streetArabic(topic.arabic)}>{topic.title}</Sign>
        </span>
      </h1>
      <p className="mt-5 text-xl text-ink">{topic.summary}</p>
      <Kerb seed={topics.indexOf(topic) + 31} plants={[{ x: 40, kind: 'flowers' }]}>
        <TopicHouse
          chapters={getWrittenChapters().filter((c) => c.topic === topic.slug)}
          index={topics.indexOf(topic)}
          className="kerb-house"
        />
      </Kerb>
      {chapters.length > 0 && (
        <ol className="mt-10 divide-y divide-line">
          {chapters.map((c) => (
            <li key={c.slug}>
              <Link href={c.href} className="group block py-4">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-2xl/tight font-semibold text-heading group-hover:text-accent">
                    {c.title}
                  </span>
                  <span className="shrink-0 text-muted">
                    {c.status === 'draft' && 'Draft · '}
                    {c.minutes} min
                  </span>
                </span>
                <span className="mt-0.5 block text-muted">{c.summary}</span>
                <ChapterLights topic={c.topic} chapter={c.slug} sections={mainSections(c.body)} />
              </Link>
            </li>
          ))}
        </ol>
      )}
      {planned.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl">Not written yet</h2>
          <ul className="shuttered mt-3 space-y-2 text-muted">
            {planned.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ul>
        </section>
      )}
      {cheatSheet && (
        <section className="mt-16">
          <h2 className="text-3xl">At a glance</h2>
          <div className="prose prose-small mt-4">
            <PatternTable patterns={cheatSheet.patterns} short />
          </div>
          <Link href={cheatSheet.href} className="quiet-button mt-5">
            Open the cheat sheet
          </Link>
        </section>
      )}
      {practice.length > 0 && (
        <section className="mt-16">
          <h2 className="text-3xl">Practice</h2>
          {practice.map((stage) => (
            <section key={stage.title} className="mt-7">
              <h3 className="mb-1 text-xl text-muted">{stage.title}</h3>
              <PracticeList problems={stage.problems} />
            </section>
          ))}
        </section>
      )}
    </main>
  );
}
