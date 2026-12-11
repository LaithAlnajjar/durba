import { findTopic } from '@lt/content';
import { readMarkers } from '@lt/viz';
import { algorithms } from '@lt/viz/algorithms';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { CodeBlock } from '@/shared/code-block';
import { CodePair } from '@/shared/code-pair';
import { CompiledText } from '@/shared/compile-mdx';
import { getChapters } from '@/shared/guides';
import { ThemeToggle } from '@/shared/theme-toggle';
import { Rain } from './rain';
import { WAITS } from './roofs';

/** Topics named on the page, some by a plainer name. Not all of them: the roadmap has the rest. */
const NAMED: { slug: string; name?: string }[] = [
  { slug: 'arrays-strings' },
  { slug: 'hashing' },
  { slug: 'sliding-window' },
  { slug: 'prefix-sums' },
  { slug: 'binary-search' },
  { slug: 'stacks-queues' },
  { slug: 'linked-lists' },
  { slug: 'intervals' },
  { slug: 'recursion' },
  { slug: 'binary-trees' },
  { slug: 'heaps' },
  { slug: 'tries' },
  { slug: 'backtracking' },
  { slug: 'graph-traversal', name: 'Graphs' },
  { slug: 'union-find' },
  { slug: 'shortest-paths' },
  { slug: 'greedy' },
  { slug: 'dp-foundations', name: 'Dynamic programming' },
  { slug: 'bits' },
];

/** What visitors see first. The whole page follows one problem: the rain between the roofs. */
export function Landing() {
  const first = getChapters()[0]?.href ?? '/learn';
  // Reading needs an account for now (REQUIREMENTS.md §4.10).
  const start = `/register?next=${encodeURIComponent(first)}`;
  return (
    <>
      <header className="landing-header">
        <Link href="/" className="font-bold text-3xl text-heading">
          Durba
        </Link>
        <nav aria-label="Main">
          <Link href="/learn">Guides</Link>
          <Link href="/roadmap">Roadmap</Link>
          <Link href="/problems">Problems</Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle />
          <Link href="/login">Sign in</Link>
        </div>
      </header>
      <main id="main" className="landing">
        <Rain>
          <h1>How much rain stays on the roofs?</h1>
          <p>
            It’s a real interview question, rated hard. Durba teaches you the patterns that make
            questions like this one manageable, starting from zero.
          </p>
          <Link href={start} className="main-button">
            Start learning
          </Link>
        </Rain>

        <section className="landing-pair">
          <OneRoof />
          <div>
            <h2>First you see why it works</h2>
            <p>
              Forget the puddles and look at one roof. The water above it rises to the lower of the
              two tallest walls, left and right. Here that’s 3. The roof is 1 high, so 2 stay.
            </p>
            <p>Every guide starts like this: with a problem you can picture, not with code.</p>
          </div>
        </section>

        <section className="landing-pair landing-code">
          <div>
            <h2>Then you write it yourself</h2>
            <p>
              You solve the problem on LeetCode. If you get stuck, Durba gives you one hint at a
              time, and afterwards a solution in Python or TypeScript.
            </p>
          </div>
          <Solution />
        </section>

        <section>
          <h2>Then it comes back, so you keep it</h2>
          <p>
            Durba asks you again after a few days. Each time you still know it, the wait gets
            longer.
          </p>
          <ol className="landing-waits">
            <Visit wait={WAITS[0]} when="Today" what="You solve it." />
            <Visit wait={WAITS[1]} when={`${WAITS[0]} days later`} what="You still know it." />
            <Visit wait={WAITS[2]} when={`${WAITS[1]} days after that`} what="Again." />
            <Visit when={`${WAITS[2]} days after that`} what="It’s yours." />
          </ol>
        </section>

        <section>
          <h2 className="landing-also">That was two pointers. There’s also</h2>
          <p className="landing-topics">
            {NAMED.map((topic) => (
              <TopicName key={topic.slug} {...topic} />
            ))}
            <Link href="/design">System design</Link>.
          </p>
          <Link href={start} className="main-button">
            Start learning
          </Link>
        </section>
      </main>
      <footer className="landing-footer">
        Durba, from the Arabic{' '}
        <span lang="ar" dir="rtl">
          دُرْبَة
        </span>
        : skill that comes from doing something again and again.
      </footer>
    </>
  );
}

function TopicName({ slug, name }: { slug: string; name?: string }) {
  const topic = findTopic(slug);
  if (!topic) throw new Error(`The landing page names "${slug}", which isn't a topic`);
  return (
    <>
      <Link href={`/learn/${slug}`}>{name ?? topic.short ?? topic.title}</Link>,{' '}
    </>
  );
}

function OneRoof() {
  return (
    <div
      className="one-roof"
      role="img"
      aria-label="A roof of height 1, between walls of height 3 and 4, holds 2 units of water"
    >
      <span style={{ '--height': 3, '--wall': 'var(--wall-4)' } as CSSProperties}>3</span>
      <span style={{ '--height': 1, '--wall': 'var(--wall-5)' } as CSSProperties}>
        <b>2</b>1
      </span>
      <span style={{ '--height': 4, '--wall': 'var(--wall-2)' } as CSSProperties}>4</span>
    </div>
  );
}

/** The same code the guide steps through, so the page can't show something that doesn't run. */
function Solution() {
  const rain = algorithms['trap-rain'];
  if (!rain) throw new Error('The walkthrough on the landing page is gone');
  return (
    <CodePair>
      <CompiledText
        source={`\`\`\`python\n${readMarkers(rain.python).code}\n\`\`\``}
        format="md"
        components={{ pre: CodeBlock }}
      />
      <CompiledText
        source={`\`\`\`typescript\n${readMarkers(rain.typescript).code}\n\`\`\``}
        format="md"
        components={{ pre: CodeBlock }}
      />
    </CodePair>
  );
}

/** A lit window. The space after it grows with the wait. */
function Visit({ when, what, wait = 0 }: { when: string; what: string; wait?: number }) {
  return (
    <li style={{ '--wait': wait } as CSSProperties}>
      <svg viewBox="0 0 26 36" aria-hidden="true">
        <path d="M0 36V13a13 13 0 0 1 26 0v23z" fill="var(--read)" />
        <path d="M13 36V0M0 13.5h26" stroke="var(--page)" strokeWidth="1.2" />
      </svg>
      <div>
        <strong>{when}</strong>
        <span>{what}</span>
      </div>
    </li>
  );
}
