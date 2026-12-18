import { findTopic } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Kerb } from '@/features/reader/kerb';
import { PlainBody } from '@/features/reader/mdx';
import { PatternTable } from '@/features/reader/pattern-table';
import { getCheatSheets } from '@/shared/guides';
import { Sign, streetArabic } from '@/shared/sign';

type Props = PageProps<'/learn/[topic]/cheat-sheet'>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getCheatSheets().map(({ topic }) => ({ topic }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `${findTopic((await params).topic)?.title} cheat sheet` };
}

export default async function CheatSheetPage({ params }: Props) {
  const { topic: slug } = await params;
  const topic = findTopic(slug);
  const sheet = getCheatSheets().find((s) => s.topic === slug);
  if (!topic || !sheet) notFound();
  return (
    <main id="main" className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
      <Link href={`/learn/${slug}`} className="hanging text-xl hover:brightness-110">
        <Sign arabic={streetArabic(topic.arabic)}>{topic.title}</Sign>
      </Link>
      <h1 className="mt-4 text-5xl font-bold">Cheat sheet</h1>
      {sheet.status === 'draft' && <p className="mt-2 text-muted">Draft.</p>}
      <Kerb seed={slug.length + 41} plants={[{ x: 40 }, { x: 70, kind: 'flowers' }]} />
      <div className="prose prose-small cheat-sheet mt-10">
        <PatternTable patterns={sheet.patterns} />
        <PlainBody source={sheet.body} />
      </div>
    </main>
  );
}
