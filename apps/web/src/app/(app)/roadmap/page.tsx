import { curriculum } from '@lt/content';
import type { Metadata } from 'next';
import { getPlacedProblems } from '@/features/problems/bank';
import { Roadmap } from '@/features/roadmap/roadmap';
import { getWrittenChapters } from '@/shared/guides';
import '@/features/roadmap/roadmap.css';

export const metadata: Metadata = { title: 'Roadmap' };

export default function RoadmapPage() {
  return (
    <main id="main" className="mx-auto max-w-[85rem] px-5 pt-8 pb-20 sm:px-12">
      <Roadmap
        topics={curriculum.flatMap((part) =>
          part.topics.map(({ arabic, ...topic }) => ({ ...topic, part: part.title })),
        )}
        chapters={getWrittenChapters()}
        problems={getPlacedProblems()}
      />
    </main>
  );
}
