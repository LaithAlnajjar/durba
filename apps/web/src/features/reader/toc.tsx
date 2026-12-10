'use client';

import { useEffect, useState } from 'react';

export interface TocEntry {
  id: string;
  title: string;
  level: number;
}

export function Toc({ entries }: { entries: TocEntry[] }) {
  const [active, setActive] = useState(entries[0]?.id);

  useEffect(() => {
    const headings = entries.flatMap((e) => document.getElementById(e.id) ?? []);
    const update = () => {
      const passed = headings.filter((h) => h.getBoundingClientRect().top < 120);
      const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
      setActive((atEnd ? headings.at(-1) : (passed.at(-1) ?? headings[0]))?.id);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [entries]);

  return (
    <nav aria-label="On this page" className="text-sm">
      <p className="mb-3 font-medium">On this page</p>
      <ul className="space-y-2 border-l border-line">
        {entries.map((e) => (
          <li key={e.id}>
            <a
              href={`#${e.id}`}
              aria-current={active === e.id ? 'location' : undefined}
              className={`-ml-px block border-l pl-4 ${e.level > 2 ? 'pl-7' : ''} ${
                active === e.id
                  ? 'border-accent text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {e.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
