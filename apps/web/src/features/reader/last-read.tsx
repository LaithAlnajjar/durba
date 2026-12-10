'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const KEY = 'lt:last-read';

interface LastRead {
  href: string;
  title: string;
}

export function RememberChapter({ href, title }: LastRead) {
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify({ href, title }));
  }, [href, title]);
  return null;
}

/** Shows the last opened chapter, or the first one when nothing has been read here yet. */
export function ContinueReading({ chapters }: { chapters: LastRead[] }) {
  const [last, setLast] = useState<LastRead | null>(null);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as LastRead | null;
      // Match against real chapters, in case one was renamed or removed.
      setLast(chapters.find((c) => c.href === saved?.href) ?? null);
    } catch {
      setLast(null);
    }
  }, [chapters]);

  const target = last ?? chapters[0];
  if (!target) return null;
  return (
    <Link
      href={target.href}
      className="group block rounded-lg border border-line bg-raised p-6 hover:border-accent"
    >
      <span className="text-sm text-muted">{last ? 'Continue reading' : 'Start here'}</span>
      <span className="mt-1 block font-serif text-2xl font-semibold group-hover:text-accent">
        {target.title}
      </span>
    </Link>
  );
}
