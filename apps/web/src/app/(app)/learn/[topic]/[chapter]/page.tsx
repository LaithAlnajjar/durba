import { findTopic } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getChapters } from '@/features/curriculum/guides';
import { RememberChapter } from '@/features/reader/last-read';
import { ChapterBody } from '@/features/reader/mdx';
import { splitSections } from '@/features/reader/sections';
import { Toc } from '@/features/reader/toc';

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
  const siblings = chapters.filter((c) => c.topic === current.topic);

  return (
    <>
      <div className="reading-progress" aria-hidden />
      <RememberChapter href={current.href} title={current.title} />
      <div className="mx-auto grid max-w-7xl gap-x-12 px-5 py-12 lg:grid-cols-[12rem_minmax(0,1fr)] xl:grid-cols-[12rem_minmax(0,1fr)_13rem]">
        <nav aria-label="Chapters" className="sticky top-24 hidden self-start text-sm lg:block">
          <Link href={`/learn/${current.topic}`} className="font-medium hover:text-accent">
            {findTopic(current.topic)?.title}
          </Link>
          <ol className="mt-3 space-y-2">
            {siblings.map((c) => (
              <li key={c.slug}>
                <Link
                  href={c.href}
                  aria-current={c.slug === current.slug ? 'page' : undefined}
                  className="text-muted hover:text-ink aria-[current=page]:text-accent"
                >
                  {c.title}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
        <main id="main" className="mx-auto w-full min-w-0 max-w-[68ch]">
          <Link
            href={`/learn/${current.topic}`}
            className="text-sm text-muted hover:text-ink lg:hidden"
          >
            {findTopic(current.topic)?.title}
          </Link>
          <h1 className="font-serif text-4xl font-semibold leading-tight text-balance">
            {current.title}
          </h1>
          <p className="mt-3 text-sm text-muted">
            {current.status === 'draft' && 'Draft · '}
            {current.minutes} min read
          </p>
          <article className="prose mt-8">
            <ChapterBody source={current.body} />
          </article>
          {current.sources.length > 0 && (
            <section className="mt-12 text-sm text-muted">
              <h2 className="font-medium">Sources</h2>
              <ul className="mt-2 space-y-1">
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
              aria-label="Next and previous chapter"
              className="mt-14 flex justify-between gap-6 border-t border-line pt-6"
            >
              {previous ? (
                <Link href={previous.href} className="hover:text-accent">
                  <span className="block text-sm text-muted">Previous</span>
                  {previous.title}
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link href={next.href} className="text-right hover:text-accent">
                  <span className="block text-sm text-muted">Next</span>
                  {next.title}
                </Link>
              )}
            </nav>
          )}
        </main>
        <div className="sticky top-24 hidden self-start xl:block">
          {toc.length > 0 && <Toc entries={toc} />}
        </div>
      </div>
    </>
  );
}
