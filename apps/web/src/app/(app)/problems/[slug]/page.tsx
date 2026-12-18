import { namesOfLists } from '@lt/content/lists';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getHints,
  getNotes,
  getProblems,
  getProblemsInStudyOrder,
  getReason,
  getTopic,
  getTopicName,
} from '@/features/problems/bank';
import { Hints } from '@/features/problems/hints';
import { Markdown } from '@/features/problems/markdown';
import { MoreInTopic } from '@/features/problems/more-in-topic';
import { MyLists } from '@/features/problems/my-lists';
import { MyNotes, MyTries, StarButton } from '@/features/problems/my-progress';
import { Reason } from '@/features/problems/reason';
import { Solutions } from '@/features/problems/solutions';
import { Task } from '@/features/problems/task';
import { TaughtIn } from '@/features/problems/taught-in';
import { leetcodeUrl, youtubeUrl } from '@/shared/problems/links';
import { Sign, streetArabic } from '@/shared/sign';

type Props = PageProps<'/problems/[slug]'>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getProblems().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: getProblems().find((p) => p.slug === slug)?.title };
}

export default async function ProblemPage({ params }: Props) {
  const { slug } = await params;
  const problem = getProblems().find((p) => p.slug === slug);
  if (!problem) notFound();
  const hints = getHints(slug);
  const { taughtIn } = getNotes(slug);
  const topic = getTopicName(slug);
  const topicArabic = getTopic(slug)?.arabic;
  const related = getProblemsInStudyOrder().filter((p) => getTopicName(p.slug) === topic);
  const position = related.indexOf(problem);
  const isCoreSkill = problem.lists.includes('coreSkills');

  return (
    <main id="main" className="mx-auto max-w-[42.5rem] px-5 py-12 sm:py-16">
      <p className="text-xl">
        <Sign arabic={streetArabic(topicArabic)}>{topic}</Sign>
      </p>
      <div className="mt-4 flex items-start gap-3">
        <h1 className="text-5xl font-bold sm:text-6xl">{problem.title}</h1>
        <StarButton slug={slug} />
      </div>
      <p className="mt-3 text-muted">
        {[
          problem.difficulty,
          problem.number && `LeetCode ${problem.number}`,
          ...namesOfLists(problem.lists),
          problem.premium && 'Needs LeetCode Premium',
        ]
          .filter(Boolean)
          .join(' · ')}
      </p>

      <Task slug={slug} />

      <p className="mt-8 flex flex-wrap gap-3">
        {!isCoreSkill && (
          <a href={leetcodeUrl(slug)} className="main-button" target="_blank" rel="noreferrer">
            Open on LeetCode
          </a>
        )}
        {problem.video && (
          <a
            href={youtubeUrl(problem.video)}
            className="quiet-button"
            target="_blank"
            rel="noreferrer"
          >
            NeetCode video
          </a>
        )}
      </p>

      <div className="mt-8">
        <TaughtIn guides={taughtIn} />
      </div>

      <Reason slug={slug} {...getReason(slug)} />

      <section className="my-progress mt-12" aria-label="My progress">
        <MyTries slug={slug} />
        <MyNotes slug={slug} />
        <MyLists slug={slug} />
      </section>

      {hints && (
        <section className="mt-14">
          <h2 className="mb-4 text-3xl">Stuck?</h2>
          <Hints
            complexity={hints.complexity && <Markdown source={hints.complexity} />}
            hints={hints.hints.map((h) => <Markdown key={h} source={h} />)}
          />
        </section>
      )}

      <Solutions slug={slug} />

      <MoreInTopic
        topic={topic}
        here={slug}
        problems={related
          .slice(Math.max(0, position - 2), position + 5)
          .map(({ slug, title, difficulty }) => ({ slug, title, difficulty }))}
      />
    </main>
  );
}
