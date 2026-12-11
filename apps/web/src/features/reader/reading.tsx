'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { litSections } from '@/shared/progress/chapters';
import { readSections, useProgress } from '@/shared/progress/progress';
import { START } from '@/shared/sections';
import { currentHeading, SECONDS_TO_READ, sectionState } from './reading-rules';
import type { TocEntry } from './toc';

interface Reading {
  topic: string;
  chapter: string;
  /** The heading you are under, at any level. */
  heading: string;
  /** The main section that heading belongs to. */
  section: string;
  read: ReadonlySet<string>;
}

/** Missing on cheat sheets, where nothing is tracked. */
const ReadingContext = createContext<Reading | undefined>(undefined);

/** Where the header ends, plus some room to breathe. */
const LINE = 120;

/** Follows you through a guide and lights each section you've read. */
export function ReadingProvider({
  topic,
  chapter,
  entries,
  children,
}: {
  topic: string;
  chapter: string;
  entries: TocEntry[];
  children: ReactNode;
}) {
  const [heading, setHeading] = useState(START);
  const { chapters } = useProgress();
  const sections = [START, ...entries.filter((e) => e.level === 2).map((e) => e.id)];
  const read = new Set(litSections({ topic, slug: chapter, sections }, chapters));
  const section = sectionOf(heading, entries);

  // Opening a guide counts as a visit, so home can bring you back to it.
  useEffect(() => {
    void readSections({ topic, chapter, sections: [] });
  }, [topic, chapter]);

  useEffect(() => {
    const update = () => {
      const headings = entries.flatMap(({ id }) => {
        const element = document.getElementById(id);
        return element ? [{ id, top: element.getBoundingClientRect().top }] : [];
      });
      const atEnd = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
      setHeading(currentHeading(headings, LINE, atEnd));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [entries]);

  useEffect(() => {
    let seconds = 0;
    const timer = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      seconds += 1;
      if (seconds < SECONDS_TO_READ) return;
      clearInterval(timer);
      void readSections({ topic, chapter, sections: [section] });
    }, 1000);
    return () => clearInterval(timer);
  }, [topic, chapter, section]);

  return (
    <ReadingContext.Provider value={{ topic, chapter, heading, section, read }}>
      {children}
    </ReadingContext.Provider>
  );
}

export const useReading = () => useContext(ReadingContext);

export function useHeading(): string {
  return useReading()?.heading ?? START;
}

export function useSectionState() {
  const { section = START, read = new Set<string>() } = useReading() ?? {};
  return (id: string) => sectionState(id, section, read);
}

function sectionOf(heading: string, entries: TocEntry[]): string {
  const position = entries.findIndex((e) => e.id === heading);
  return entries.slice(0, position + 1).findLast((e) => e.level === 2)?.id ?? START;
}
