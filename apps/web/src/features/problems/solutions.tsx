import type { ReactNode } from 'react';
import { CodePair } from '@/shared/code-pair';
import { Visualizer } from '@/shared/visualizer/visualizer';
import { getArticle, getNotes, getOwnProblem } from './bank';
import { Markdown } from './markdown';

type Approach = NonNullable<ReturnType<typeof getArticle>>['approaches'][number];

/** Every way to solve a problem, each closed until you open it. */
export function Solutions({ slug }: { slug: string }) {
  const article = getArticle(slug);
  if (!article) return null;
  const { visualizer } = getNotes(slug);
  const { prerequisites, approaches, pitfalls } = article;

  return (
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
      {prerequisites && (
        <Reveal title="What you need to know first">
          <Markdown source={prerequisites.replace(/^Before attempting[^\n]*\n/, '')} />
        </Reveal>
      )}
      {approaches.map((approach, i) => (
        <Reveal
          key={approach.title}
          title={approaches.length > 1 ? `${i + 1}. ${approach.title}` : approach.title}
        >
          <ApproachBody approach={approach} />
        </Reveal>
      ))}
      {pitfalls && (
        <Reveal title="Common mistakes">
          <Markdown source={pitfalls} />
        </Reveal>
      )}
      {!getOwnProblem(slug) && (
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
  );
}

function Reveal({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="reveal">
      <summary>{title}</summary>
      <div className="prose prose-small">{children}</div>
    </details>
  );
}

function ApproachBody({ approach }: { approach: Approach }) {
  const { intuition, algorithm, code, complexity } = approach;
  return (
    <>
      <Markdown source={intuition} />
      {algorithm && (
        <>
          <h3>Steps</h3>
          <Markdown source={algorithm} />
        </>
      )}
      <CodePair java={code.some((c) => c.language === 'java')}>
        <Markdown source={code.map((c) => `\`\`\`${c.language}\n${c.code}\n\`\`\``).join('\n\n')} />
      </CodePair>
      {complexity && (
        <>
          <h3>Cost</h3>
          <Markdown source={complexity} />
        </>
      )}
    </>
  );
}
