'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { currentHeading, parseRead, SECONDS_TO_READ, START, sectionState } from './reading-rules';
import type { TocEntry } from './toc';

interface Reading {
  /** The heading you are under, at any level. */
  heading: string;
  /** The main section that heading belongs to. */
  section: string;
  read: ReadonlySet<string>;
}

const ReadingContext = createContext<Reading>({ heading: START, section: START, read: new Set() });

/** Where the header ends, plus some room to breathe. */
const LINE = 120;

/**
 * Follows you through a guide. Which sections you've read is kept in this browser only, until
 * progress is stored by the API.
 */
export function ReadingProvider({
  href,
  entries,
  children,
}: {
  href: string;
  entries: TocEntry[];
  children: ReactNode;
}) {
  const [heading, setHeading] = useState(START);
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  const key = `lt:read:${href}`;
  const section = sectionOf(heading, entries);

  useEffect(() => {
    setRead(parseRead(localStorage.getItem(key), sectionIds(entries)));
  }, [key, entries]);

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
      const saved = parseRead(localStorage.getItem(key), sectionIds(entries)).add(section);
      localStorage.setItem(key, JSON.stringify([...saved]));
      setRead(saved);
    }, 1000);
    return () => clearInterval(timer);
  }, [key, entries, section]);

  return (
    <ReadingContext.Provider value={{ heading, section, read }}>{children}</ReadingContext.Provider>
  );
}

export function useHeading(): string {
  return useContext(ReadingContext).heading;
}

export function useSectionState() {
  const { section, read } = useContext(ReadingContext);
  return (id: string) => sectionState(id, section, read);
}

function sectionIds(entries: TocEntry[]): string[] {
  return [START, ...entries.filter((e) => e.level === 2).map((e) => e.id)];
}

function sectionOf(heading: string, entries: TocEntry[]): string {
  const position = entries.findIndex((e) => e.id === heading);
  return entries.slice(0, position + 1).findLast((e) => e.level === 2)?.id ?? START;
}
