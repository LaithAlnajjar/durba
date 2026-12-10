import Link from 'next/link';
import { getChapters } from '@/features/curriculum/guides';
import { ContinueReading } from '@/features/reader/last-read';

export default function HomePage() {
  const chapters = getChapters().map(({ href, title }) => ({ href, title }));
  return (
    <main id="main" className="mx-auto max-w-[42.5rem] px-5 py-16 sm:py-24">
      <h1 className="mb-8 text-6xl font-bold">Interview prep</h1>
      <ContinueReading chapters={chapters} />
      <Link
        href="/learn"
        className="mt-6 inline-block font-display text-xl font-semibold text-accent underline-offset-4 hover:underline"
      >
        See all guides
      </Link>
    </main>
  );
}
