import { curriculum, practice, topics } from '@lt/content';
import type { Metadata } from 'next';
import { getProblems } from '@/features/problems/bank';
import { getQuestionRefs } from '@/features/review/questions';
import { Town } from '@/features/town/town';
import { getWrittenChapters } from '@/shared/guides';

export const metadata: Metadata = { title: { absolute: 'Durba' } };

export default function HomePage() {
  const titles = new Map(getProblems().map((p) => [p.slug, p.title]));
  return (
    <Town
      parts={curriculum.map(({ title, topics }) => ({
        title,
        topics: topics.map(({ summary, ...topic }) => topic),
      }))}
      topics={topics.map(({ summary, ...topic }) => topic)}
      chapters={getWrittenChapters()}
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
