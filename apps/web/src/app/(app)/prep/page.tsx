import { curriculum, type Part, practice, systemDesign } from '@lt/content';
import type { Metadata } from 'next';
import { getHomeChapters } from '@/features/home/chapters';
import { Home } from '@/features/home/home';
import { Landing } from '@/features/landing/landing';
import { getProblems } from '@/features/problems/bank';
import { getQuestionRefs } from '@/features/review/questions';

export const metadata: Metadata = {
  title: 'Prep',
  description:
    'Learn the patterns behind coding interviews from zero: short guides, walkthroughs you can step through, and reviews that help you keep them.',
};

const topicsOf = (parts: Part[]) =>
  parts.flatMap((part) =>
    part.topics.map(({ slug, title, short, arabic }) => ({ slug, title, short, arabic })),
  );

/**
 * Prep's home. The page is built once for everyone, so both are in it: visitors see the rain question,
 * people who are signed in see their house. `data-visitor` is set before anything is drawn, so neither
 * shows by mistake.
 */
export default function PrepPage() {
  const titles = new Map(getProblems().map((p) => [p.slug, p.title]));
  return (
    <main id="main">
      <div className="hidden visitor:block">
        <Landing />
      </div>
      <div className="visitor:hidden">
        <Home
          tracks={[
            { topics: topicsOf(curriculum), map: { href: '/roadmap', name: 'Open the roadmap' } },
            { topics: topicsOf(systemDesign), map: { href: '/design', name: 'See system design' } },
          ]}
          chapters={getHomeChapters()}
          questions={getQuestionRefs()}
          problems={practice.flatMap(({ topic, stages }) =>
            stages.flatMap((stage) =>
              stage.problems
                .filter((p) => p.must)
                .map(({ slug }) => ({ slug, topic, title: titles.get(slug) ?? slug })),
            ),
          )}
        />
      </div>
    </main>
  );
}
