import { topics } from '@lt/content';
import type { Metadata } from 'next';
import {
  getAsked,
  getProblemsInStudyOrder,
  getTopicName,
  slugsWithVisualizer,
} from '@/features/problems/bank';
import { ProblemList } from '@/features/problems/problem-list';
import { ProblemsHead } from '@/features/problems/town-bits';

export const metadata: Metadata = { title: 'Problems' };

export default function ProblemsPage() {
  const walkthroughs = slugsWithVisualizer();
  const problems = getProblemsInStudyOrder().map(({ premium, pattern, ...p }) => ({
    ...p,
    topic: getTopicName(p.slug),
    leetcode: !p.lists.includes('coreSkills'),
    hasVisualizer: walkthroughs.has(p.slug),
    askedAt: getAsked().get(p.slug)?.companies ?? [],
  }));
  const topicArabic = Object.fromEntries(topics.map((t) => [t.title, t.arabic]));
  return (
    <main id="main" className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
      <ProblemsHead here="/problems" />
      <div className="mt-8">
        <ProblemList problems={problems} topicArabic={topicArabic} />
      </div>
    </main>
  );
}
