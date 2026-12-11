import { topics } from '@lt/content';
import type { Metadata } from 'next';
import { getDescribedProblems, getPlacedProblems } from '@/features/problems/bank';
import { Markdown } from '@/features/problems/markdown';
import { getReviewCards } from '@/features/review/questions';
import { Review } from '@/features/review/review';
import { getWrittenChapters } from '@/shared/guides';

export const metadata: Metadata = { title: 'Review' };

export default function ReviewPage() {
  return (
    <main id="main" className="mx-auto max-w-[42.5rem] px-5 py-14 sm:py-20">
      <h1 className="text-6xl font-bold">Review</h1>
      <Review
        cards={getReviewCards()}
        chapters={getWrittenChapters()}
        problems={getPlacedProblems()}
        described={getDescribedProblems().map(({ summary, ...p }) => ({
          ...p,
          description: <Markdown source={summary} />,
        }))}
        topicNames={Object.fromEntries(topics.map((t) => [t.slug, t.title]))}
      />
    </main>
  );
}
