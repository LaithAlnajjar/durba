import type { Metadata } from 'next';
import { getProblems } from '@/features/problems/bank';
import { RandomStart } from '@/features/problems/random-start';
import { PageSwitch } from '@/shared/page-switch';

export const metadata: Metadata = { title: 'Problems in random order' };

export default function RandomPage() {
  // A Core Skill is named after what you build, so there is nothing to work out.
  const problems = getProblems().filter((p) => !p.lists.includes('coreSkills'));
  return (
    <main id="main" className="mx-auto max-w-4xl px-5 py-14 sm:py-20">
      <h1 className="text-6xl font-bold">Problems</h1>
      <PageSwitch of="problems" here="/problems/random" />
      <p className="mt-6 mb-10 max-w-[42.5rem] text-lg text-muted">
        Solve a list in random order. A problem’s topic stays hidden until you ask for it, so you
        have to work out the technique yourself, as in an interview.
      </p>
      <RandomStart problems={problems.map(({ slug, lists }) => ({ slug, lists }))} />
    </main>
  );
}
