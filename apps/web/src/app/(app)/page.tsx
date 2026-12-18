import { curriculum, type Part, practice, systemDesign } from '@lt/content';
import type { Metadata } from 'next';
import { getHomeChapters } from '@/features/home/chapters';
import { Home } from '@/features/home/home';
import { getProblems } from '@/features/problems/bank';
import { getQuestionRefs } from '@/features/review/questions';

export const metadata: Metadata = { title: { absolute: 'Durba' } };

const topicsOf = (parts: Part[]) =>
  parts.flatMap((part) =>
    part.topics.map(({ slug, title, short, arabic }) => ({ slug, title, short, arabic })),
  );

export default function HomePage() {
  const titles = new Map(getProblems().map((p) => [p.slug, p.title]));
  return (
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
  );
}
