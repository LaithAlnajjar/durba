import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHints, getNotes, getProblems, getTopic, getTopicName } from '@/features/problems/bank';
import { Hints } from '@/features/problems/hints';
import { Markdown } from '@/features/problems/markdown';
import { MyNotes, MyTries, StarButton } from '@/features/problems/my-progress';
import { RandomNext, RandomPlace } from '@/features/problems/random-step';
import { Task } from '@/features/problems/task';
import { TaughtIn } from '@/features/problems/taught-in';
import { leetcodeUrl } from '@/shared/problems/links';
import { Sign, streetArabic } from '@/shared/sign';

type Props = PageProps<'/problems/random/[slug]'>;

export const dynamicParams = false;

const findProblem = (slug: string) =>
  getProblems().find((p) => p.slug === slug && !p.lists.includes('coreSkills'));

export function generateStaticParams() {
  return getProblems().flatMap(({ slug }) => (findProblem(slug) ? [{ slug }] : []));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findProblem((await params).slug)?.title };
}

/** A problem without anything that gives its approach away, until you ask for it. */
export default async function RandomProblemPage({ params }: Props) {
  const { slug } = await params;
  const problem = findProblem(slug);
  if (!problem) notFound();
  const hints = getHints(slug);

  return (
    <main id="main" className="mx-auto max-w-[42.5rem] px-5 py-12 sm:py-16">
      <RandomPlace slug={slug} />
      <div className="mt-4 flex items-start gap-3">
        <h1 className="text-5xl font-bold sm:text-6xl">{problem.title}</h1>
        <StarButton slug={slug} />
      </div>
      <p className="mt-3 text-muted">
        {[
          problem.difficulty,
          problem.number && `LeetCode ${problem.number}`,
          problem.premium && 'Needs LeetCode Premium',
        ]
          .filter(Boolean)
          .join(' · ')}
      </p>
      <Task slug={slug} />
      <p className="mt-8">
        <a href={leetcodeUrl(slug)} className="main-button" target="_blank" rel="noreferrer">
          Open on LeetCode
        </a>
      </p>

      <section className="mt-14">
        <h2 className="mb-4 text-3xl">Stuck?</h2>
        {hints && (
          <Hints
            complexity={hints.complexity && <Markdown source={hints.complexity} />}
            hints={hints.hints.map((h) => <Markdown key={h} source={h} />)}
          />
        )}
        {/* The key closes it again on the next problem. */}
        <details key={slug} className="reveal mt-6">
          <summary>Show the topic, the solutions and my notes</summary>
          <div className="grid gap-6">
            <p className="text-xl">
              <Sign arabic={streetArabic(getTopic(slug)?.arabic)}>{getTopicName(slug)}</Sign>
            </p>
            <TaughtIn guides={getNotes(slug).taughtIn} />
            <p>
              <Link href={`/problems/${slug}`} className="text-accent underline underline-offset-4">
                Solutions and everything else about it
              </Link>
            </p>
            <div className="my-progress">
              <MyNotes slug={slug} />
            </div>
          </div>
        </details>
      </section>

      <section className="my-progress mt-14" aria-label="My progress">
        <MyTries slug={slug} />
      </section>
      <div className="mt-8">
        <RandomNext slug={slug} />
      </div>
    </main>
  );
}
