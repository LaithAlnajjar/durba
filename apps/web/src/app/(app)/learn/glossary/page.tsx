import { glossary } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Kerb } from '@/features/reader/kerb';
import { getChapters } from '@/shared/guides';

export const metadata: Metadata = { title: 'Glossary' };

export default function GlossaryPage() {
  const titles = new Map(getChapters().map((c) => [c.href, c.title]));
  return (
    <main id="main" className="mx-auto max-w-[42.5rem] px-5 py-14 sm:py-20">
      <Link
        href="/learn"
        className="font-display text-xl font-semibold text-muted hover:text-heading"
      >
        All guides
      </Link>
      <h1 className="mt-4 text-6xl font-bold">Glossary</h1>
      <p className="mt-3 text-lg text-muted">Words that come back in many guides.</p>
      <Kerb
        seed={67}
        plants={[
          { x: 40, kind: 'olive' },
          { x: 84, kind: 'flowers' },
        ]}
      />
      <dl className="mt-6 divide-y divide-line">
        {glossary.map(({ word, meaning, href }) => (
          <div key={word} className="py-4">
            <dt className="font-display text-2xl/tight font-semibold text-heading">{word}</dt>
            <dd className="mt-1">
              {meaning}{' '}
              <Link href={href} className="text-accent underline underline-offset-4">
                {titles.get(href)}
              </Link>
            </dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
