import { phases, systemDesign, totalMinutes } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { LastTry } from '@/features/design/last-try';
import { TriedWindow } from '@/features/design/tried-window';
import { Kerb } from '@/features/reader/kerb';
import { TopicList } from '@/features/reader/topic-list';
import { kindNames } from '@/shared/design/kinds';
import { getDesigns } from '@/shared/designs';
import { PageSwitch } from '@/shared/page-switch';
import { Sign } from '@/shared/sign';

export const metadata: Metadata = { title: 'System design' };

export default function SystemDesignPage() {
  return (
    <main id="main" className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
      <h1 className="text-6xl font-bold">Guides</h1>
      <PageSwitch of="guides" here="/design" />
      <p className="mt-6 text-lg text-muted">
        Read a topic, then try a design against the clock. Start with{' '}
        <Link href="/learn/design-interview" className="text-accent underline underline-offset-4">
          the design interview
        </Link>
        , so you know what you are practising for.
      </p>
      <Kerb seed={23} lamp plants={[{ x: 120, kind: 'olive' }]} />
      <section className="mt-16">
        <h2 className="mb-3 text-2xl">
          <Sign arabic="التدريب">Practice</Sign>
        </h2>
        <ol className="divide-y divide-line">
          {getDesigns().map(({ slug, href, title, kind, summary }) => (
            <li key={slug}>
              <Link
                href={href}
                className="group grid items-baseline gap-x-6 gap-y-0.5 py-3.5 sm:grid-cols-[minmax(0,17rem)_1fr_auto]"
              >
                <span className="flex items-baseline gap-2.5 font-display text-[1.375rem]/tight font-semibold text-heading group-hover:text-accent">
                  <TriedWindow slug={slug} />
                  {title}
                </span>
                <span className="text-muted">
                  {summary} <LastTry slug={slug} kind={kind} />
                </span>
                <span className="text-sm text-muted">
                  {kindNames[kind]}, {totalMinutes(phases[kind])} min
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
      <TopicList parts={systemDesign} />
    </main>
  );
}
