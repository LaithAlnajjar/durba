import { findTopic, trackOf } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Kerb } from '@/features/reader/kerb';
import { PatternTable } from '@/features/reader/pattern-table';
import { getCheatSheets } from '@/shared/guides';
import { Sign, streetArabic } from '@/shared/sign';

export const metadata: Metadata = { title: 'All patterns' };

export default function PatternsPage() {
  const sheets = getCheatSheets().filter((s) => trackOf(s.topic) === 'algorithms');
  return (
    <main id="main" className="mx-auto max-w-5xl px-5 py-14 sm:py-20">
      <h1 className="text-6xl font-bold">All patterns</h1>
      <p className="mt-3 text-lg text-muted">What to look for in a problem, and what to try.</p>
      <Kerb seed={53} lamp plants={[{ x: 120 }]} />
      {sheets.map((sheet) => {
        const topic = findTopic(sheet.topic);
        return (
          <section key={sheet.topic} className="mt-14">
            <h2 className="text-2xl">
              <Link href={sheet.href} className="hanging hover:brightness-110">
                <Sign arabic={streetArabic(topic?.arabic)}>{topic?.title}</Sign>
              </Link>
            </h2>
            <div className="prose prose-small mt-4">
              <PatternTable patterns={sheet.patterns} />
            </div>
          </section>
        );
      })}
    </main>
  );
}
