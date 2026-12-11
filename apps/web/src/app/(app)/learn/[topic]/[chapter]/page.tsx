import { findTopic } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPractice } from '@/features/problems/bank';
import { ChapterKeys } from '@/features/reader/chapter-keys';
import { Completed } from '@/features/reader/completed';
import { MarginNotes } from '@/features/reader/margin-notes';
import { ChapterBody } from '@/features/reader/mdx';
import { ReadingProvider } from '@/features/reader/reading';
import { Street } from '@/features/reader/street';
import { Toc } from '@/features/reader/toc';
import { getChapters } from '@/shared/guides';
import { PracticeList } from '@/shared/problems/practice-list';
import { mainSections, START, splitSections } from '@/shared/sections';
import { Sign } from '@/shared/sign';

type Props = PageProps<'/learn/[topic]/[chapter]'>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getChapters().map((c) => ({ topic: c.topic, chapter: c.slug }));
}

async function locate(params: Props['params']) {
  const { topic, chapter } = await params;
  const chapters = getChapters();
  const position = chapters.findIndex((c) => c.topic === topic && c.slug === chapter);
  const current = chapters[position];
  return (
    current && { current, previous: chapters[position - 1], next: chapters[position + 1], chapters }
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await locate(params);
  return { title: found?.current.title, description: found?.current.summary };
}

export default async function ChapterPage({ params }: Props) {
  const found = await locate(params);
  if (!found) notFound();
  const { current, previous, next, chapters } = found;
  const toc = splitSections(current.body)
    .filter((s) => s.id && s.level <= 3)
    .map(({ id, title, level }) => ({ id, title, level }));
  const topic = findTopic(current.topic);
  const practice = getPractice(current.topic)
    .flatMap((stage) => stage.problems)
    .filter((p) => p.chapter === current.slug);
  const siblings = chapters.filter((c) => c.topic === current.topic);

  return (
    <ReadingProvider key={current.href} topic={current.topic} chapter={current.slug} entries={toc}>
      <ChapterKeys previous={previous?.href} next={next?.href} />
      <div className="reading-progress" aria-hidden />
      <main id="main">
        <div className="guide-hero">
          <header>
            <Link href={`/learn/${current.topic}`} className="text-[1.375rem] hover:brightness-110">
              <Sign arabic={topic?.arabic && `درب ${topic.arabic}`}>{topic?.title}</Sign>
            </Link>
            <h1>{current.title}</h1>
            <p className="mt-5 max-w-[32.5rem] text-xl/normal text-heading sm:text-[1.375rem]/normal">
              {current.summary} {current.minutes} minutes.
              {current.status === 'draft' && ' Draft.'}
            </p>
          </header>
          <Street entries={toc} />
        </div>
        <div className="mx-auto grid max-w-[85rem] gap-x-12 px-5 pt-16 pb-28 sm:px-12 sm:pt-20 xl:grid-cols-[1fr_minmax(0,42.5rem)_1fr]">
          <div className="sticky top-24 hidden self-start xl:block">
            {siblings.length > 1 && (
              <nav aria-label="Guides on this street">
                <ol className="space-y-2.5 pr-6 font-display text-lg/tight font-semibold">
                  {siblings.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={c.href}
                        aria-current={c.slug === current.slug ? 'page' : undefined}
                        className="text-muted hover:text-heading aria-[current=page]:text-heading"
                      >
                        {c.title}
                      </Link>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
          </div>
          <div className="mx-auto w-full min-w-0 max-w-[42.5rem]">
            <article id={START} className="prose">
              <ChapterBody source={current.body} href={current.href} />
            </article>
            <MarginNotes topic={current.topic} chapter={current.slug} />
            <Completed
              topic={current.topic}
              chapter={current.slug}
              sections={mainSections(current.body)}
            />
            {practice.length > 0 && (
              <section className="mt-16">
                <h2 className="mb-2 text-3xl">Practise it</h2>
                <PracticeList problems={practice} />
              </section>
            )}
            {current.sources.length > 0 && (
              <section className="mt-16 text-muted">
                <h2 className="text-2xl">Sources</h2>
                <ul className="mt-3 space-y-1">
                  {current.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} className="underline underline-offset-2">
                        {s.title}
                      </a>
                      {s.licence && ` (${s.licence})`}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {(previous || next) && (
              <nav
                aria-label="Next and previous guide"
                className="mt-24 flex justify-between gap-6 font-display text-2xl/tight font-semibold text-heading"
              >
                {previous ? (
                  <Link href={previous.href} className="hover:text-accent">
                    <span className="block text-lg text-muted">Previous</span>
                    {previous.title}
                  </Link>
                ) : (
                  <span />
                )}
                {next && (
                  <Link href={next.href} className="text-right hover:text-accent">
                    <span className="block text-lg text-muted">Next</span>
                    {next.title}
                  </Link>
                )}
              </nav>
            )}
          </div>
          <div className="sticky top-24 hidden self-start pl-4 xl:block">
            {toc.length > 0 && <Toc entries={toc} />}
          </div>
        </div>
      </main>
    </ReadingProvider>
  );
}
