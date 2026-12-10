import type { Metadata } from 'next';
import {
  getProblemsInStudyOrder,
  getTopicName,
  slugsWithVisualizer,
} from '@/features/problems/bank';
import { ProblemList } from '@/features/problems/problem-list';

export const metadata: Metadata = { title: 'Problems' };

export default function ProblemsPage() {
  const walkthroughs = slugsWithVisualizer();
  const problems = getProblemsInStudyOrder().map(({ premium, pattern, ...p }) => ({
    ...p,
    topic: getTopicName(p.slug),
    leetcode: !p.lists.includes('coreSkills'),
    hasVisualizer: walkthroughs.has(p.slug),
  }));
  return (
    <main id="main" className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
      <h1 className="mb-8 text-6xl font-bold">Problems</h1>
      <ProblemList problems={problems} />
    </main>
  );
}
