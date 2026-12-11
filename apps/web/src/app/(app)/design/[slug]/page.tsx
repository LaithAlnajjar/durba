import { findTopic, phases, totalMinutes } from '@lt/content';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Attempt } from '@/features/design/attempt';
import { PlainBody } from '@/features/reader/mdx';
import { kindNames } from '@/shared/design/kinds';
import { getDesigns } from '@/shared/designs';

type Props = PageProps<'/design/[slug]'>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getDesigns().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: getDesigns().find((d) => d.slug === slug)?.title };
}

export default async function DesignPage({ params }: Props) {
  const { slug } = await params;
  const designs = getDesigns();
  const design = designs.find((d) => d.slug === slug);
  if (!design) notFound();
  const { title, kind, prompt, answers, uses, stages, status } = design;
  const next = designs[designs.indexOf(design) + 1];

  return (
    <main id="main" className="mx-auto max-w-[42.5rem] px-5 py-12 sm:py-16">
      <Link
        href="/design"
        className="font-display text-xl font-semibold text-muted hover:text-heading"
      >
        System design
      </Link>
      <h1 className="mt-4 text-5xl font-bold sm:text-6xl">{title}</h1>
      <p className="mt-3 text-muted">
        {kindNames[kind]} · {totalMinutes(phases[kind])} minutes
        {status === 'draft' && ' · Draft'}
      </p>
      <p className="prose mt-8">{prompt}</p>
      {uses.length > 0 && (
        <p className="mt-8">
          <span className="text-muted">Read first: </span>
          {uses.map((topic, i) => (
            <span key={topic}>
              {i > 0 && ', '}
              <Link href={`/learn/${topic}`} className="text-accent underline underline-offset-4">
                {findTopic(topic)?.title}
              </Link>
            </span>
          ))}
        </p>
      )}
      <Attempt key={slug} slug={slug} kind={kind}>
        <section className="mt-14">
          <h2 className="mb-2 text-3xl">Ask the interviewer</h2>
          <p className="mb-4 text-muted">
            Decide what you would ask, then open the answers. Not every question here needs asking.
          </p>
          {answers.map(({ ask, answer }) => (
            <details key={ask} className="reveal">
              <summary>{ask}</summary>
              <div className="prose prose-small">
                <p>{answer}</p>
              </div>
            </details>
          ))}
        </section>
        <section className="mt-14">
          <h2 className="mb-2 text-3xl">A worked design</h2>
          <p className="mb-4 text-muted">
            One good answer, stage by stage. If you’re stuck, open only the stage you’re on.
          </p>
          {stages.map((stage, i) => (
            <details key={stage.title} className="reveal">
              <summary>
                {i + 1}. {stage.title}
              </summary>
              <div className="prose prose-small">
                <PlainBody source={stage.body} />
              </div>
            </details>
          ))}
        </section>
      </Attempt>
      {next && (
        <nav aria-label="Next design" className="mt-20 text-right">
          <Link
            href={next.href}
            className="font-display text-2xl/tight font-semibold text-heading hover:text-accent"
          >
            <span className="block text-lg text-muted">Next</span>
            {next.title}
          </Link>
        </nav>
      )}
    </main>
  );
}
