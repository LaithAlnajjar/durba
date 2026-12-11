import type { ProblemProgress } from '@lt/shared';
import {
  type ChaptersRead,
  lastVisited,
  litSections,
  type WrittenChapter,
} from '@/shared/progress/chapters';

export interface HomeChapter extends WrittenChapter {
  minutes: number;
  /** The heading of each section, in the order of `sections`. Empty for the start. */
  headings: string[];
}

export interface HomeProblem {
  slug: string;
  title: string;
  topic: string;
}

export interface NextChapter {
  chapter: HomeChapter;
  /** True once any part of it has been read. */
  begun: boolean;
  /** The first part that hasn't been read. */
  href: string;
  heading: string;
  minutesLeft: number;
}

/**
 * The chapter to read now: the one you were in until it's finished, then the next unfinished one
 * along the way, then any left behind. `chapters` are in study order.
 */
export function nextChapter(chapters: HomeChapter[], read: ChaptersRead): NextChapter | undefined {
  const last = lastVisited(chapters, read);
  const from = last ? chapters.findIndex((c) => c.href === last.href) : 0;
  const ahead = [...chapters.slice(from), ...chapters.slice(0, from)];
  for (const chapter of ahead) {
    const lit = litSections(chapter, read);
    const stop = chapter.sections.findIndex((id) => !lit.includes(id));
    if (stop === -1) continue;
    const heading = chapter.headings[stop] ?? '';
    const left = 1 - lit.length / chapter.sections.length;
    return {
      chapter,
      begun: lit.length > 0,
      href: heading ? `${chapter.href}#${chapter.sections[stop]}` : chapter.href,
      heading,
      minutesLeft: Math.max(1, Math.round(chapter.minutes * left)),
    };
  }
  return undefined;
}

/** The first problem of a topic that isn't solved yet. */
export const problemToTry = (
  problems: HomeProblem[],
  topic: string | undefined,
  tried: ReadonlyMap<string, Pick<ProblemProgress, 'status'>>,
) => problems.find((p) => p.topic === topic && tried.get(p.slug)?.status !== 'solved');

/** How much of a topic has been read, from 0 to 1. A topic nobody has written stays dark. */
export function shareRead(chapters: WrittenChapter[], read: ChaptersRead): number {
  if (chapters.length === 0) return 0;
  const done = chapters.map((c) => litSections(c, read).length / c.sections.length);
  return done.reduce((sum, share) => sum + share, 0) / chapters.length;
}
