import type { Metadata } from 'next';
import {
  getAsked,
  getProblemsInStudyOrder,
  getTopicName,
  slugsWithVisualizer,
} from '@/features/problems/bank';
import { ProblemList } from '@/features/problems/problem-list';
import { PageSwitch } from '@/shared/page-switch';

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
  return (
    <main id="main" className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
      <h1 className="text-6xl font-bold">Problems</h1>
      <PageSwitch of="problems" here="/problems" />
      <div className="mt-8">
        <ProblemList problems={problems} />
      </div>
    </main>
  );
}
