'use client';

import { useHeading } from './reading';

export interface TocEntry {
  id: string;
  title: string;
  level: number;
}

export function Toc({ entries }: { entries: TocEntry[] }) {
  const heading = useHeading();

  return (
    <nav aria-label="On this page">
      <ul className="space-y-2.5 font-display text-lg font-semibold leading-tight">
        {entries.map((e) => (
          <li key={e.id} className={e.level > 2 ? 'pl-4' : ''}>
            <a
              href={`#${e.id}`}
              aria-current={heading === e.id ? 'location' : undefined}
              className="text-muted hover:text-heading aria-[current=location]:text-heading"
            >
              {e.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
