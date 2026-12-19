import { findTopic } from '@lt/content';
import { readMarkers } from '@lt/viz';
import { algorithms } from '@lt/viz/algorithms';
import Link from 'next/link';
import { CodeBlock } from '@/shared/code-block';
import { CodePair } from '@/shared/code-pair';
import { CompiledText } from '@/shared/compile-mdx';
import { getChapters } from '@/shared/guides';
import { Sign } from '@/shared/sign';
import { Rain } from './rain';
import { WAITS } from './roofs';
import { Hint, LandingFooter, OneRoof, Visit } from './scenes';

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

/** Prep's front page for visitors. The whole page follows one problem: the rain between the roofs. */
export function Landing() {
  const start = getChapters()[0]?.href ?? '/learn';
  return (
    <>
      <div className="landing">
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
          <div className="landing-solution">
            <Solution />
            <Hint />
          </div>
        </section>

        <section>
          <h2>Then it comes back, so you keep it</h2>
          <p>
            Durba asks you again after a few days. Each time you still know it, the wait gets
            longer.
          </p>
          <ol className="landing-waits">
            <Visit wait={WAITS[0]} lit={1} when="Today" what="You solve it." />
            <Visit
              wait={WAITS[1]}
              lit={2}
              when={`${WAITS[0]} days later`}
              what="You still know it."
            />
            <Visit wait={WAITS[2]} lit={3} when={`${WAITS[1]} days after that`} what="Again." />
            <Visit lit={4} when={`${WAITS[2]} days after that`} what="It’s yours." />
          </ol>
        </section>

        <section>
          <h2 className="landing-also">That was two pointers. There’s also</h2>
          <ul className="landing-topics">
            {NAMED.map((topic) => (
              <TopicName key={topic.slug} {...topic} />
            ))}
            <li>
              <Link href="/design">
                <Sign arabic="تصميم الأنظمة">System design</Sign>
              </Link>
            </li>
          </ul>
          <p className="landing-more">
            And more on <Link href="/roadmap">the roadmap</Link>, each with problems to practise.
          </p>
          <Link href={start} className="main-button">
            Start learning
          </Link>
        </section>
      </div>
      <LandingFooter start={start} />
    </>
  );
}

function TopicName({ slug, name }: { slug: string; name?: string }) {
  const topic = findTopic(slug);
  if (!topic) throw new Error(`The landing page names "${slug}", which isn't a topic`);
  return (
    <li>
      <Link href={`/learn/${slug}`}>
        <Sign arabic={topic.arabic}>{name ?? topic.short ?? topic.title}</Sign>
      </Link>
    </li>
  );
}

/** The same code the guide steps through, so the page can't show something that doesn't run. */
function Solution() {
  const rain = algorithms['trap-rain'];
  if (!rain) throw new Error('The walkthrough on the landing page is gone');
  return (
    <CodePair ask={false}>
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
