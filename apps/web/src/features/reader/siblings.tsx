'use client';

import Link from 'next/link';
import { isRead, type WrittenChapter } from '@/shared/progress/chapters';
import { useProgress } from '@/shared/progress/progress';

/** The other guides on this street, each with a small window: lit once read, brightest for this one. */
export function Siblings({ chapters, current }: { chapters: WrittenChapter[]; current: string }) {
  const { state, chapters: read } = useProgress();
  return (
    <nav aria-label="Guides on this street">
      <ol className="siblings space-y-2.5 pr-6 font-display text-lg/tight font-semibold">
        {chapters.map((c) => {
          const here = c.slug === current;
          const lit = state === 'ready' && isRead(c, read);
          return (
            <li key={c.slug}>
              <Link
                href={c.href}
                aria-current={here ? 'page' : undefined}
                className="text-muted hover:text-heading aria-[current=page]:text-heading"
              >
                <span
                  className="sibling-window"
                  data-state={here ? 'here' : lit ? 'read' : 'ahead'}
                  aria-hidden="true"
                />
                {c.title}
                {lit && <span className="sr-only"> (read)</span>}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
