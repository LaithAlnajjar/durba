'use client';

import Link from 'next/link';
import { CANT_LOAD } from '@/shared/progress/messages';
import { useProgress } from '@/shared/progress/progress';
import { SignUpTo } from '@/shared/sign-in-link';
import { EmptyLot } from './empty-lot';
import { NoteList } from './margin-notes';

/** Your notes from every guide, in the order of the guides. */
export function AllNotes({ chapters }: { chapters: { href: string; title: string }[] }) {
  const { state, marginNotes } = useProgress();
  if (state === 'loading') return null;
  if (state === 'visitor') {
    return (
      <SignUpTo>
        highlight words in a guide and write notes beside them. They all gather here
      </SignUpTo>
    );
  }
  if (state === 'offline') return <p className="text-lg text-muted">{CANT_LOAD}</p>;
  if (marginNotes.length === 0) {
    return (
      <>
        <EmptyLot />
        <p className="text-lg text-muted">
          Nothing yet. Select some words in a guide to highlight them or write a note.
        </p>
      </>
    );
  }
  const byGuide = Map.groupBy(marginNotes, (n) => `/learn/${n.topic}/${n.chapter}`);
  return chapters.map(({ href, title }) => {
    const notes = byGuide.get(href);
    return (
      notes && (
        <section key={href} className="mt-12 first:mt-0">
          <h2 className="text-3xl">
            <Link href={href} className="hover:text-accent">
              {title}
            </Link>
          </h2>
          <NoteList notes={notes} />
        </section>
      )
    );
  });
}
