import { curriculum, practice } from '@lt/content';
import type { Metadata } from 'next';
import { getProblems } from '@/features/problems/bank';
import { Town } from '@/features/town/town';
import { getChapters } from '@/shared/guides';
import { mainSections } from '@/shared/sections';

export const metadata: Metadata = { title: { absolute: 'Durba' } };

export default function HomePage() {
  const titles = new Map(getProblems().map((p) => [p.slug, p.title]));
  return (
    <Town
      parts={curriculum.map(({ title, topics }) => ({
        title,
        topics: topics.map(({ summary, ...topic }) => topic),
      }))}
      chapters={getChapters().map(({ topic, slug, title, href, body }) => ({
        topic,
        slug,
        title,
        href,
        sections: mainSections(body),
      }))}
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
