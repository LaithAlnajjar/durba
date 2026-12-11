import { namesOfLists } from '@lt/content/lists';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getArticle,
  getHints,
  getNotes,
  getOwnProblem,
  getProblems,
  getProblemsInStudyOrder,
  getReason,
  getTopicName,
} from '@/features/problems/bank';
import { Hints } from '@/features/problems/hints';
import { Markdown } from '@/features/problems/markdown';
import { MyNotes, MyTries, StarButton } from '@/features/problems/my-progress';
import { Reason } from '@/features/problems/reason';
import { Task } from '@/features/problems/task';
import { TaughtIn } from '@/features/problems/taught-in';
import { LanguageSwitch } from '@/shared/language-switch';
import { leetcodeUrl, youtubeUrl } from '@/shared/problems/links';
import { Sign } from '@/shared/sign';
import { Visualizer } from '@/shared/visualizer/visualizer';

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
  const article = getArticle(slug);
  const { visualizer, taughtIn } = getNotes(slug);
  const topic = getTopicName(slug);
  const related = getProblemsInStudyOrder().filter((p) => getTopicName(p.slug) === topic);
  const position = related.indexOf(problem);
  const isCoreSkill = problem.lists.includes('coreSkills');

  return (
    <main id="main" className="mx-auto max-w-[42.5rem] px-5 py-12 sm:py-16">
      <p className="text-xl">
        <Sign>{topic}</Sign>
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

      {article && (
        <section className="mt-14">
          <h2 className="mb-4 text-3xl">Solutions</h2>
          {visualizer && (
            <details className="reveal">
              <summary>Walk through the best approach</summary>
              <div>
                <Visualizer algo={visualizer} />
              </div>
            </details>
          )}
          {article.prerequisites && (
            <details className="reveal">
              <summary>What you need to know first</summary>
              <div className="prose prose-small">
                <Markdown
                  source={article.prerequisites.replace(/^Before attempting[^\n]*\n/, '')}
                />
              </div>
            </details>
          )}
          {article.approaches.map((approach, i) => (
            <details key={approach.title} className="reveal">
              <summary>
                {article.approaches.length > 1 && `${i + 1}. `}
                {approach.title}
              </summary>
              <div className="prose prose-small">
                <Markdown source={approach.intuition} />
                {approach.algorithm && (
                  <>
                    <h3>Steps</h3>
                    <Markdown source={approach.algorithm} />
                  </>
                )}
                <div className="code-pair">
                  <LanguageSwitch java={approach.code.some((c) => c.language === 'java')} />
                  <div className="code-pair-body">
                    <Markdown
                      source={approach.code
                        .map(({ language, code }) => `\`\`\`${language}\n${code}\n\`\`\``)
                        .join('\n\n')}
                    />
                  </div>
                </div>
                {approach.complexity && (
                  <>
                    <h3>Cost</h3>
                    <Markdown source={approach.complexity} />
                  </>
                )}
              </div>
            </details>
          ))}
          {article.pitfalls && (
            <details className="reveal">
              <summary>Common mistakes</summary>
              <div className="prose prose-small">
                <Markdown source={article.pitfalls} />
              </div>
            </details>
          )}
          {getOwnProblem(slug) ? null : (
            <p className="mt-6 text-sm text-muted">
              Hints and solutions from{' '}
              <a
                href="https://github.com/neetcode-gh/leetcode"
                className="underline underline-offset-2"
              >
                neetcode-gh/leetcode
              </a>{' '}
              (MIT, © 2022 neetcode-gh).
            </p>
          )}
        </section>
      )}

      <nav aria-label={`More ${topic}`} className="mt-20">
        <h2 className="mb-2 text-2xl">More {topic}</h2>
        <ul className="divide-y divide-line">
          {related.slice(Math.max(0, position - 2), position + 5).map((p) => (
            <li key={p.slug}>
              <Link
                href={`/problems/${p.slug}`}
                aria-current={p === problem ? 'page' : undefined}
                className="flex justify-between gap-4 py-2.5 font-display text-xl font-semibold text-muted hover:text-heading aria-[current=page]:text-heading"
              >
                {p.title}
                <span className="font-normal">{p.difficulty}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
