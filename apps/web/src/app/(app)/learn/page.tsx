import { curriculum } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Kerb } from '@/features/reader/kerb';
import { TopicList } from '@/features/reader/topic-list';
import { PageSwitch } from '@/shared/page-switch';

export const metadata: Metadata = { title: 'Guides' };

export default function GuidesPage() {
  return (
    <main id="main" className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
      <h1 className="text-6xl font-bold">Guides</h1>
      <PageSwitch of="guides" here="/learn" />
      <p className="mt-6 text-lg text-muted">
        In study order. Each topic only relies on the ones above it. To find the right approach for
        a problem, see{' '}
        <Link href="/learn/patterns" className="text-accent underline underline-offset-4">
          all patterns
        </Link>
        . To look up a word, see the{' '}
        <Link href="/learn/glossary" className="text-accent underline underline-offset-4">
          glossary
        </Link>
        .{' '}
        <span className="visitor:hidden">
          What you highlight and write is in{' '}
          <Link href="/learn/notes" className="text-accent underline underline-offset-4">
            your notes
          </Link>
          .
        </span>
      </p>
      <Kerb seed={11} lamp plants={[{ x: 120, kind: 'flowers' }]} />
      <TopicList parts={curriculum} />
    </main>
  );
}
