import type { Metadata } from 'next';
import Link from 'next/link';
import { AllNotes } from '@/features/reader/all-notes';
import { getChapters } from '@/shared/guides';

export const metadata: Metadata = { title: 'Your notes' };

export default function NotesPage() {
  return (
    <main id="main" className="mx-auto max-w-[42.5rem] px-5 py-14 sm:py-20">
      <Link
        href="/learn"
        className="font-display text-xl font-semibold text-muted hover:text-heading"
      >
        All guides
      </Link>
      <h1 className="mt-4 mb-10 text-6xl font-bold">Your notes</h1>
      <AllNotes chapters={getChapters().map(({ href, title }) => ({ href, title }))} />
    </main>
  );
}
