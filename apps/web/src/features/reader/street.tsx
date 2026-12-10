'use client';

import { House } from '@/shared/house';
import { START } from '@/shared/sections';
import { useSectionState } from './reading';
import type { TocEntry } from './toc';

/** A guide seen as a street: one house per main section, lit once you've read it. */
export function Street({ entries }: { entries: TocEntry[] }) {
  const stateOf = useSectionState();
  const sections = [
    { id: START, title: 'Start' },
    ...entries.filter((e) => e.level === 2).map(({ id, title }) => ({ id, title })),
  ];
  // Houses never get narrower than about a ninth of a wide screen; longer streets scroll.
  const share = Math.max(1 / sections.length, 0.11);

  return (
    <nav aria-label="Sections" className="street">
      <ol>
        {sections.map(({ id, title }, i) => {
          const state = stateOf(id);
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                data-state={state}
                aria-current={state === 'here' ? 'location' : undefined}
              >
                <House number={i + 1} low={i * share < 0.6} state={state} />
                <span className="label">
                  {title}
                  {state === 'read' && <span className="sr-only"> (read)</span>}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
