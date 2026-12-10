import Link from 'next/link';
import { getChapters } from '@/features/curriculum/guides';
import { ContinueReading } from '@/features/reader/last-read';

export default function HomePage() {
  const chapters = getChapters().map(({ href, title }) => ({ href, title }));
  return (
    <main id="main" className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="mb-8 font-serif text-4xl font-semibold">Interview prep</h1>
      <ContinueReading chapters={chapters} />
      <Link
        href="/learn"
        className="mt-6 inline-block text-accent underline-offset-4 hover:underline"
      >
        See all guides
      </Link>
    </main>
  );
}
